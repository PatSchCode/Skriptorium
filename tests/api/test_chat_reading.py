"""Reading TypingMind chats over the API (roadmap step 11.19, ADR-130): nothing is stored."""

import asyncio
import base64
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from skriptorium.ai_gateway import Completed, CompletionRequest, StreamEvent, TextChunk, Usage
from skriptorium.ai_gateway.errors import RateLimited
from skriptorium.api.flows.chat_reading import estimate, merge_entry
from skriptorium.canon import CanonService
from skriptorium.context import ContextBuilder, ContextTooLarge
from skriptorium.manuscript import ManuscriptService
from skriptorium.storage import DocumentStore
from tests.api.conftest import FakeProvider, services_of
from tests.api.test_writing import writer

__all__ = ["writer"]

FIXTURE = Path(__file__).parents[1] / "canon" / "fixtures" / "typingmind" / "chat-export.json"
WORLD = "/api/worlds/die-salzmark"
PROPOSAL = "Gefunden:\n```kanon\n# Figuren\n\n## Tilde Marr\n\nFährfrau.\n```\n"


def _upload(client: TestClient) -> Any:
    content = base64.b64encode(FIXTURE.read_bytes()).decode()
    response = client.post(f"{WORLD}/import/typingmind", json={"content": content})
    assert response.status_code == 200, response.text
    return response.json()


def test_upload_lists_chats_with_sections_and_stores_nothing(writer: TestClient) -> None:
    before = writer.get(f"{WORLD}/entries").json()

    body = _upload(writer)

    assert [chat["title"] for chat in body["chats"]] == ["Die Salzinseln", "Der Leuchtturm"]
    first = body["chats"][0]
    assert (first["id"], first["messages"], len(first["sections"])) == ("K1", 5, 1)
    assert first["tokens"] > 0
    assert first["sections"][0].startswith("**Autor:**\nErfinde eine Inselgruppe")
    assert "Denk-Inhalte der KI: 2" in body["not_taken_over"]
    # The system message comes apart, as sections of its own (owner, 2026-12-24).
    assert first["system_sections"] == [
        "**Systemanweisung:**\nDu bist ein Erzähler. Heute ist {local_date}.\n\n"
        "**Systemanweisung:**\nWerkzeug-Hinweis"
    ]
    assert first["system_tokens"] > 0
    assert all("Systemanweisung" not in section for section in first["sections"])
    assert writer.get(f"{WORLD}/entries").json() == before


def test_upload_refuses_broken_files_without_echoing_them(writer: TestClient) -> None:
    broken = writer.post(f"{WORLD}/import/typingmind", json={"content": "GEHEIM!!"})
    assert broken.status_code == 422
    assert "GEHEIM" not in broken.text
    other = base64.b64encode(b'{"geheim": 1}').decode()
    refused = writer.post(f"{WORLD}/import/typingmind", json={"content": other})
    assert refused.status_code == 422
    assert "geheim" not in refused.text
    missing = writer.post(
        "/api/worlds/fehlt/import/typingmind", json={"content": base64.b64encode(b"[]").decode()}
    )
    assert missing.status_code == 404


def test_estimate_names_requests_and_cost_of_the_preset_model(writer: TestClient) -> None:
    sections = [chat["sections"][0] for chat in _upload(writer)["chats"]]

    response = writer.post(f"{WORLD}/chats/estimate", json={"sections": sections})

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["model"] == "x-ai/grok-4.6"
    estimate = body["estimate"]
    assert (estimate["read_requests"], estimate["merge_requests"]) == (2, 3)
    assert 0 < estimate["low_usd"] < estimate["high_usd"]


def test_estimate_without_prices_and_with_unknown_model(writer: TestClient) -> None:
    unknown = writer.post(f"{WORLD}/chats/estimate", json={"sections": ["x"], "model": "nix/da"})
    assert unknown.status_code == 422
    too_large = writer.post(f"{WORLD}/chats/estimate", json={"sections": ["x" * 110_000]})
    assert too_large.status_code == 422
    found = services_of(writer)
    unpriced = estimate(found.context, "die-salzmark", ["**KI:**\nText"], None)
    assert (unpriced.read_requests, unpriced.low_usd, unpriced.high_usd) == (1, None, None)


