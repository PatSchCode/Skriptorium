"""Carrying a character card over by AI (roadmap step 12.5, ADR-138): nothing is stored."""

import asyncio
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from skriptorium.ai_gateway import Completed, CompletionRequest, StreamEvent, TextChunk, Usage
from skriptorium.ai_gateway.errors import ModelRefused
from skriptorium.api.flows.card_transfer import TransferPart, estimate, transfer_part
from skriptorium.context import CardBlock
from skriptorium.storage import InvalidInput
from tests.api.conftest import FakeProvider, services_of
from tests.api.test_writing import writer

__all__ = ["writer"]

WORLD = "/api/worlds/die-salzmark"
TRANSFER = f"{WORLD}/import/sillytavern/transfer"
PART = {
    "part": "eigenschaften",
    "blocks": [{"label": "Age", "text": "31"}, {"text": "She has wings."}, {"text": "Futa."}],
}
ANSWER = (
    "```karte\n=== Block 1 ===\nBeschriftung: Alter\n31\n"
    "=== Block 2 ===\nSie hat Flügel.\n=== Block 3 ===\nENTFÄLLT\n```"
)
MODELS: Any = {"m": object()}


def test_a_part_comes_back_in_its_order_and_is_counted(
    writer: TestClient, provider: FakeProvider, data_dir: Path
) -> None:
    provider.chunks = (ANSWER,)
    before = writer.get(f"{WORLD}/entries").json()

    response = writer.post(
        TRANSFER,
        json={"figure": "Mikayla", "part": PART, "translate": True, "removed": ["Body: futa"]},
    )

    assert response.status_code == 200, response.text
    assert response.json() == {
        "blocks": [
            {"label": "Alter", "text": "31", "dropped": False},
            {"label": "", "text": "Sie hat Flügel.", "dropped": False},
            {"label": "", "text": "", "dropped": True},
        ],
        "missing": 0,
        "input_tokens": 1200,
        "output_tokens": 40,
        "cost_usd": 0.0021,
        "failure": None,
    }
    request = provider.requests[0]
    assert request.model == "x-ai/grok-4.6"
    assert request.max_tokens == 1000
    assert "  - Body: futa" in request.messages[0].content
    assert writer.get(f"{WORLD}/entries").json() == before
    text = next((data_dir / "system" / "verbrauch").glob("*.md")).read_text(encoding="utf-8")
    assert "art: kartenuebertragung" in text
    assert "Flügel" not in text


def test_the_task_model_then_the_world_builder_model(
    writer: TestClient, provider: FakeProvider
) -> None:
    provider.chunks = (ANSWER,)
    body = {"part": PART, "translate": True}
    writer.put("/api/models/aufgaben", json={"tasks": {"weltenbau": "deepseek/deepseek-v3.2"}})
    writer.post(TRANSFER, json=body)
    tasks = {"weltenbau": "deepseek/deepseek-v3.2", "kartenuebertragung": "x-ai/grok-4.7"}
    writer.put("/api/models/aufgaben", json={"tasks": tasks})
    writer.post(TRANSFER, json=body)
    writer.post(TRANSFER, json={**body, "model": "qwen/qwen3.8-max-0902"})

    assert [request.model for request in provider.requests] == [
        "deepseek/deepseek-v3.2",
        "x-ai/grok-4.7",
        "qwen/qwen3.8-max-0902",
    ]


def test_a_refusal_and_an_answer_without_block_are_reported(
    writer: TestClient, provider: FakeProvider
) -> None:
    provider.error = ModelRefused("nein")
    refused = writer.post(TRANSFER, json={"part": PART, "translate": True}).json()
    assert (refused["failure"], refused["blocks"]) == ("abgelehnt", [])
    provider.error = None
    provider.chunks = ("Dabei helfe ich nicht.",)
    empty = writer.post(TRANSFER, json={"part": PART, "translate": True}).json()
    assert (empty["failure"], empty["blocks"], empty["input_tokens"]) == ("ohne_ergebnis", [], 1200)
    assert services_of(writer).usage.month().requests == 2


def test_blocks_the_answer_leaves_out_stay_as_sent(
    writer: TestClient, provider: FakeProvider
) -> None:
    provider.chunks = ("```karte\n=== Block 2 ===\nSie hat Flügel.\n=== Block 3 ===\n\n```",)

    body = writer.post(TRANSFER, json={"part": PART, "translate": True}).json()

    assert body["missing"] == 2
    assert [block["text"] for block in body["blocks"]] == ["31", "Sie hat Flügel.", "Futa."]
    assert body["blocks"][0]["label"] == "Age"


def test_a_heading_of_the_card_is_carried_over_by_its_label(
    writer: TestClient, provider: FakeProvider
) -> None:
    """Card headings like "APPEARANCE" have a label and no text (found with a real card)."""
    part = {
        "part": "eigenschaften",
        "blocks": [{"label": "APPEARANCE", "text": ""}, {"label": "Age", "text": "31"}],
    }
    estimate = writer.post(f"{TRANSFER}/estimate", json={"parts": [part], "translate": True})
    assert estimate.status_code == 200, estimate.text
    provider.chunks = (
        "```karte\n=== Block 1 ===\nBeschriftung: AUSSEHEN\n"
        "=== Block 2 ===\nBeschriftung: Alter\n31\n```",
    )
    body = writer.post(TRANSFER, json={"part": part, "translate": True}).json()
    assert body["missing"] == 0
    assert [(block["label"], block["text"]) for block in body["blocks"]] == [
        ("AUSSEHEN", ""),
        ("Alter", "31"),
    ]
    sent = provider.requests[-1].messages[1].content
    assert "=== Block 1 ===\nBeschriftung: APPEARANCE\n\n=== Block 2 ===" in sent
    provider.chunks = (
        "```karte\n=== Block 1 ===\n\n=== Block 2 ===\nBeschriftung: Alter\n31\n```",
    )
    kept = writer.post(TRANSFER, json={"part": part, "translate": True}).json()
    assert kept["missing"] == 1
    assert kept["blocks"][0] == {"label": "APPEARANCE", "text": "", "dropped": False}


