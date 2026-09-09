import time
from typing import Any, Dict, List
import httpx

from backend.llm_providers.base import BaseLlmProvider, LlmResult, LlmTiming, extract_json_graph
from backend.llm_providers.prompts import format_builder_prompt

POPULAR_CUSTOM_MODELS = [
    "deepseek-chat",
    "deepseek-reasoner",
    "llama-3.3-70b-versatile",
    "mixtral-8x7b-32768",
    "qwen/qwen-2.5-coder-32b-instruct",
]


class CustomOpenAIProvider(BaseLlmProvider):
    """Custom OpenAI-Compatible Provider (Groq, DeepSeek, OpenRouter, LM Studio, etc.)."""

    def __init__(self):
        super().__init__("custom", "Custom (OpenAI-Compatible)")

    def list_models(self) -> List[str]:
        return POPULAR_CUSTOM_MODELS

    def default_model(self) -> str:
        return "deepseek-chat"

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
        url = (base_url or "https://api.deepseek.com/v1").rstrip("/")
        endpoint = f"{url}/chat/completions"

        prompts = format_builder_prompt(prompt, schema, mode)
        headers = {"Content-Type": "application/json"}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        payload = {
            "model": chosen_model,
            "messages": [
                {"role": "system", "content": prompts["system"]},
                {"role": "user", "content": prompts["user"]},
            ],
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                res = await client.post(endpoint, json=payload, headers=headers)
                if res.status_code != 200:
                    return LlmResult(
                        model=chosen_model,
                        provider=self.provider_id,
                        error=f"Custom Endpoint Error (HTTP {res.status_code}): {res.text[:500]}",
                    )
                data = res.json()
        except Exception as e:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error=f"Custom Endpoint Request Failed: {e}",
            )

        elapsed = time.time() - start_time
        choices = data.get("choices", [])
        if not choices:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="Custom endpoint returned no choices.",
            )

        raw = choices[0].get("message", {}).get("content", "")
        usage = data.get("usage", {})
        timing = LlmTiming(
            generate_s=round(elapsed, 2),
            prompt_tokens=usage.get("prompt_tokens"),
            output_tokens=usage.get("completion_tokens"),
        )

        graph = extract_json_graph(raw)
        if not graph:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                timing=timing,
                raw=raw[:2000],
                prompt=prompts["user"][:2000],
                error="Custom endpoint response could not be parsed into a valid node graph.",
            )

        return LlmResult(
            graph={"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
            model=chosen_model,
            provider=self.provider_id,
            timing=timing,
            raw=raw[:4000],
            prompt=prompts["user"][:2000],
        )