def test_reading_a_section_returns_the_proposal_block_and_counts_it(
    writer: TestClient, provider: FakeProvider, data_dir: Path
) -> None:
    provider.chunks = (PROPOSAL,)
    section = _upload(writer)["chats"][0]["sections"][0]

    response = writer.post(
        f"{WORLD}/chats/read",
        json={
            "section": section,
            "number": 1,
            "total": 2,
            "title": "Die Salzinseln",
            "found": ["Weißes Auge"],
        },
    )

    assert response.status_code == 200, response.text
    assert response.json() == {
        "proposals": "# Figuren\n\n## Tilde Marr\n\nFährfrau.",
        "requests": 1,
        "input_tokens": 1200,
        "output_tokens": 40,
        "cost_usd": 0.0021,
        "failure": None,
    }
    request = provider.requests[0]
    assert request.model == "x-ai/grok-4.6"
    assert "- Weißes Auge" in request.messages[0].content
    assert "- Kael (Figur)" in request.messages[0].content
    assert request.messages[1].content.startswith("# Abschnitt 1 von 2 aus dem Chat „Die")
    assert services_of(writer).usage.month().requests == 1
    text = next((data_dir / "system" / "verbrauch").glob("*.md")).read_text(encoding="utf-8")
    assert "art: chatauslese" in text
    assert "Tilde" not in text


def test_reading_uses_the_task_model_then_the_world_builder_model(
    writer: TestClient, provider: FakeProvider
) -> None:
    body = {"section": "**Autor:**\nText", "number": 1, "total": 1}
    writer.put("/api/models/aufgaben", json={"tasks": {"weltenbau": "deepseek/deepseek-v3.2"}})
    writer.post(f"{WORLD}/chats/read", json=body)
    writer.put(
        "/api/models/aufgaben",
        json={"tasks": {"weltenbau": "deepseek/deepseek-v3.2", "chatauslese": "x-ai/grok-4.7"}},
    )
    writer.post(f"{WORLD}/chats/read", json=body)
    writer.post(f"{WORLD}/chats/read", json={**body, "model": "qwen/qwen3.8-max-0902"})

    assert [request.model for request in provider.requests] == [
        "deepseek/deepseek-v3.2",
        "x-ai/grok-4.7",
        "qwen/qwen3.8-max-0902",
    ]


def test_a_failed_request_is_reported_and_counted(
    writer: TestClient, provider: FakeProvider
) -> None:
    provider.error = RateLimited("zu viele")

    response = writer.post(
        f"{WORLD}/chats/read", json={"section": "**KI:**\nText", "number": 1, "total": 1}
    )

    assert response.status_code == 200
    assert response.json()["failure"] == "zu_viele_anfragen"
    assert response.json()["proposals"] == ""
    assert services_of(writer).usage.month().requests == 1


@pytest.mark.parametrize(
    "body",
    [
        {"section": "Text", "number": 2, "total": 1},
        {"section": "", "number": 1, "total": 1},
        {"section": "Text", "number": 1, "total": 1, "model": "nix/da"},
    ],
)
def test_reading_refuses_bad_orders(
    writer: TestClient, provider: FakeProvider, body: dict[str, Any]
) -> None:
    assert writer.post(f"{WORLD}/chats/read", json=body).status_code == 422
    assert provider.requests == []