def test_the_word_for_user_goes_to_the_model(writer: TestClient, provider: FakeProvider) -> None:
    order = {"part": PART, "translate": True, "user_word": "du"}
    estimate = writer.post(f"{TRANSFER}/estimate", json={**order, "parts": [PART]})
    assert estimate.status_code == 200, estimate.text
    writer.post(TRANSFER, json=order)
    assert "setzt du „du“ ein" in provider.requests[-1].messages[0].content


@pytest.mark.parametrize(
    "body",
    [
        {"part": PART, "translate": False},
        {"part": PART, "translate": True, "model": "nix/da"},
        {"part": {"part": "notizen", "blocks": [{"text": "x"}]}, "translate": True},
        {"part": {"part": "szene", "blocks": []}, "translate": True},
        {"part": {"part": "szene", "blocks": [{"text": "x" * 24_001}]}, "translate": True},
        {"part": PART, "translate": True, "removed": ["x"] * 101},
        {"part": {"part": "szene", "blocks": [{"label": " ", "text": " "}]}, "translate": True},
    ],
)
def test_bad_orders_are_refused(
    writer: TestClient, provider: FakeProvider, body: dict[str, Any]
) -> None:
    assert writer.post(TRANSFER, json=body).status_code == 422
    assert provider.requests == []


def test_an_unknown_world_is_refused(writer: TestClient, provider: FakeProvider) -> None:
    body = {"part": PART, "translate": True}
    assert (
        writer.post("/api/worlds/fehlt/import/sillytavern/transfer", json=body).status_code == 404
    )
    estimate_url = "/api/worlds/fehlt/import/sillytavern/transfer/estimate"
    assert writer.post(estimate_url, json={"parts": [PART], "translate": True}).status_code == 404
    assert provider.requests == []


def test_the_estimate_names_requests_and_cost(writer: TestClient) -> None:
    url = f"{TRANSFER}/estimate"
    scene = {"part": "szene", "blocks": [{"text": "Long scene. " * 200}]}

    body = writer.post(url, json={"figure": "M", "parts": [PART, scene], "translate": True}).json()

    assert body["model"] == "x-ai/grok-4.6"
    assert body["estimate"]["requests"] == 2
    assert 0 < body["estimate"]["low_usd"] < body["estimate"]["high_usd"]
    nothing = writer.post(url, json={"parts": [PART], "translate": False}).json()
    assert nothing["estimate"] == {"requests": 0, "low_usd": 0.0, "high_usd": 0.0}
    unknown = writer.post(url, json={"parts": [PART], "translate": True, "model": "nix/da"})
    assert unknown.status_code == 422


def test_estimate_without_prices_and_with_too_much() -> None:
    part = TransferPart("lorebook", (CardBlock("", "Text"),))
    unpriced = estimate("M", [part], translate=False, removed=["Age"], model=None)
    assert (unpriced.requests, unpriced.low_usd, unpriced.high_usd) == (1, None, None)
    assert estimate("M", [], translate=True, removed=(), model=None).requests == 0
    with pytest.raises(InvalidInput, match="Teile"):
        estimate("M", [part] * 65, translate=True, removed=(), model=None)
    many = TransferPart("lorebook", (CardBlock("", "x"),) * 201)
    with pytest.raises(InvalidInput, match="Blöcke"):
        estimate("M", [many], translate=True, removed=(), model=None)
    big = TransferPart("lorebook", (CardBlock("", "x" * 12_000),) * 3)
    with pytest.raises(InvalidInput, match="Zeichen"):
        estimate("M", [big], translate=True, removed=(), model=None)
    with pytest.raises(InvalidInput, match="verworfene"):
        estimate("M", [part], translate=True, removed=["x" * 2001], model=None)


class _Scripted:
    """Answers with ``answer`` and a usage without token counts."""

    name = "scripted"

    def __init__(self, answer: str) -> None:
        self.answer = answer
        self.requests: list[CompletionRequest] = []

    async def stream(self, request: CompletionRequest) -> AsyncIterator[StreamEvent]:
        self.requests.append(request)
        yield TextChunk(self.answer)
        yield Completed(Usage(None, None, None), "stop")

    async def aclose(self) -> None:
        """Nothing to close."""


def test_unknown_usage_and_output_room_of_the_longest_part() -> None:
    long = TransferPart("szene", (CardBlock("", "word " * 4_800),))
    provider = _Scripted("```karte\n=== Block 1 ===\nWort\n```")

    answer = asyncio.run(
        transfer_part(provider, "M", long, translate=True, removed=(), model="m", models=MODELS)
    )

    assert (answer.input_tokens, answer.output_tokens, answer.cost_usd) == (0, 0, None)
    assert answer.blocks[0].text == "Wort"
    assert provider.requests[0].max_tokens == 11_667
    with pytest.raises(InvalidInput, match="Modell"):
        asyncio.run(
            transfer_part(provider, "M", long, translate=True, removed=(), model="?", models=MODELS)
        )
