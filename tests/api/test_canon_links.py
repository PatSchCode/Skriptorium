"""Canon entries linked across worlds over the API (steps 11.20 and 11.22, ADR-131, ADR-132)."""

from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from skriptorium.ai_gateway.errors import RateLimited
from skriptorium.api.flows.linking import estimate_merge
from skriptorium.canon import EntryRef
from skriptorium.context import ContextTooLarge
from skriptorium.storage import InvalidInput
from tests.api.conftest import FakeProvider, services_of

BASE = "/api/canon-links"
SALT = {"world": "die-salzmark", "entry": "meister-oren"}
GLIM = {"world": "glimmergrund", "entry": "oren"}
MERGED = (
    "```kanon\n# Figuren\n\n## Meister Oren\n\nAliasse: Oren, der Alte vom Kai\n\n"
    "Brückenbauer am Kai.\n```\n\nWidersprüche:\n- Alter: etwa 60 gegen über 70; übernommen: "
    "etwa 60\n"
)
MERGED_CONFLICTS = (
    "```kanon\n# Figuren\n\n## Meister Oren\n\nBrückenbauer am Kai. Er ist etwa 60 Jahre alt.\n"
    "```\n\nWidersprüche:\n"
    "- Thema: Alter\n"
    "  Im Eintrag: Er ist etwa 60 Jahre alt.\n"
    "  Fassung 1: Er ist etwa 60 Jahre alt.\n"
    "  Fassung 2: Er ist über 70 Jahre alt.\n"
    "  Fassung 7: Er ist 12.\n"
    "- Thema: Hüter\n"
    "  Im Eintrag: Er hütet die Brücke.\n"
    "  Fassung 2: Er hütet den Turm.\n"
    "- Thema: Werkstatt\n"
    "  Im Eintrag:\n"
    "  Fassung 2: Seine Werkstatt liegt am Kai.\n"
    "- Herkunft bleibt offen.\n"
)
RATED = (
    "Vorschlag: 2\nBegründung: Vollständiger und stimmiger.\n"
    "Fassung 1: knapp, Herkunft fehlt\nFassung 2: ausgeführt\n"
)


@pytest.fixture
def linked(logged_in: TestClient) -> TestClient:
    for name in ("Die Salzmark", "Glimmergrund", "Nebelfurt"):
        assert logged_in.post("/api/worlds", json={"name": name}).status_code == 201
    for world, name, aliases, body in (
        ("die-salzmark", "Meister Oren", ["Oren"], "Brückenbauer."),
        ("glimmergrund", "Oren", [], "Alter Mann am Kai, über 70."),
        ("nebelfurt", "Meister Oren", [], "Lehrmeister."),
    ):
        response = logged_in.post(
            f"/api/worlds/{world}/entries",
            json={"category": "figur", "name": name, "aliases": aliases, "body": body},
        )
        assert response.status_code == 201, response.text
    return logged_in


def _group(client: TestClient, *members: dict[str, str]) -> Any:
    response = client.post(BASE, json={"entries": list(members)})
    assert response.status_code == 200, response.text
    return response.json()


def test_overview_lists_possible_doubles_and_no_groups_at_first(linked: TestClient) -> None:
    body = linked.get(BASE).json()

    assert body["groups"] == []
    assert body["differing"] == 0
    [candidate] = body["candidates"]
    assert candidate["name"] == "Meister Oren"
    assert [(e["world_name"], e["name"]) for e in candidate["entries"]] == [
        ("Die Salzmark", "Meister Oren"),
        ("Glimmergrund", "Oren"),
        ("Nebelfurt", "Meister Oren"),
    ]


