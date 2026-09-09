import os
import time
from typing import Any, Dict, List
import httpx

from backend.llm_providers.base import BaseLlmProvider, LlmResult, LlmTiming, extract_json_graph
from backend.llm_providers.prompts import format_builder_prompt

OPENAI_MODELS = [
    "gpt-4o-mini",
    "gpt-4o",
    "o3-mini",
    "o1",
]


class OpenAIProvider(BaseLlmProvider):
    """OpenAI API Provider."""

    def __init__(self):
        super().__init__("openai", "OpenAI")

    def list_models(self) -> List[str]:
        return OPENAI_MODELS

    def default_model(self) -> str:
        return "gpt-4o-mini"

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
        key = api_key or os.environ.get("OPENAI_API_KEY", "")

        if not key:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="OpenAI API Key is missing. Please configure your API key in Settings.",
            )

        prompts = format_builder_prompt(prompt, schema, mode)
        endpoint = "https://api.openai.com/v1/chat/completions"

        headers = {
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        }

        payload: Dict[str, Any] = {
            "model": chosen_model,
            "messages": [
                {"role": "system", "content": prompts["system"]},
                {"role": "user", "content": prompts["user"]},
            ],
            "temperature": 0.2,
        }

        # o1 / o3-mini don't support custom temperature or system prompt in some legacy formats
        if not chosen_model.startswith("o1"):
            payload["response_format"] = {"type": "json_object"}

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                res = await client.post(endpoint, json=payload, headers=headers)
                if res.status_code != 200:
                    return LlmResult(
                        model=chosen_model,
                        provider=self.provider_id,
                        error=f"OpenAI API Error (HTTP {res.status_code}): {res.text[:500]}",
                    )
                data = res.json()
        except Exception as e:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error=f"OpenAI Request Failed: {e}",
            )

        elapsed = time.time() - start_time
        choices = data.get("choices", [])
        if not choices:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="OpenAI returned no completion choices.",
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
                error="OpenAI response could not be parsed into a valid node graph.",
            )

        return LlmResult(
            graph={"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
            model=chosen_model,
            provider=self.provider_id,
            timing=timing,
            raw=raw[:4000],
            prompt=prompts["user"][:2000],
        )
