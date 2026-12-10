"""Tests for the thinking level per model in the API (roadmap step 11.28, ADR-134)."""

from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from skriptorium.ai_gateway import ModelCatalog
from skriptorium.api.favorites import PATH, Favorites
from skriptorium.storage import DocumentStore, InvalidInput
from tests.api.conftest import FakeCatalogServer

URL = "/api/models/denken"


def _entry(body: Any, model: str) -> Any:
    return next(entry for entry in body["catalog"] if entry["id"] == model)


def _set(client: TestClient, model: str, level: str | None) -> Any:
    response = client.put(URL, json={"model": model, "level": level})
    assert response.status_code == 200, response.text
    return response.json()


def test_catalog_entries_name_levels_and_preset(logged_in: TestClient) -> None:
    body = logged_in.get("/api/models").json()

    grok = _entry(body, "x-ai/grok-4.6")
    assert grok["thinking_levels"] == ["low", "medium", "high"]
    assert (grok["thinking_level"], grok["thinking_preset"]) == ("low", "low")
    deepseek = _entry(body, "deepseek/deepseek-v3.2")
    assert deepseek["thinking_levels"] == ["off", "on"]
    assert (deepseek["thinking_level"], deepseek["thinking_preset"]) == ("off", "off")


def test_chosen_level_is_saved_listed_and_used(
    logged_in: TestClient, data_dir: Path, catalog: ModelCatalog
) -> None:
    body = _set(logged_in, "x-ai/grok-4.6", "high")
    _set(logged_in, "deepseek/deepseek-v3.2", "on")

    assert _entry(body, "x-ai/grok-4.6")["thinking_level"] == "high"
    assert DocumentStore(data_dir).read(PATH).header["denken"] == {
        "x-ai/grok-4.6": "high",
        "deepseek/deepseek-v3.2": "on",
    }
    # Every task reads the request setting from the catalog.
    assert dict(catalog["x-ai/grok-4.6"].reasoning) == {"effort": "high"}
    assert dict(catalog["deepseek/deepseek-v3.2"].reasoning) == {"enabled": True}


def test_preset_level_or_none_is_not_stored(logged_in: TestClient, data_dir: Path) -> None:
    _set(logged_in, "x-ai/grok-4.6", "high")
    _set(logged_in, "deepseek/deepseek-v3.2", "on")

    _set(logged_in, "x-ai/grok-4.6", "low")
    body = _set(logged_in, "deepseek/deepseek-v3.2", None)

    assert DocumentStore(data_dir).read(PATH).header["denken"] == {}
    assert _entry(body, "deepseek/deepseek-v3.2")["thinking_level"] == "off"


@pytest.mark.parametrize(
    ("model", "level"),
    [
        ("x-ai/grok-4.6", "off"),  # thinking is mandatory
        ("x-ai/grok-4.6", "xhigh"),  # not offered by this model
        ("deepseek/deepseek-v3.2", "high"),  # only a switch
        ("unknown/model", "on"),
    ],
)
def test_levels_the_model_does_not_offer_are_refused(
    logged_in: TestClient, model: str, level: str
) -> None:
    response = logged_in.put(URL, json={"model": model, "level": level})

    assert response.status_code == 422


def test_without_catalog_nothing_can_be_chosen(
    logged_in: TestClient, catalog_server: FakeCatalogServer
) -> None:
    catalog_server.down = True

    response = logged_in.put(URL, json={"model": "x-ai/grok-4.6", "level": "high"})

    assert response.status_code == 422


def test_favorites_tasks_and_thinking_keep_each_other(logged_in: TestClient) -> None:
    logged_in.put("/api/models/aufgaben", json={"tasks": {"weltenbau": "openai/gpt-5"}})
    logged_in.put("/api/models/favoriten", json={"favorites": ["openai/gpt-5"]})
    body = _set(logged_in, "openai/gpt-5", "high")

    assert body["favorites"] == ["openai/gpt-5"]
    assert body["tasks"]["weltenbau"] == "openai/gpt-5"
    assert _entry(body, "openai/gpt-5")["thinking_level"] == "high"


def test_broken_field_is_reported_and_read_as_preset(tmp_path: Path) -> None:
    store = DocumentStore(tmp_path)
    store.write(PATH, {"denken": ["x-ai/grok-4.6"]}, "")
    favorites = Favorites(store)

    with pytest.raises(InvalidInput):
        favorites.thinking()
    assert favorites.thinking_of("x-ai/grok-4.6") is None
