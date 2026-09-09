import json
import time
from typing import Any, Dict, List
import httpx
import ollama

from backend.llm_providers.base import BaseLlmProvider, LlmResult, LlmTiming, extract_json_graph
from backend.llm_providers.prompts import format_builder_prompt

DEFAULT_OLLAMA_URL = "http://localhost:11434"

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


class OllamaProvider(BaseLlmProvider):
    """Local Ollama instance provider."""

    def __init__(self, base_url: str = DEFAULT_OLLAMA_URL):
        super().__init__("ollama", "Ollama (Local)")
        self.base_url = base_url

    def list_models(self) -> List[str]:
        try:
            res = ollama.list()
            names = [m.get("model") or m.get("name") for m in res.get("models", [])]
            names = [n for n in names if n and "embed" not in n.lower()]
        except Exception:
            return PREFERRED_MODELS

        def rank(name: str) -> int:
            for i, pref in enumerate(PREFERRED_MODELS):
                if name.startswith(pref):
                    return i
            return len(PREFERRED_MODELS)

        return sorted(names, key=lambda n: (rank(n), n)) or PREFERRED_MODELS

    def default_model(self) -> str:
        models = self.list_models()
        return models[0] if models else "llama3"

    async def generate_graph(
        self,
        prompt: str,
        schema: List[Dict[str, Any]],
        model: str = "",
        mode: str = "prompt",
        api_key: str = "",
        base_url: str = "",
    ) -> LlmResult:
        chosen_model = model or self.default_model()
        url = base_url or self.base_url
        prompts = format_builder_prompt(prompt, schema, mode)

        num_predict = 12288
        need = (len(prompts["system"]) + len(prompts["user"])) // 3 + num_predict
        num_ctx = min(32768, max(8192, ((need // 4096) + 1) * 4096))
        options = {"num_ctx": num_ctx, "num_predict": num_predict, "temperature": 0.2}

        payload = {
            "model": chosen_model,
            "prompt": prompts["user"],
            "system": prompts["system"],
            "format": "json",
            "think": False,
            "options": options,
            "keep_alive": "15m",
            "stream": True,
        }

        start_time = time.time()
        text_parts: List[str] = []
        final_meta: Dict[str, Any] = {}

        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(300, connect=10)) as client:
                async with client.stream("POST", f"{url}/api/generate", json=payload) as r:
                    r.raise_for_status()
                    async for line in r.aiter_lines():
                        if not line.strip():
                            continue
                        chunk = json.loads(line)
                        text_parts.append(chunk.get("response", ""))
                        if chunk.get("done"):
                            final_meta = chunk
        except Exception as e:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error=f"Ollama connection error: {e}",
                prompt=prompts["user"][:2000],
            )

        raw = "".join(text_parts)
        elapsed = time.time() - start_time
        timing = LlmTiming(
            load_s=round(final_meta.get("load_duration", 0) / 1e9, 2),
            prompt_eval_s=round(final_meta.get("prompt_eval_duration", 0) / 1e9, 2),
            generate_s=round(final_meta.get("eval_duration", elapsed * 1e9) / 1e9, 2),
            prompt_tokens=final_meta.get("prompt_eval_count"),
            output_tokens=final_meta.get("eval_count"),
            num_ctx=num_ctx,
        )

        graph = extract_json_graph(raw)
        if not graph:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                timing=timing,
                raw=raw[:2000],
                prompt=prompts["user"][:2000],
                error="Model returned invalid JSON or missing nodes list.",
            )

        return LlmResult(
            graph={"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
            model=chosen_model,
            provider=self.provider_id,
            timing=timing,
            raw=raw[:4000],
            prompt=prompts["user"][:2000],
        )
