import os
import time
from typing import Any, Dict, List
import httpx

from backend.llm_providers.base import BaseLlmProvider, LlmResult, LlmTiming, extract_json_graph
from backend.llm_providers.prompts import format_builder_prompt

ANTHROPIC_MODELS = [
    "claude-3-7-sonnet-20250219",
    "claude-3-5-sonnet-20241022",
    "claude-3-5-haiku-20241022",
]


class AnthropicProvider(BaseLlmProvider):
    """Anthropic Claude API Provider."""

    def __init__(self):
        super().__init__("anthropic", "Anthropic Claude")

    def list_models(self) -> List[str]:
        return ANTHROPIC_MODELS

    def default_model(self) -> str:
        return "claude-3-5-sonnet-20241022"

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
        key = api_key or os.environ.get("ANTHROPIC_API_KEY", "")

        if not key:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="Anthropic API Key is missing. Please configure your API key in Settings.",
            )

        prompts = format_builder_prompt(prompt, schema, mode)
        endpoint = "https://api.anthropic.com/v1/messages"

        headers = {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }

        payload = {
            "model": chosen_model,
            "max_tokens": 8192,
            "system": prompts["system"],
            "messages": [
                {"role": "user", "content": prompts["user"]},
            ],
            "temperature": 0.2,
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                res = await client.post(endpoint, json=payload, headers=headers)
                if res.status_code != 200:
                    return LlmResult(
                        model=chosen_model,
                        provider=self.provider_id,
                        error=f"Anthropic API Error (HTTP {res.status_code}): {res.text[:500]}",
                    )
                data = res.json()
        except Exception as e:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error=f"Anthropic Request Failed: {e}",
            )

        elapsed = time.time() - start_time
        contents = data.get("content", [])
        raw = "".join([c.get("text", "") for c in contents if c.get("type") == "text"])

        usage = data.get("usage", {})
        timing = LlmTiming(
            generate_s=round(elapsed, 2),
            prompt_tokens=usage.get("input_tokens"),
            output_tokens=usage.get("output_tokens"),
        )

        graph = extract_json_graph(raw)
        if not graph:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                timing=timing,
                raw=raw[:2000],
                prompt=prompts["user"][:2000],
                error="Anthropic Claude response could not be parsed into a valid node graph.",
            )

        return LlmResult(
            graph={"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
            model=chosen_model,
            provider=self.provider_id,
            timing=timing,
            raw=raw[:4000],
            prompt=prompts["user"][:2000],
        )
