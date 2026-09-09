import abc
import json
import re
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class LlmTiming:
    load_s: float = 0.0
    prompt_eval_s: float = 0.0
    generate_s: float = 0.0
    prompt_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    num_ctx: Optional[int] = None


@dataclass
class LlmResult:
    graph: Optional[Dict[str, Any]] = None
    model: str = ""
    provider: str = ""
    timing: LlmTiming = field(default_factory=LlmTiming)
    raw: str = ""
    prompt: str = ""
    error: Optional[str] = None


def extract_json_graph(raw: str) -> Optional[Dict[str, Any]]:
    """Extracts and parses JSON graph object from LLM response string."""
    if not raw or not raw.strip():
        return None
    cleaned = raw.strip()

    # 1. Direct parse attempt
    try:
        data = json.loads(cleaned)
        if isinstance(data, dict) and isinstance(data.get("nodes"), list):
            return data
    except Exception:
        pass

    # 2. Markdown fence removal ```json ... ```
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned)
    if fence_match:
        try:
            data = json.loads(fence_match.group(1).strip())
            if isinstance(data, dict) and isinstance(data.get("nodes"), list):
                return data
        except Exception:
            pass

    # 3. First '{' to last '}' slice
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            data = json.loads(cleaned[start : end + 1])
            if isinstance(data, dict) and isinstance(data.get("nodes"), list):
                return data
        except Exception:
            pass

    return None


class BaseLlmProvider(abc.ABC):
    """Abstract base provider for LLM graph generation."""

    def __init__(self, provider_id: str, label: str):
        self.provider_id = provider_id
        self.label = label

    @abc.abstractmethod
    def list_models(self) -> List[str]:
        """Returns standard/supported models for this provider."""
        pass

    @abc.abstractmethod
    def default_model(self) -> str:
        """Returns the recommended default model."""
        pass

    @abc.abstractmethod
    async def generate_graph(
        self,
        prompt: str,
        schema: List[Dict[str, Any]],
        model: str = "",
        mode: str = "prompt",
        api_key: str = "",
        base_url: str = "",
    ) -> LlmResult:
        """Generates a node graph proposal from prompt and node catalog schema."""
        pass
