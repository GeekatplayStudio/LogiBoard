import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from backend.llm_providers.base import extract_json_graph
from backend.llm_providers.gemini_provider import GeminiProvider
from backend.llm_providers.openai_provider import OpenAIProvider
from backend.llm_providers.anthropic_provider import AnthropicProvider
from backend.llm_providers.custom_openai_provider import CustomOpenAIProvider
from backend.llm_providers.ollama_provider import OllamaProvider
from backend.llm_providers.registry import (
    build_with_provider,
    get_all_providers_metadata,
    list_available_models,
)


def test_extract_json_graph_variations():
    # 1. Direct clean JSON
    clean = '{"nodes":[{"id":"n1","type":"constNum","config":{"value":10}}],"edges":[]}'
    res1 = extract_json_graph(clean)
    assert res1 is not None
    assert len(res1["nodes"]) == 1

    # 2. Markdown fence
    fenced = 'Here is the graph:\n```json\n{"nodes":[{"id":"n1","type":"triggerInput"}]}\n```\nEnjoy!'
    res2 = extract_json_graph(fenced)
    assert res2 is not None
    assert res2["nodes"][0]["type"] == "triggerInput"

    # 3. Embedded JSON inside prose
    embedded = 'Result: {"nodes":[{"id":"n2","type":"loggerNode"}]} note.'
    res3 = extract_json_graph(embedded)
    assert res3 is not None
    assert res3["nodes"][0]["type"] == "loggerNode"

    # 4. Invalid text
    assert extract_json_graph("not json at all") is None


def test_provider_metadata_registry():
    meta = get_all_providers_metadata()
    assert len(meta) == 5
    provider_ids = [m["id"] for m in meta]
    assert "ollama" in provider_ids
    assert "gemini" in provider_ids
    assert "openai" in provider_ids
    assert "anthropic" in provider_ids
    assert "custom" in provider_ids

    models_data = list_available_models()
    assert "models" in models_data
    assert "providers" in models_data


@pytest.mark.anyio
async def test_providers_missing_key_error():
    schema = [{"type": "constNum", "inputs": [], "outputs": ["value(number)"]}]

    # Gemini without key
    gemini = GeminiProvider()
    res_gemini = await gemini.generate_graph("make a number", schema, api_key="")
    assert res_gemini.error is not None
    assert "API Key is missing" in res_gemini.error

    # OpenAI without key
    openai = OpenAIProvider()
    res_openai = await openai.generate_graph("make a number", schema, api_key="")
    assert res_openai.error is not None
    assert "API Key is missing" in res_openai.error

    # Anthropic without key
    anthropic = AnthropicProvider()
    res_anthropic = await anthropic.generate_graph("make a number", schema, api_key="")
    assert res_anthropic.error is not None
    assert "API Key is missing" in res_anthropic.error


@pytest.mark.anyio
async def test_build_with_provider_mocked_gemini():
    mock_response = {
        "candidates": [
            {
                "content": {
                    "parts": [
                        {
                            "text": '{"nodes":[{"id":"n1","type":"constNum","config":{"value":42}}],"edges":[]}'
                        }
                    ]
                }
            }
        ],
        "usageMetadata": {"promptTokenCount": 100, "candidatesTokenCount": 50},
    }

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = mock_response

    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        mock_post.return_value = mock_resp

        res = await build_with_provider(
            prompt="create number 42",
            schema=[{"type": "constNum"}],
            provider_id="gemini",
            api_key="test_fake_key",
        )

        assert "error" not in res
        assert res["graph"]["nodes"][0]["type"] == "constNum"
        assert res["graph"]["nodes"][0]["config"]["value"] == 42
        assert res["provider"] == "gemini"


@pytest.mark.anyio
async def test_build_with_provider_mocked_openai():
    mock_response = {
        "choices": [
            {
                "message": {
                    "content": '{"nodes":[{"id":"n1","type":"triggerInput"}],"edges":[]}'
                }
            }
        ],
        "usage": {"prompt_tokens": 80, "completion_tokens": 30},
    }

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = mock_response

    with patch("httpx.AsyncClient.post", new_callable=AsyncMock) as mock_post:
        mock_post.return_value = mock_resp

        res = await build_with_provider(
            prompt="add manual trigger",
            schema=[{"type": "triggerInput"}],
            provider_id="openai",
            api_key="test_fake_key",
        )

        assert "error" not in res
        assert res["graph"]["nodes"][0]["type"] == "triggerInput"
        assert res["provider"] == "openai"