def test_link_align_change_and_keep(linked: TestClient) -> None:
    group = _group(linked, SALT, GLIM)
    assert [e["state"] for e in group["entries"]] == ["offen", "offen"]
    assert linked.get(BASE).json()["differing"] == 1
    assert linked.get(f"{BASE}/entry/glimmergrund/oren").json()["group"]["id"] == group["id"]
    assert linked.get(f"{BASE}/entry/nebelfurt/meister-oren").json() == {"group": None}

    saved = linked.put(
        f"{BASE}/{group['id']}",
        json={
            "entries": [SALT, GLIM],
            "name": "Meister Oren",
            "aliases": ["Oren"],
            "category": "figur",
            "body": "Brückenbauer am Kai.",
        },
    )
    assert saved.status_code == 200, saved.text
    assert not saved.json()["differs"]
    entry = linked.get("/api/worlds/glimmergrund/entries/oren").json()
    assert (entry["id"], entry["name"], entry["body"]) == (
        "oren",
        "Meister Oren",
        "Brückenbauer am Kai.",
    )

    linked.patch("/api/worlds/glimmergrund/entries/oren", json={"body": "Neu."})
    changed = linked.get(f"{BASE}/{group['id']}").json()
    assert [e["state"] for e in changed["entries"]] == ["alt", "neu"]
    kept = linked.post(f"{BASE}/{group['id']}/keep", json=GLIM).json()
    assert [e["state"] for e in kept["entries"]] == ["gleich", "eigen"]
    assert not kept["differs"]

    left = linked.post(f"{BASE}/{group['id']}/unlink", json=GLIM).json()
    assert left == {"group": None}
    assert linked.get(f"{BASE}/{group['id']}").status_code == 404


def test_copy_into_other_worlds_and_take_a_change_over(linked: TestClient) -> None:
    assert linked.post("/api/worlds", json={"name": "Aschfeld"}).status_code == 201

    targets = linked.get(f"{BASE}/copy/die-salzmark/meister-oren").json()["targets"]
    assert [(t["world_name"], t["state"], t["name"]) for t in targets] == [
        ("Aschfeld", "neu", None),
        ("Glimmergrund", "ersetzt", "Oren"),
        ("Nebelfurt", "ersetzt", "Meister Oren"),
    ]

    copied = linked.post(
        f"{BASE}/copy", json={**SALT, "worlds": ["aschfeld", "glimmergrund"], "images": True}
    )
    assert copied.status_code == 200, copied.text
    group = copied.json()
    assert [(e["world"], e["state"]) for e in group["entries"]] == [
        ("die-salzmark", "gleich"),
        ("aschfeld", "gleich"),
        ("glimmergrund", "gleich"),
    ]
    assert linked.get("/api/worlds/aschfeld/entries/meister-oren").json()["body"] == "Brückenbauer."

    linked.patch("/api/worlds/aschfeld/entries/meister-oren", json={"body": "Neu."})
    one = linked.post(
        f"{BASE}/{group['id']}/take-over",
        json={"source": {"world": "aschfeld", "entry": "meister-oren"}, "targets": [GLIM]},
    ).json()
    assert [e["state"] for e in one["entries"]] == ["alt", "neu", "neu"]
    rest = linked.post(
        f"{BASE}/{group['id']}/take-over",
        json={"source": {"world": "aschfeld", "entry": "meister-oren"}},
    ).json()
    assert not rest["differs"]
    assert linked.get("/api/worlds/die-salzmark/entries/meister-oren").json()["body"] == "Neu."

    assert linked.post(f"{BASE}/copy", json={**SALT, "worlds": []}).status_code == 422
    assert linked.post(f"{BASE}/copy", json={**SALT, "worlds": ["die-salzmark"]}).status_code == 422


def test_marking_apart_hides_a_double(linked: TestClient) -> None:
    response = linked.post(f"{BASE}/apart", json={"entries": [SALT, GLIM]})
    assert response.status_code == 204

    [candidate] = linked.get(BASE).json()["candidates"]
    worlds = [e["world"] for e in candidate["entries"]]
    assert worlds == ["die-salzmark", "nebelfurt"]


