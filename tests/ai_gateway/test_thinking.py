"""Tests for the thinking level per model (roadmap step 11.28, ADR-134)."""

import asyncio

import httpx2

from skriptorium.ai_gateway import DEFAULT_MODELS, ModelCatalog, ThinkingChoice
from skriptorium.ai_gateway.models import level_of, reasoning_for

GROK = {
    "id": "x-ai/grok-4.6",
    "name": "Grok 4.6",
    "architecture": {"output_modalities": ["text"]},
    "pricing": {"prompt": "0.000002", "completion": "0.000006"},
    "reasoning": {"mandatory": True, "supported_efforts": ["xhigh", "high", "medium", "low"]},
}
GEMMA = {
    **GROK,
    "id": "google/gemma-4-31b-it",
    "reasoning": {"mandatory": False, "default_enabled": False},
}
DEEPSEEK = {
    **GROK,
    "id": "deepseek/deepseek-v4.1-flash",
    "reasoning": {"mandatory": False, "supported_efforts": ["max", "high", "low", "none"]},
}
ALWAYS = {**GROK, "id": "a/denkt-immer", "reasoning": {"mandatory": True}}
MISTRAL = {**GROK, "id": "mistralai/mistral-large-2512", "supported_parameters": ["max_tokens"]}
del MISTRAL["reasoning"]
SWITCH_ONLY = {**MISTRAL, "id": "b/schalter", "supported_parameters": ["reasoning"]}


def loaded(chosen: dict[str, str] | None = None) -> ModelCatalog:
    models = [GROK, GEMMA, DEEPSEEK, ALWAYS, MISTRAL, SWITCH_ONLY]
    found = ModelCatalog(
        transport=httpx2.MockTransport(lambda _: httpx2.Response(200, json={"data": models})),
        thinking=(chosen or {}).get,
    )
    asyncio.run(found.refresh())
    return found


def test_levels_follow_the_catalog() -> None:
    found = loaded()

    assert found.thinking("x-ai/grok-4.6") == ThinkingChoice(
        ("low", "medium", "high", "xhigh"), "low", "low"
    )
    assert found.thinking("google/gemma-4-31b-it") == ThinkingChoice(("off", "on"), "off", "off")
    assert found.thinking("deepseek/deepseek-v4.1-flash") == ThinkingChoice(
        ("off", "low", "high", "max"), "off", "off"
    )
    assert found.thinking("b/schalter") == ThinkingChoice(("off", "on"), "off", "off")
    assert found.thinking("a/denkt-immer") == ThinkingChoice((), "on", None)
    assert found.thinking("mistralai/mistral-large-2512") == ThinkingChoice((), None, None)
    assert found.thinking("not/in-catalog") is None


def test_without_a_choice_the_preset_applies() -> None:
    found = loaded()

    assert found["x-ai/grok-4.6"] is DEFAULT_MODELS["x-ai/grok-4.6"]
    assert dict(found["google/gemma-4-31b-it"].reasoning) == {"enabled": False}


def test_chosen_level_reaches_the_request_setting() -> None:
    found = loaded(
        {
            "x-ai/grok-4.6": "high",
            "google/gemma-4-31b-it": "on",
            "deepseek/deepseek-v4.1-flash": "off",
        }
    )

    assert dict(found["x-ai/grok-4.6"].reasoning) == {"effort": "high"}
    assert found.thinking("x-ai/grok-4.6") == ThinkingChoice(
        ("low", "medium", "high", "xhigh"), "high", "low"
    )
    assert dict(found["google/gemma-4-31b-it"].reasoning) == {"enabled": True}
    # A model that knows the effort "none" is switched off with it.
    assert dict(found["deepseek/deepseek-v4.1-flash"].reasoning) == {"effort": "none"}


def test_a_level_the_model_no_longer_offers_falls_back_to_the_preset() -> None:
    found = loaded({"x-ai/grok-4.6": "off", "google/gemma-4-31b-it": "high"})

    assert found["x-ai/grok-4.6"] is DEFAULT_MODELS["x-ai/grok-4.6"]
    assert found.thinking("x-ai/grok-4.6") == ThinkingChoice(
        ("low", "medium", "high", "xhigh"), "low", "low"
    )
    assert dict(found["google/gemma-4-31b-it"].reasoning) == {"enabled": False}


def test_chosen_level_of_the_fixed_order_holds_without_catalog() -> None:
    found = ModelCatalog(
        transport=httpx2.MockTransport(lambda _: httpx2.Response(503)),
        thinking={"x-ai/grok-4.6": "medium"}.get,
    )
    asyncio.run(found.refresh())

    assert not found.available
    assert dict(found["x-ai/grok-4.6"].reasoning) == {"effort": "medium"}
    assert found.thinking("x-ai/grok-4.6") is None


def test_use_thinking_sets_the_source_later() -> None:
    found = loaded()
    found.use_thinking({"x-ai/grok-4.6": "xhigh"}.get)

    assert dict(found["x-ai/grok-4.6"].reasoning) == {"effort": "xhigh"}


def test_levels_and_settings_convert_both_ways() -> None:
    for level in ("off", "on", "minimal", "low", "medium", "high", "xhigh", "max"):
        assert level_of(reasoning_for(level)) == level
    assert level_of(reasoning_for("off", effort_none=True)) == "off"
