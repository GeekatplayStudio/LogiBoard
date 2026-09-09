"""Natural-language / source-code -> graph builder backed by the local Ollama LLM.

The frontend sends the user's request plus a compact schema of every node
type (derived from NODE_DEFINITIONS, so this module never duplicates the node
catalog). The model must answer with pure JSON; validation and materialization
happen client-side in src/lib/nl-apply.ts — this endpoint only produces a
*proposal*, never trusted graph state.
"""
import json
from typing import Any, Dict, List

import httpx
import ollama
from backend.node_knowledge import builder_context

OLLAMA_URL = "http://localhost:11434"


async def _generate_raw(payload: Dict[str, Any]) -> Dict[str, Any]:
    """POST /api/generate directly, streaming.

    Direct HTTP because the pinned ollama client predates the `think` field,
    and thinking models (qwen3 family) MUST have it off here: with it on, the
    token budget drains into reasoning and the JSON never finishes.

    Streaming because it makes cancellation real: when the browser gives up
    or the user retries, uvicorn cancels this task, the connection closes and
    Ollama ABORTS the generation. The non-streaming call kept generating for
    minutes after every abandoned request, and those zombies serialize —
    the second Build Logic click waited behind the corpse of the first.
    """
    payload = {**payload, "stream": True}
    text_parts: List[str] = []
    final: Dict[str, Any] = {}
    async with httpx.AsyncClient(timeout=httpx.Timeout(1800, connect=10)) as client:
        async with client.stream("POST", f"{OLLAMA_URL}/api/generate", json=payload) as r:
            r.raise_for_status()
            async for line in r.aiter_lines():
                if not line.strip():
                    continue
                chunk = json.loads(line)
                text_parts.append(chunk.get("response", ""))
                if chunk.get("done"):
                    final = chunk
    final["response"] = "".join(text_parts)
    return final

# Models that reliably follow this contract, best first. Small general chat
# models (llama3:8b and friends) routinely wire data ports into trigger ports
# and emit null endpoints, which is why the default is no longer llama3.
# Ranking measured on the demo access-control.ts build (24 GB RTX 3090,
# 2026-08): qwen3.8 27B produced an 86-node graph with 96 valid connections
# in ~2 min warm — the only model that both finished and wired correctly.
# qwen2.5-coder:32b spills to CPU on 24 GB and takes >15 min; qwen3:30b MoE
# is fast but degenerates into repetition loops under format=json; the small
# chat models blow the output cap or invent ports.
PREFERRED_MODELS = [
    "qwen3.8",
    "qwen2.5-coder:32b",
    "qwen3:30b",
    "gpt-oss:20b",
    "qwen2.5-coder",
    "qwen2.5:7b",
    "llama3.1:8b",
    "llama3",
]


async def warmup_default_model() -> None:
    """Fire-and-forget: load the default model into VRAM at backend startup
    so the FIRST Build Logic click doesn't pay the multi-GB load (measured
    ~2 min for a 17 GB model) on top of generation."""
    try:
        async with httpx.AsyncClient(timeout=600) as client:
            await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": default_model(), "prompt": "", "keep_alive": "15m"},
            )
    except Exception:
        pass  # Ollama not running — reported when the user actually builds