def test_rating_proposes_the_better_version_and_counts_it(
    linked: TestClient, provider: FakeProvider, data_dir: Path
) -> None:
    group = _group(linked, SALT, GLIM)
    provider.chunks = (RATED,)

    response = linked.post(f"{BASE}/{group['id']}/rate", json={"entries": [SALT, GLIM]})

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["basis"] == 1
    assert body["reason"] == "Vollständiger und stimmiger."
    assert body["notes"] == ["knapp, Herkunft fehlt", "ausgeführt"]
    assert body["cost"]["requests"] == 1
    request = provider.requests[0]
    assert request.model == "x-ai/grok-4.6"
    assert "qualitativ bessere" in request.messages[0].content
    assert "Fassung 2 (Welt „Glimmergrund“)" in request.messages[1].content
    assert "Alter Mann am Kai" in request.messages[1].content
    text = next((data_dir / "system" / "verbrauch").glob("*.md")).read_text(encoding="utf-8")
    assert "art: abgleich" in text
    assert "Oren" not in text


def test_rating_without_a_usable_proposal_or_after_a_failure(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    provider.chunks = ("Vorschlag: 7\nBegründung: -\n",)
    body = linked.post(f"{BASE}/{group['id']}/rate", json={"entries": [SALT, GLIM]}).json()
    assert (body["basis"], body["notes"]) == (None, ["", ""])

    provider.chunks = ()
    provider.error = RateLimited("zu viele")
    failed = linked.post(f"{BASE}/{group['id']}/rate", json={"entries": [SALT, GLIM]}).json()
    assert failed["basis"] is None
    assert failed["cost"]["failure"] is not None


def test_merging_returns_the_entry_and_the_contradictions_apart(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    provider.chunks = (MERGED,)
    before = linked.get("/api/worlds/glimmergrund/entries/oren").json()

    response = linked.post(
        f"{BASE}/{group['id']}/merge", json={"entries": [SALT, GLIM], "basis": 0}
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert (body["name"], body["aliases"], body["category"], body["body"]) == (
        "Meister Oren",
        ["Oren", "der Alte vom Kai"],
        "figur",
        "Brückenbauer am Kai.",
    )
    assert body["contradictions"] == ["Alter: etwa 60 gegen über 70; übernommen: etwa 60"]
    assert "Fassung 1 (Welt „Die Salzmark“, Grundlage)" in provider.requests[0].messages[1].content
    assert linked.get("/api/worlds/glimmergrund/entries/oren").json() == before


def test_merging_names_each_contradiction_to_decide(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    provider.chunks = (MERGED_CONFLICTS,)

    body = linked.post(
        f"{BASE}/{group['id']}/merge", json={"entries": [SALT, GLIM], "basis": 0}
    ).json()

    assert body["conflicts"] == [
        {
            "topic": "Alter",
            "taken": "Er ist etwa 60 Jahre alt.",
            "versions": [
                {"index": 0, "text": "Er ist etwa 60 Jahre alt."},
                {"index": 1, "text": "Er ist über 70 Jahre alt."},
            ],
        },
        {
            "topic": "Hüter",
            "taken": "Er hütet die Brücke.",
            "versions": [
                {"index": 0, "text": "Er hütet die Brücke."},
                {"index": 1, "text": "Er hütet den Turm."},
            ],
        },
        {
            "topic": "Werkstatt",
            "taken": "",
            "versions": [{"index": 1, "text": "Seine Werkstatt liegt am Kai."}],
        },
    ]
    assert body["contradictions"] == ["Herkunft bleibt offen."]
    assert "Im Eintrag:" in provider.requests[0].messages[0].content


def test_merging_without_a_block_or_after_a_failure(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    url = f"{BASE}/{group['id']}/merge"
    provider.chunks = ("Kein Block.",)
    empty = linked.post(url, json={"entries": [SALT, GLIM], "basis": 1}).json()
    assert (empty["name"], empty["contradictions"], empty["conflicts"]) == ("", [], [])

    provider.chunks = ()
    provider.error = RateLimited("zu viele")
    failed = linked.post(url, json={"entries": [SALT, GLIM], "basis": 1}).json()
    assert failed["name"] == ""
    assert failed["cost"]["failure"] is not None


def test_estimate_names_the_cost_of_merging(linked: TestClient) -> None:
    group = _group(linked, SALT, GLIM)

    response = linked.post(f"{BASE}/{group['id']}/estimate", json={"entries": [SALT, GLIM]})

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["model"] == "x-ai/grok-4.6"
    assert body["estimate"]["input_tokens"] > 0
    assert body["estimate"]["usd"] > 0
    unknown = linked.post(
        f"{BASE}/{group['id']}/estimate", json={"entries": [SALT, GLIM], "model": "nix/da"}
    )
    assert unknown.status_code == 422
    found = services_of(linked)
    refs = [EntryRef(**SALT), EntryRef(**GLIM)]
    assert estimate_merge(found.context, refs, None).usd is None


def test_the_ai_routes_take_only_entries_of_the_group(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    other = {"world": "nebelfurt", "entry": "meister-oren"}
    url = f"{BASE}/{group['id']}"

    assert linked.post(f"{url}/rate", json={"entries": [SALT, other]}).status_code == 422
    assert linked.post(f"{url}/rate", json={"entries": [SALT, SALT]}).status_code == 422
    assert (
        linked.post(f"{url}/merge", json={"entries": [SALT, GLIM], "basis": 5}).status_code == 422
    )
    assert linked.post(f"{BASE}/00000000/rate", json={"entries": [SALT, GLIM]}).status_code == 404
    assert provider.requests == []


def test_wrong_input_is_refused(linked: TestClient) -> None:
    assert linked.post(BASE, json={"entries": [SALT]}).status_code == 422
    assert (
        linked.post(BASE, json={"entries": [SALT, {"world": "x", "entry": "y"}]}).status_code == 404
    )
    bad = {"world": "..", "entry": "y"}
    assert linked.post(BASE, json={"entries": [SALT, bad]}).status_code == 422
    group = _group(linked, SALT, GLIM)
    assert (
        linked.post(
            f"{BASE}/{group['id']}/keep", json={"world": "nebelfurt", "entry": "meister-oren"}
        ).status_code
        == 404
    )
    assert (
        linked.put(
            f"{BASE}/{group['id']}",
            json={"entries": [SALT], "name": "", "aliases": [], "category": "figur", "body": ""},
        ).status_code
        == 422
    )


def test_deleting_an_entry_takes_it_out_of_its_group(linked: TestClient) -> None:
    group = _group(linked, SALT, GLIM, {"world": "nebelfurt", "entry": "meister-oren"})

    assert linked.delete("/api/worlds/nebelfurt/entries/meister-oren").status_code == 204

    shown = linked.get(f"{BASE}/{group['id']}").json()
    assert [e["world"] for e in shown["entries"]] == ["die-salzmark", "glimmergrund"]


def test_stories_still_see_only_their_own_world(linked: TestClient, provider: FakeProvider) -> None:
    _group(linked, SALT, GLIM)
    story = linked.post(
        "/api/worlds/glimmergrund/stories", json={"title": "Am Kai", "form": "kurzgeschichte"}
    )
    assert story.status_code == 201, story.text
    story_id = story.json()["id"]

    response = linked.post(
        f"/api/worlds/glimmergrund/stories/{story_id}/chapters/1/write",
        json={"instruction": "@Oren kommt.", "references": ["oren"]},
    )

    assert response.status_code == 200, response.text
    prompt = "\n".join(message.content for message in provider.requests[0].messages)
    assert "Alter Mann am Kai" in prompt
    assert "Brückenbauer" not in prompt
    assert "Lehrmeister" not in prompt


def test_versions_that_do_not_fit_or_are_too_few_are_refused(
    linked: TestClient, provider: FakeProvider
) -> None:
    group = _group(linked, SALT, GLIM)
    found = services_of(linked)
    versions = found.context.link_versions([EntryRef(**SALT), EntryRef(**GLIM)])

    with pytest.raises(ContextTooLarge):
        found.context.build_link_merge(versions, 0, budget=10)
    with pytest.raises(InvalidInput, match="mindestens zwei"):
        found.context.build_link_rating(versions[:1])
    unknown = linked.post(
        f"{BASE}/{group['id']}/rate", json={"entries": [SALT, GLIM], "model": "nix/da"}
    )
    assert unknown.status_code == 422
    assert provider.requests == []