def test_grouping_matches_proposals_and_stored_entries(writer: TestClient) -> None:
    response = writer.post(
        f"{WORLD}/chats/group",
        json={
            "proposals": [
                "# Figuren\n\n## Tilde Marr\n\nFährfrau.",
                "# Figuren\n\n## tilde marr\n\nWohnt im Leuchtturm.",
                "# Figuren\n\n## Kael\n\nTrägt einen Mantel.",
                "# Orte\n\n## Weißes Auge\n\nLeuchtturm.",
            ]
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["ready"] == "# Orte\n\n## Weißes Auge\n\nLeuchtturm.\n"
    assert [(g["name"], g["existing"], len(g["versions"])) for g in body["groups"]] == [
        ("Tilde Marr", None, 2),
        ("Kael", "kael", 2),
    ]


def test_merging_an_entry_with_the_stored_one(writer: TestClient, provider: FakeProvider) -> None:
    provider.chunks = ("```kanon\n# Figuren\n\n## Kael\n\nFährmann im Mantel.\n```",)

    response = writer.post(
        f"{WORLD}/chats/merge",
        json={
            "name": "Kael",
            "category": "figur",
            "existing": "kael",
            "versions": ["## Kael\n\nFährmann, schweigsam.\n", "## Kael\n\nTrägt einen Mantel."],
        },
    )

    assert response.status_code == 200, response.text
    assert response.json()["proposals"] == "# Figuren\n\n## Kael\n\nFährmann im Mantel."
    assert "gespeicherter Eintrag im Kanon" in provider.requests[0].messages[1].content
    missing = writer.post(
        f"{WORLD}/chats/merge",
        json={"name": "X", "existing": "fehlt", "versions": ["## X", "## X"]},
    )
    assert missing.status_code == 404
    single = writer.post(f"{WORLD}/chats/merge", json={"name": "X", "versions": ["## X"]})
    assert single.status_code == 422


class _Echo:
    """Answers each merge with a block that names how many versions it saw."""

    name = "echo"

    def __init__(self) -> None:
        self.requests: list[CompletionRequest] = []

    async def stream(self, request: CompletionRequest) -> AsyncIterator[StreamEvent]:
        self.requests.append(request)
        count = request.messages[1].content.count("=== Fassung ")
        yield TextChunk(f"```kanon\n# Figuren\n\n## Kael\n\nAus {count} Fassungen.\n```")
        yield Completed(Usage(100, 10, 0.001), "stop")

    async def aclose(self) -> None:
        """Nothing to close."""


def test_versions_that_do_not_fit_are_merged_in_steps(tmp_path: Path) -> None:
    store = DocumentStore(tmp_path / "data")
    canon = CanonService(store)
    canon.create_world("Die Salzmark", "")
    builder = ContextBuilder(canon, ManuscriptService(store))
    provider = _Echo()
    recorded: list[str] = []
    versions = [f"## Kael\n\n{'Mantel ' * 2600}{index}" for index in range(6)]

    answer = asyncio.run(
        merge_entry(
            builder,
            provider,
            "die-salzmark",
            "Kael",
            "figur",
            versions,
            True,
            "x-ai/grok-4.6",
            {"x-ai/grok-4.6": object()},  # type: ignore[dict-item]
            lambda kind, model, usage, outcome: recorded.append(f"{kind}:{outcome}"),
        )
    )

    assert answer.proposals == "# Figuren\n\n## Kael\n\nAus 2 Fassungen."
    assert answer.requests == len(provider.requests) > 1
    assert answer.cost_usd == pytest.approx(0.001 * answer.requests)
    assert set(recorded) == {"chatauslese:ok"}
    assert "gespeicherter Eintrag" in provider.requests[0].messages[1].content


@pytest.fixture
def builder(tmp_path: Path) -> ContextBuilder:
    store = DocumentStore(tmp_path / "data")
    canon = CanonService(store)
    canon.create_world("Die Salzmark", "")
    return ContextBuilder(canon, ManuscriptService(store))


MODELS: Any = {"m": object()}


class _Scripted:
    """Answers with the given texts in turn; ``None`` stands for a failed request."""

    name = "scripted"

    def __init__(self, *answers: str | None, cost: float | None = 0.001) -> None:
        self.answers = list(answers)
        self.cost = cost
        self.requests: list[CompletionRequest] = []

    async def stream(self, request: CompletionRequest) -> AsyncIterator[StreamEvent]:
        self.requests.append(request)
        answer = self.answers.pop(0)
        if answer is None:
            raise RateLimited("zu viele")
        yield TextChunk(answer)
        yield Completed(Usage(100, 10, self.cost), "stop")

    async def aclose(self) -> None:
        """Nothing to close."""


def _merge(builder: ContextBuilder, provider: Any, versions: list[str], **kw: Any) -> Any:
    return asyncio.run(
        merge_entry(
            builder, provider, "die-salzmark", "Kael", None, versions, False, "m", MODELS, **kw
        )
    )


BIG = "## Kael\n\n" + "Mantel " * 2600


def test_sections_and_orders_out_of_bounds(builder: ContextBuilder) -> None:
    from skriptorium.api.flows.chat_reading import read_section, sections_of
    from skriptorium.canon import ChatMessage, InvalidInput

    builder.chat_sections = lambda *a, **k: (_ for _ in ()).throw(  # type: ignore[method-assign]
        ContextTooLarge(1, 2, ())
    )
    with pytest.raises(InvalidInput):
        sections_of(builder, "die-salzmark", "c", "T", "", [ChatMessage("user", "x")])
    with pytest.raises(InvalidInput, match="Zeichen"):
        asyncio.run(
            read_section(
                builder, _Scripted(), "die-salzmark", "x" * 120_001, (1, 1), "", (), "m", MODELS
            )
        )
    with pytest.raises(InvalidInput, match="Funde"):
        asyncio.run(
            read_section(
                builder, _Scripted(), "die-salzmark", "x", (1, 1), "", ["n"] * 2001, "m", MODELS
            )
        )
    with pytest.raises(InvalidInput, match="Modell"):
        asyncio.run(
            read_section(builder, _Scripted(), "die-salzmark", "x", (1, 1), "", (), "?", MODELS)
        )
    with pytest.raises(InvalidInput, match="Fassungen"):
        _merge(builder, _Scripted(), ["## Kael"])
    with pytest.raises(InvalidInput, match="Zeichen"):
        _merge(builder, _Scripted(), ["## Kael", "x" * 40_001])


def test_two_versions_that_do_not_fit_are_refused(builder: ContextBuilder) -> None:
    from skriptorium.canon import InvalidInput

    with pytest.raises(InvalidInput):
        _merge(builder, _Scripted(), [BIG * 3, BIG * 3])


def test_a_failure_while_merging_in_steps_stops_and_is_reported(builder: ContextBuilder) -> None:
    first_fails = _Scripted(None)
    answer = _merge(builder, first_fails, [BIG] * 6)
    assert (answer.failure, answer.proposals, answer.requests) == ("zu_viele_anfragen", "", 1)

    second_fails = _Scripted("```kanon\nA\n```", None)
    answer = _merge(builder, second_fails, [BIG] * 6)
    assert (answer.failure, answer.proposals, answer.requests) == ("zu_viele_anfragen", "", 2)


def test_an_empty_half_leaves_the_other_and_unknown_cost_stays_unknown(
    builder: ContextBuilder,
) -> None:
    provider = _Scripted("```kanon\n```", "```kanon\nB\n```", cost=None)

    answer = _merge(builder, provider, [BIG] * 6)

    assert answer.proposals == "B"
    assert answer.requests == 2
    assert answer.cost_usd is None
    assert answer.failure is None


def test_a_single_version_of_a_half_needs_no_request(builder: ContextBuilder) -> None:
    provider = _Scripted("```kanon\nB\n```", "```kanon\nC\n```")

    answer = _merge(builder, provider, [BIG * 2] * 3)

    assert (answer.proposals, answer.requests, answer.failure) == ("C", 2, None)
    assert (BIG * 2).strip() in provider.requests[1].messages[-1].content


def test_merging_stops_asking_past_the_limit_and_leaves_the_rest(
    builder: ContextBuilder, monkeypatch: pytest.MonkeyPatch
) -> None:
    from skriptorium.api.flows import chat_reading

    monkeypatch.setattr(chat_reading, "MAX_MERGE_REQUESTS", 1)
    provider = _Scripted("```kanon\nA\n```")

    answer = _merge(builder, provider, [BIG] * 6)

    assert answer.requests == 1
    assert answer.proposals == "\n\n".join(["A", BIG, BIG, BIG])


def test_grouping_refuses_too_much_text(writer: TestClient) -> None:
    url = "/api/worlds/die-salzmark/chats/group"
    response = writer.post(url, json={"proposals": ["x" * 20_001]})
    assert response.status_code == 422
    response = writer.post(url, json={"proposals": ["x" * 20_000] * 101})
    assert response.status_code == 422


def test_an_answer_without_a_proposal_block_counts_as_no_result(builder: ContextBuilder) -> None:
    from skriptorium.api.flows.chat_reading import read_section

    answer = asyncio.run(
        read_section(
            builder,
            _Scripted("Dazu kann ich nichts beitragen."),
            "die-salzmark",
            "x",
            (1, 1),
            "",
            (),
            "m",
            MODELS,
        )
    )

    assert (answer.proposals, answer.failure, answer.cost_usd) == ("", "ohne_ergebnis", 0.001)
    assert answer.input_tokens == 100

    merged = _merge(builder, _Scripted("Nein."), ["## Kael", "## Kael"])
    assert (merged.proposals, merged.failure) == ("", "ohne_ergebnis")