# The two rules the weak models actually get wrong are spelled out explicitly
# and demonstrated, because abstract instructions alone did not stick:
# (1) trigger ports carry execution, data ports carry values — a number goes
#     into `value`, never into `inTrigger`; (2) never emit a null endpoint.
SYSTEM_PROMPT = """You convert requests into a node graph for a visual logic editor.

Respond with ONLY a JSON object, no prose and no markdown fences:
{"nodes":[{"id":"n2","type":"<type from catalog>",
           "config":{...},          // only keys shown in that type's config
           "inputs":{"portId":val}, // static values for unwired data inputs
           "wires":{"<input port id>":"n1.<output port id>"}  // incoming connections
          }]}
Each node carries its OWN incoming connections in "wires": the key is one of
ITS input port ids, the value is "sourceNodeId.outputPortId". Emit a node
only after every node it wires from. Omit empty config/inputs/wires objects.

PORT RULES — these are the rules that are most often broken, follow them exactly:
1. Every port in the catalog is marked (trigger) or (<datatype>).
   A (trigger) OUTPUT may only connect to a (trigger) INPUT. It carries
   "now run this", never a value.
   A data OUTPUT connects to a data INPUT of the same or `any` type.
   NEVER connect a number/string/boolean output into a trigger input such as
   `inTrigger` — put it in the node's data input (usually `value`) instead.
   And NEVER connect `triggerOut` into a data input such as `enabled`, `a`
   or `value`. `enabled` is an ordinary boolean input: leave it unwired
   unless a real boolean output feeds it.
2. Any flow that contains trigger-driven nodes MUST start with a
   `triggerInput` node, wired triggerOut -> that node's trigger input.
3. NEVER emit a wire whose source node, source port or input port is null,
   empty or missing. Omit that wires entry entirely instead.
4. Only use node types and port ids that appear in the catalog, EXACTLY as
   written. Never invent a port. In particular: most computation nodes are
   PASSIVE — their input list contains no (trigger) port at all. A passive
   node recomputes automatically whenever its data inputs change, so it must
   NOT be triggered. Wiring `triggerOut` into a passive node's imagined
   `inTrigger` is the single most common failure: the edge is rejected, and
   the Manual Trigger is left connected to nothing.
   Look at each node's input list: if it shows no (trigger) entry, only wire
   data into it.
5. To set a value on an input that nothing is wired into, use `inputs`, e.g.
   a Split Text that should split on spaces is
   {"id":"n3","type":"splitTextNode","inputs":{"delimiter":" "}}.
   Input defaults are shown in the catalog as `portId(type=default)`.
   `config` is only for the keys listed under that type's config.
6. Wire every node you create into the flow. Do not leave nodes unconnected.

WORKED EXAMPLE — request: "log the number 42"
{"nodes":[{"id":"n1","type":"triggerInput"},
          {"id":"n2","type":"constNum","config":{"value":42}},
          {"id":"n3","type":"loggerNode",
           "wires":{"inTrigger":"n1.triggerOut","value":"n2.value"}}]}
Note the number goes to `value` and the trigger goes to `inTrigger`.

WORKED EXAMPLE — a passive chain. Request: "split text on spaces and show it".
Split Text has NO trigger port, so nothing triggers it; it just computes.
{"nodes":[{"id":"n1","type":"triggerInput"},
          {"id":"n2","type":"textAreaInput","config":{"value":"some words"}},
          {"id":"n3","type":"splitTextNode","inputs":{"delimiter":" "},
           "wires":{"text":"n2.value"}},
          {"id":"n4","type":"textOutputNode",
           "wires":{"inTrigger":"n1.triggerOut","value":"n3.list"}}]}
The trigger goes straight to the node that HAS a trigger port (Text Output),
skipping over the passive Split Text in between.
"""

CODE_SYSTEM_PROMPT = SYSTEM_PROMPT + """
The request is SOURCE CODE (any language). Rebuild its logic as a DETAILED
node graph — a faithful, step-by-step map of what the code does, not a
summary. Follow these analysis rules:

A. Trace the code top to bottom. Every meaningful step becomes a node:
   each variable initialization, each computation, each condition, each loop,
   each output/print. Do not collapse several statements into one node when
   separate catalog nodes can represent them — a detailed flow that mirrors
   the code line-for-line is the goal.
B. Map constructs to their natural node families:
   - a literal used in ONE place goes into the consuming node's `inputs` —
     do NOT make a constant node for it. Only make a constant node for a
     value several nodes read, or for the flow's main input.
   - arithmetic -> math nodes; a larger arithmetic expression -> an
     expression/formula node holding the exact expression text;
     comparisons -> compare nodes; boolean logic -> gates.
   - if/else -> a compare (or boolean) node feeding an If/Else or switch-style
     node from the catalog; loops -> the catalog's loop nodes with the real
     bounds; string work -> the text nodes; list work -> the list nodes.
   - print/log/return of a final result -> an output/logger node so the flow
     visibly ends somewhere.
C. Preserve every literal value from the code exactly (numbers, strings,
   thresholds, loop counts) in config or `inputs` — never invent values and
   never drop them.
D. Only if NO catalog node can express a step, approximate it with the
   closest scripting node from the catalog and keep the original code text in
   that node's code/expression config so nothing is lost.
E. Wire the graph exactly as data flows in the code: the output of the node
   computing a value feeds every node that reads that variable. The flow must
   run end-to-end: one triggerInput at the start, and every node reachable.
F. SIZE LIMIT — at most 40 nodes, and the whole JSON under about 5000
   tokens. For long code, prefer one expression/formula node holding a
   compound expression over a chain of single-operator nodes, and fold
   repetitive branches into fewer nodes — a COMPLETE, wired graph at
   moderate detail always beats a hyper-detailed graph that gets cut off
   mid-way. NEVER emit the same node type with the same config twice in a
   row: repetition means you are looping — stop and close the JSON.
"""


