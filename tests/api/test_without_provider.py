"""Without an AI key the flows that call a model answer 503 before touching any data."""

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from skriptorium.api import create_app
from skriptorium.api.settings import Settings
from tests.api.conftest import ORIGIN, PASSWORD, cheap_hasher, set_up_password

WORLD = "/api/worlds/die-salzmark"


@pytest.fixture
def keyless(data_dir: Path) -> Iterator[TestClient]:
    app = create_app(
        Settings(data_dir=data_dir, ui_dir=data_dir / "no-ui"),
        hasher=cheap_hasher(),
        provider_factory=lambda _: None,
        image_provider_factory=lambda _: None,
    )
    with TestClient(app, base_url=ORIGIN, headers={"Origin": ORIGIN}) as client:
        set_up_password(client)
        assert client.post("/api/auth/login", json={"password": PASSWORD}).status_code == 204
        yield client


@pytest.mark.parametrize(
    "path",
    [
        f"{WORLD}/entries/kael/appearance",
        f"{WORLD}/entries/kael/figure-looks",
        f"{WORLD}/entries/kael/figure-looks/suggestions",
        f"{WORLD}/entries/kael/images/bild-000000000000.png/describe",
        f"{WORLD}/maps/karte-000000000000.png/describe",
        f"{WORLD}/stories/am-ufer/guests/nordland/ragna/fit",
    ],
)
def test_models_are_not_called_without_a_key(keyless: TestClient, path: str) -> None:
    response = keyless.post(path, json={"model": "x-ai/grok-4.6", "answers": {}})
    assert response.status_code == 503
    assert response.json()["detail"] == "KI-Anbieter nicht eingerichtet"


@pytest.mark.parametrize(
    ("path", "body"),
    [
        ("chats/read", {"section": "Text", "number": 1, "total": 1}),
        ("chats/merge", {"name": "Kael", "versions": ["## Kael", "## Kael"]}),
        (
            "import/sillytavern/transfer",
            {"part": {"part": "lorebook", "blocks": [{"text": "x"}]}, "translate": True},
        ),
    ],
)
def test_chats_are_not_read_without_a_key(
    keyless: TestClient, path: str, body: dict[str, object]
) -> None:
    response = keyless.post(f"{WORLD}/{path}", json=body)
    assert response.status_code == 503
    assert response.json()["detail"] == "KI-Anbieter nicht eingerichtet"


@pytest.mark.parametrize("path", ["rate", "merge"])
def test_linked_entries_are_not_compared_without_a_key(keyless: TestClient, path: str) -> None:
    body = {"entries": [{"world": "a", "entry": "b"}, {"world": "c", "entry": "d"}], "basis": 0}
    response = keyless.post(f"/api/canon-links/0a0a0a0a/{path}", json=body)
    assert response.status_code == 503
    assert response.json()["detail"] == "KI-Anbieter nicht eingerichtet"
