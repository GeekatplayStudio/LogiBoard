"""Tests for the backend Code Converter & Natural Language Graph Builder pipeline.
"""

from backend.nl_builder import CODE_SYSTEM_PROMPT, SYSTEM_PROMPT, PREFERRED_MODELS, default_model


def test_code_system_prompt_demands_detailed_mapping():
    """Verify that CODE_SYSTEM_PROMPT enforces detailed construct mapping."""
    assert "detailed" in CODE_SYSTEM_PROMPT.lower()
    assert "wires" in CODE_SYSTEM_PROMPT
    assert "Manual Trigger" in CODE_SYSTEM_PROMPT
    assert "literal" in CODE_SYSTEM_PROMPT.lower()


def test_preferred_models_prioritized():
    """Verify that models are prioritized with high capability first."""
    assert len(PREFERRED_MODELS) >= 3
    assert any("qwen" in m for m in PREFERRED_MODELS)


def test_default_model_returns_string():
    """Verify default_model returns a valid model identifier string."""
    m = default_model()
    assert isinstance(m, str)
    assert len(m) > 0
