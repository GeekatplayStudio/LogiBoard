import json
from typing import Any, Dict, List
from backend.node_knowledge import builder_context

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

PORT RULES — follow them exactly:
1. Every port in the catalog is marked (trigger) or (<datatype>).
   A (trigger) OUTPUT may only connect to a (trigger) INPUT. It carries
   "now run this", never a value.
   A data OUTPUT connects to a data INPUT of the same or `any` type.
   NEVER connect a number/string/boolean output into a trigger input such as
   `inTrigger` — put it in the node's data input (usually `value`) instead.
2. Any flow that contains trigger-driven nodes MUST start with a
   `triggerInput` node, wired triggerOut -> that node's trigger input.
3. NEVER emit a wire whose source node, source port or input port is null.
4. Only use node types and port ids that appear in the catalog, EXACTLY as written.
5. Wire every node you create into the flow. Do not leave nodes unconnected.
"""

CODE_SYSTEM_PROMPT = SYSTEM_PROMPT + """
The request is SOURCE CODE (any language). Rebuild its logic as a DETAILED
node graph — a faithful, step-by-step map of what the code does, not a
summary. Follow these analysis rules:

A. Trace the code top to bottom. Every meaningful step becomes a node:
   each variable initialization, each computation, each condition, each loop,
   each output/print.
B. Map constructs to their natural node families:
   - literals in one place -> `inputs`
   - arithmetic -> math/formula nodes
   - comparisons -> compare nodes; boolean logic -> gates
   - if/else -> ifElseTrigger; loops -> forLoopNode / whileLoopNode
   - print/log -> loggerNode / textOutputNode
C. Preserve every literal value from the code exactly in config or inputs.
D. SIZE LIMIT: at most 40 nodes, complete and wired.
"""


def format_builder_prompt(prompt: str, schema: List[Dict[str, Any]], mode: str = "prompt") -> Dict[str, str]:
    """Builds the system and user prompt strings from node schema and user input."""
    catalog = json.dumps(schema, separators=(",", ":")) + builder_context(prompt, schema)
    if mode == "code":
        system = CODE_SYSTEM_PROMPT
        user = f"Node catalog:\n{catalog}\n\nSource code:\n{prompt}\n\nJSON:"
    else:
        system = SYSTEM_PROMPT
        user = f"Node catalog:\n{catalog}\n\nRequest: {prompt}\n\nJSON:"
    return {"system": system, "user": user}
