import os
import time
from typing import Any, Dict, List
import httpx

from backend.llm_providers.base import BaseLlmProvider, LlmResult, LlmTiming, extract_json_graph
from backend.llm_providers.prompts import format_builder_prompt

GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
]


class GeminiProvider(BaseLlmProvider):
    """Google Gemini API Provider."""

    def __init__(self):
        super().__init__("gemini", "Google Gemini")

    def list_models(self) -> List[str]:
        return GEMINI_MODELS

    def default_model(self) -> str:
        return "gemini-2.5-flash"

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
        key = api_key or os.environ.get("GEMINI_API_KEY", "")

        if not key:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="Gemini API Key is missing. Please configure your API key in Settings.",
            )

        prompts = format_builder_prompt(prompt, schema, mode)
        endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{chosen_model}:generateContent?key={key}"

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": prompts["user"]}],
                }
            ],
            "systemInstruction": {
                "parts": [{"text": prompts["system"]}],
            },
            "generationConfig": {
                "responseMimeType": "application/json",
                "temperature": 0.2,
            },
        }

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                res = await client.post(endpoint, json=payload)
                if res.status_code != 200:
                    err_msg = res.text[:500]
                    return LlmResult(
                        model=chosen_model,
                        provider=self.provider_id,
                        error=f"Gemini API Error (HTTP {res.status_code}): {err_msg}",
                    )
                data = res.json()
        except Exception as e:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error=f"Gemini Request Failed: {e}",
            )

        elapsed = time.time() - start_time
        candidates = data.get("candidates", [])
        if not candidates:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                error="Gemini returned empty candidates.",
            )

        content_parts = candidates[0].get("content", {}).get("parts", [])
        raw = "".join([p.get("text", "") for p in content_parts])

        usage = data.get("usageMetadata", {})
        timing = LlmTiming(
            generate_s=round(elapsed, 2),
            prompt_tokens=usage.get("promptTokenCount"),
            output_tokens=usage.get("candidatesTokenCount"),
        )

        graph = extract_json_graph(raw)
        if not graph:
            return LlmResult(
                model=chosen_model,
                provider=self.provider_id,
                timing=timing,
                raw=raw[:2000],
                prompt=prompts["user"][:2000],
                error="Gemini response could not be parsed into a valid node graph.",
            )

        return LlmResult(
            graph={"nodes": graph.get("nodes", []), "edges": graph.get("edges", [])},
            model=chosen_model,
            provider=self.provider_id,
            timing=timing,
            raw=raw[:4000],
            prompt=prompts["user"][:2000],
        )