def list_models() -> List[str]:
    """Installed Ollama models, preferred/most-capable first."""
    try:
        res = ollama.list()
        names = [m.get("model") or m.get("name") for m in res.get("models", [])]
        names = [n for n in names if n]
    except Exception:
        return []

    def rank(name: str) -> int:
        for i, pref in enumerate(PREFERRED_MODELS):
            if name.startswith(pref):
                return i
        return len(PREFERRED_MODELS)

    # Embedding-only models can't answer this at all.
    names = [n for n in names if "embed" not in n.lower()]
    return sorted(names, key=lambda n: (rank(n), n))


def default_model() -> str:
    models = list_models()
    return models[0] if models else "llama3"


async def build_graph_from_prompt(
    prompt: str, schema: List[Dict[str, Any]], model: str = "", mode: str = "prompt"
) -> Dict[str, Any]:
    chosen = model or default_model()
    catalog = json.dumps(schema, separators=(",", ":")) + builder_context(prompt, schema)
    if mode == "code":
        system = CODE_SYSTEM_PROMPT
        full_prompt = f"Node catalog:\n{catalog}\n\nSource code:\n{prompt}\n\nJSON:"
    else:
        system = SYSTEM_PROMPT
        full_prompt = f"Node catalog:\n{catalog}\n\nRequest: {prompt}\n\nJSON:"

    # Cap the response length and right-size the context to THIS request
    # instead of inheriting the server-wide default (often 32k). The KV cache
    # scales with num_ctx, and an oversized cache is what pushes a big model
    # off the GPU into 20%-CPU territory — the difference between a ~1 min
    # and a >5 min Build Logic on a 24 GB card.
    num_predict = 12288
    # ~3 chars/token is a safe lower bound for JSON-heavy prompts; round up
    # to the next 4k step so close calls never truncate the catalog.
    need = (len(system) + len(full_prompt)) // 3 + num_predict
    num_ctx = min(32768, max(8192, ((need // 4096) + 1) * 4096))
    options = {"num_ctx": num_ctx, "num_predict": num_predict, "temperature": 0.2}

    # format="json" makes Ollama constrain decoding to valid JSON — the main
    # reason parsing failures are rare even on small local models.
    # keep_alive holds the model in memory between builds so a retry or a
    # second file doesn't pay the multi-GB load again.
    res = await _generate_raw(
        {
            "model": chosen,
            "prompt": full_prompt,
            "system": system,
            "format": "json",
            "think": False,
            "options": options,
            "keep_alive": "15m",
        }
    )
    raw = res.get("response", "")
    # Nanosecond timings from Ollama — surfaced so the UI can say WHERE a
    # slow build spent its time (loading vs prompt ingestion vs generation).
    timing = {
        "load_s": round(res.get("load_duration", 0) / 1e9, 1),
        "prompt_eval_s": round(res.get("prompt_eval_duration", 0) / 1e9, 1),
        "generate_s": round(res.get("eval_duration", 0) / 1e9, 1),
        "prompt_tokens": res.get("prompt_eval_count"),
        "output_tokens": res.get("eval_count"),
        "num_ctx": num_ctx,
    }
    try:
        graph = json.loads(raw)
    except json.JSONDecodeError as e:
        if res.get("done_reason") == "length":
            return {
                "error": (
                    f"The model ran out of output space ({num_predict} tokens) before "
                    "finishing the graph — try smaller code, or a model that follows "
                    "the size limit better."
                ),
                "raw": raw[:2000],
                "model": chosen,
            }
        return {"error": f"Model returned invalid JSON: {e}", "raw": raw[:2000], "model": chosen}
    if not isinstance(graph, dict) or not isinstance(graph.get("nodes"), list):
        return {"error": "Model response is missing a nodes list.", "raw": raw[:2000], "model": chosen}

    # `raw` and `model` are echoed back so the UI's activity log can show
    # exactly what was asked and what came back.
    return {
        "graph": {"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
        "model": chosen,
        "timing": timing,
        "raw": raw[:4000],
        "prompt": full_prompt[:4000],
    }
