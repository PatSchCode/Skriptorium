"""Testgeschichten für Schritt 11.24: Salzmark und Glimmergrund (Regel-002) plus Ollhafen.

Ollhafen wird aus ``grosswelt/geruest.py`` und den erzeugten Dateien unter ``grosswelt/welt/``
geladen: Kapitel 1–9 vollständig mit geprüften Kurzfassungen, Kapitel 10 bis zur Schreibstelle.
"""

import os
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT.parent / "regel-002"))
sys.path.insert(0, str(ROOT / "grosswelt"))

import geruest as g  # noqa: E402
from geschichten import GESCHICHTEN, Geschichte  # noqa: E402  (Regel-002)

from skriptorium.canon import CanonService  # noqa: E402
from skriptorium.context import ContextBuilder  # noqa: E402
from skriptorium.manuscript import ManuscriptService  # noqa: E402
from skriptorium.storage import DocumentStore  # noqa: E402

# OLLHAFEN_WELT: anderer Ort der erzeugten Dateien (z. B. Attrappe für Tests ohne KI).
WELT = Path(os.environ.get("OLLHAFEN_WELT", ROOT / "grosswelt" / "welt"))


def _split(path: Path) -> tuple[dict[str, object], str]:
    _, header, body = path.read_text(encoding="utf-8").split("---", 2)
    loaded = yaml.safe_load(header)
    assert isinstance(loaded, dict)
    return loaded, body.strip()


def ollhafen(data: Path) -> Geschichte:
    """Ollhafen, Kapitel 10 an der Schreibstelle."""
    store = DocumentStore(data)
    canon, manuscripts = CanonService(store), ManuscriptService(store)
    world = canon.create_world(g.WORLD_NAME, g.WORLD_DESCRIPTION).id
    for name, aliases, body in [*g.RULES]:
        canon.create_entry(world, "regel", name, aliases=aliases, body=body)
    name, aliases, body = g.TIMELINE
    canon.create_entry(world, "zeitlinie", name, aliases=aliases, body=body)
    files = sorted((WELT / "canon").glob("*.md"))
    if len(files) != len(g.ENTRIES):
        raise SystemExit(f"{len(files)} von {len(g.ENTRIES)} Einträgen – erst erzeugen.py laufen")
    for path in files:
        header, text = _split(path)
        raw = header.get("aliasse") or []
        assert isinstance(raw, list)
        canon.create_entry(
            world,
            str(header["kategorie"]),  # type: ignore[arg-type]
            str(header["name"]),
            aliases=[str(a) for a in raw],
            body=text.split("\n", 1)[1].strip() if text.startswith("# ") else text,
        )
    story = manuscripts.create_story(
        world, g.STORY_TITLE, "roman", perspective=g.PERSPECTIVE, controlled_characters=[g.LED]
    ).id
    manuscripts.set_story_summary(world, story, g.GESAMT)
    for number, item in enumerate(g.KAPITEL, start=1):
        header, text = _split(WELT / "kapitel" / f"{number:02d}.txt")
        manuscripts.save_chapter(world, story, number, title=item["titel"], text=text)
        if number < len(g.KAPITEL):
            manuscripts.set_chapter_summary(world, story, number, item["kurzfassung"], "geprüft")
    return Geschichte(
        name="ollhafen",
        canon=canon,
        manuscripts=manuscripts,
        builder=ContextBuilder(canon, manuscripts),
        world=world,
        story=story,
        chapter=len(g.KAPITEL),
        instructions=list(g.INSTRUCTIONS),
        motive={
            "Nebel": ["Nebel", "Dunst", "feucht"],
            "Glocke": ["Glocke", "läutet", "Schlag"],
            "Wasser": ["Wenne", "Wasser", "Fluss"],
            "Licht": ["Laterne", "Tran", "Kerze"],
        },
    )


ALLE = {**GESCHICHTEN, "ollhafen": ollhafen}
