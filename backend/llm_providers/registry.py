from dataclasses import asdict
from typing import Any, Dict, List

from backend.llm_providers.anthropic_provider import AnthropicProvider
from backend.llm_providers.base import BaseLlmProvider, LlmResult
from backend.llm_providers.custom_openai_provider import CustomOpenAIProvider
from backend.llm_providers.gemini_provider import GeminiProvider
from backend.llm_providers.ollama_provider import OllamaProvider
from backend.llm_providers.openai_provider import OpenAIProvider

_PROVIDERS: Dict[str, BaseLlmProvider] = {
    "ollama": OllamaProvider(),
    "gemini": GeminiProvider(),
    "openai": OpenAIProvider(),
    "anthropic": AnthropicProvider(),
    "custom": CustomOpenAIProvider(),
}


def get_provider(provider_id: str) -> BaseLlmProvider:
    return _PROVIDERS.get(provider_id.lower(), _PROVIDERS["ollama"])


def get_all_providers_metadata() -> List[Dict[str, Any]]:
    """Returns metadata for all available providers."""
    return [
        {
            "id": p.provider_id,
            "label": p.label,
            "defaultModel": p.default_model(),
            "models": p.list_models(),
        }
        for p in _PROVIDERS.values()
    ]


def list_available_models() -> Dict[str, Any]:
    """Returns models grouped by provider, with local Ollama list for backward compatibility."""
    ollama_models = _PROVIDERS["ollama"].list_models()
    return {
        "models": ollama_models,
        "default": _PROVIDERS["ollama"].default_model(),
        "providers": get_all_providers_metadata(),
    }


async def build_with_provider(
    prompt: str,
    schema: List[Dict[str, Any]],
    provider_id: str = "ollama",
    model: str = "",
    mode: str = "prompt",
    api_key: str = "",
    base_url: str = "",
) -> Dict[str, Any]:
    """Routes the build request to the specified provider."""
    provider = get_provider(provider_id)
    res: LlmResult = await provider.generate_graph(
        prompt=prompt,
        schema=schema,
        model=model,
        mode=mode,
        api_key=api_key,
        base_url=base_url,
    )

    if res.error:
        return {
            "error": res.error,
            "model": res.model,
            "provider": res.provider,
            "raw": res.raw,
            "prompt": res.prompt,
        }

    return {
        "graph": res.graph,
        "model": res.model,
        "provider": res.provider,
        "timing": asdict(res.timing),
        "raw": res.raw,
        "prompt": res.prompt,
    }
