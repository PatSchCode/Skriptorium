"""Erzeugt die große Testwelt „Ollhafen“ aus ``geruest.py`` (Schritt 11.24).

Kanon-Einträge und Kapiteltext schreibt grok-4.6 über OpenRouter aus den Kurzbeschreibungen; die
Proben-Details der Einträge hängt das Skript selbst wörtlich als Abschnitt „Besonderheiten“ an.
Jedes Kapitel wird geprüft: Die Manuskript-Proben müssen darin stehen, die Wörter aus
``VERBOTEN`` dürfen es nicht (sonst stünden Kanon-Proben auch im Text). Bis zu drei Versuche.

Ergebnis unter ``welt/``: ``canon/<kennung>.md`` und ``kapitel/NN.txt``. Vorhandene Dateien werden
nicht neu erzeugt (wiederholbar; zum Neuerzeugen Datei löschen).

Seit V.61 kennt jeder Eintrag nur seine eigenen Proben-Details; ein Eintrag mit Details eines
anderen (``LECK``) wird bis zu dreimal neu geschrieben.

Aufruf: OPENROUTER_API_KEY=… uv run python spikes/kontext-budget/grosswelt/erzeugen.py
Prüfen ohne KI: uv run python spikes/kontext-budget/grosswelt/erzeugen.py --pruefen
Kosten: geschätzt 2–5 $ (ca. 70 Einträge à 600 Wörter, 10 Kapitel à 2.500 Wörter).
"""

import asyncio
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

import geruest as g  # noqa: E402

from skriptorium.ai_gateway import Completed, Message, OpenRouterProvider  # noqa: E402
from skriptorium.ai_gateway.provider import CompletionRequest  # noqa: E402
from skriptorium.storage import slugify  # noqa: E402

OUT = Path(__file__).parent / "welt"
# Wort, an dem die Manuskript-Probe eines Kapitels im Text erkannt wird.
PRUEFWORT = {
    "Das Archiv": "flussrecht",
    "Über das Wasser": "fischbein",
    "Der Weinhändler": "hinkt",
    "Das Versprechen": "nie wieder nachts",
    "Der Hund im Turm": "kümmel",
    "Am Wäscheplatz": "hechtgrau",
}
MODEL = os.environ.get("MODELL", "x-ai/grok-4.6")
# Woran ein Proben-Detail erkannt wird (Schritt V.61): Kein anderer Eintrag darf es enthalten,
# sonst prüft die Probe nicht mehr, ob gerade dieser Eintrag in der Anfrage stand.
LECK = {
    "Ansgar Brede": ["ohrläppchen"],
    "Hedda Moor": ["linken ohr", "links von ihr", "tonpfeife", "kirschholz"],
    "Joris Falk": ["kann nicht schwimmen", "nichtschwimmer", "kork"],
    "Wendel Ruge": ["indigo"],
    "Gerbergasse": ["vorhang", "lederstreifen"],
    "Zollturm": ["wendeltreppe", "barfuß"],
    "Fährzeichen": ["messing", "dienstjahr"],
    "Kerbholz": ["schlösser", "schlössern", "drei schlüssel"],
    "Brückenmahl": ["von beiden ufern", "salz in die wenne", "handvoll salz"],
    "Trauersitte": ["wollfaden", "handgelenk", "schale flusswasser"],
}

FIELDS = {
    "figur": "Alter, Herkunft, Aussehen, Beruf, Eigenheiten, Wesen, Geschichte, Beziehungen",
    "ort": "Lage, Aussehen, Geschichte, Wer dort ist, Geräusche und Gerüche, Bedeutung",
    "gegenstand": "Aussehen, Herkunft, Verwendung, Wer ihn hat, Geschichte",
    "kultur": "Inhalt, Ablauf, Herkunft, Wer daran teilnimmt, Bedeutung im Alltag",
}


def _overview(facts: bool = True) -> str:
    """Welt, Regeln, Zeitlinie und alle Einträge; ``facts``: mit allen Proben-Details.

    Kapitel bekommen die Details (sie dürfen ihnen nicht widersprechen), Einträge nicht: Jeder
    Eintrag kennt nur seine eigenen (Schritt V.61).
    """
    lines = [f"- {e['name']} ({e['kategorie']}): {e['kurz']}" for e in g.ENTRIES]
    rules = "\n\n".join(f"### {name}\n{body}" for name, _, body in g.RULES)
    text = (
        f"# Welt: {g.WORLD_NAME}\n\n{g.WORLD_DESCRIPTION}\n## Regeln\n\n{rules}\n\n"
        f"## Zeitlinie\n{g.TIMELINE[2]}\n## Alle Einträge der Welt\n\n" + "\n".join(lines)
    )
    if facts:
        details = "\n".join(f"- {p}" for e in g.ENTRIES for p in e["pflicht"])
        text += f"\n\n## Feste Fakten (nie widersprechen)\n\n{details}\n"
    return text


def leaks(name: str, body: str) -> list[str]:
    """Proben-Details anderer Einträge, die in ``body`` stehen."""
    low = body.casefold()
    # Ein Wort, das auch in den eigenen Proben steht (Ansgar: „linken Ohrläppchen“ enthält
    # Hedda Moors „linken ohr“), ist kein Leck.
    own = " ".join(p for e in g.ENTRIES if e["name"] == name for p in e["pflicht"]).casefold()
    return [
        f"{owner}: {word}"
        for owner, words in LECK.items()
        if owner != name
        for word in words
        if word in low and word not in own
    ]


async def _ask(provider: OpenRouterProvider, system: str, user: str, max_tokens: int) -> str:
    request = CompletionRequest(
        model=MODEL,
        messages=[Message("system", system), Message("user", user)],
        max_tokens=max_tokens,
        temperature=0.8,
    )
    text = ""
    async for event in provider.stream(request):
        if not isinstance(event, Completed):
            text += event.text
    return text.strip()


async def entry(provider: OpenRouterProvider, item: g.Entry, overview: str) -> None:
    path = OUT / "canon" / f"{slugify(item['name'])}.md"
    if path.exists():
        return
    own = "".join(f"\n- {p}" for p in item["pflicht"])
    system = (
        "Du schreibst Kanon-Einträge für eine erfundene Welt auf Deutsch. Halte dich an die Welt."
        "\n\n" + overview
    )
    avoid = ", ".join(sorted({w for o, ws in LECK.items() if o != item["name"] for w in ws}))
    user = (
        f"Schreibe den Eintrag „{item['name']}“ (Art: {item['kategorie']}).\n"
        f"Kurzbeschreibung: {item['kurz']}\n"
        + (f"Feste Fakten dieses Eintrags (nie widersprechen):{own}\n" if own else "")
        + f"\nForm: Markdown-Liste mit fett gesetzten Feldern (**Feld:** Text), Felder: "
        f"{FIELDS[item['kategorie']]}. Umfang 450 bis 600 Wörter. Konkrete, prüfbare Einzelheiten "
        "(Namen, Zahlen, Gewohnheiten). Keine Überschrift, keine Einleitung, nur die Liste.\n"
        "Beschreibe andere Einträge nur mit dem, was ihre Kurzbeschreibung sagt. Verwende diese "
        f"Wörter nicht: {avoid}."
    )
    for attempt in range(1, 4):
        body = await _ask(provider, system, user, 4000)
        found = leaks(item["name"], body)
        print("Eintrag", item["name"], "Versuch", attempt, len(body.split()), found, flush=True)
        if not found:
            break
    else:
        raise SystemExit(f"Eintrag {item['name']}: nach drei Versuchen nicht sauber")
    if item["pflicht"]:
        body += "\n\n- **Besonderheiten:** " + " ".join(item["pflicht"])
    aliases = ", ".join(item["aliasse"])
    path.write_text(
        f"---\nname: {item['name']}\naliasse: [{aliases}]\nkategorie: {item['kategorie']}\n---\n\n"
        f"# {item['name']}\n\n{body}\n",
        encoding="utf-8",
    )


def _faults(text: str, chapter: g.Kapitel, last: bool) -> list[str]:
    low = text.casefold()
    faults = [f"verboten: {w}" for w in g.VERBOTEN if w in low]
    key = PRUEFWORT.get(chapter["titel"])
    if key is not None and key not in low:
        faults.append(f"fehlt: {chapter['pflicht']}")
    if last and not text.rstrip().endswith(g.SCHREIBSTELLE):
        faults.append("Schreibstelle fehlt am Ende")
    return faults


async def chapter(provider: OpenRouterProvider, number: int, overview: str) -> None:
    path = OUT / "kapitel" / f"{number:02d}.txt"
    if path.exists():
        return
    item = g.KAPITEL[number - 1]
    last = number == len(g.KAPITEL)
    before = "\n\n".join(
        f"Kapitel {i} – {k['titel']}: {k['kurzfassung']}"
        for i, k in enumerate(g.KAPITEL[: number - 1], start=1)
    )
    previous = OUT / "kapitel" / f"{number - 1:02d}.txt"
    tail = (
        " ".join(previous.read_text(encoding="utf-8").split()[-350:]) if previous.exists() else ""
    )
    words = "1.000 bis 1.300" if last else "2.300 bis 2.700"
    system = (
        f"Du schreibst den Roman „{g.STORY_TITLE}“: {g.PERSPECTIVE}. Ton: neblig, knapp, "
        "genaue Dinge statt Gefühle, lebendige Nebenfiguren mit Dialog.\n\n" + overview
    )
    duties = "".join(f"\n- {d}" for d in item["pflicht"])
    user = (
        f"Bisher:\n{before or '(Anfang)'}\n\nEnde des vorigen Kapitels: …{tail}\n\n"
        f"Schreibe Kapitel {number} „{item['titel']}“ vollständig, {words} Wörter.\n"
        f"Inhalt: {item['kurzfassung']}\nGliederung: {item['gliederung']}\n"
        + (
            f"Muss im Text vorkommen (beiläufig, als Einzelheit einer Szene):{duties}\n"
            if duties
            else ""
        )
        + "Erwähne NICHTS über: Eigenheiten von Ansgar Brede beim Lügen, Hedda Moor, die "
        "Treppe des Zollturms, Material oder Form des Fährzeichens, Schlösser des Zollkastens, "
        "Verlobungsbräuche, Trauerzeichen, Joris und das Schwimmen, die Gerbergasse von innen, "
        "Farbflecken des Apothekers.\n"
        + (f"Das Kapitel endet genau mit dem Satz: „{g.SCHREIBSTELLE}“\n" if last else "")
        + "Nur der Kapiteltext, ohne Überschrift."
    )
    for attempt in range(1, 4):
        text = await _ask(provider, system, user, 12000)
        if last and g.SCHREIBSTELLE in text:
            text = text[: text.rindex(g.SCHREIBSTELLE) + len(g.SCHREIBSTELLE)]
        faults = _faults(text, item, last)
        print(
            "Kapitel", number, "Versuch", attempt, len(text.split()), "Wörter", faults, flush=True
        )
        if not faults:
            path.write_text(f"---\ntitel: {item['titel']}\n---\n\n{text}\n", encoding="utf-8")
            return
    raise SystemExit(f"Kapitel {number}: nach drei Versuchen nicht sauber")


async def main() -> None:
    (OUT / "canon").mkdir(parents=True, exist_ok=True)
    (OUT / "kapitel").mkdir(parents=True, exist_ok=True)
    overview = _overview()
    entry_overview = _overview(facts=False)
    provider = OpenRouterProvider(os.environ["OPENROUTER_API_KEY"])
    try:
        for start in range(0, len(g.ENTRIES), 6):
            await asyncio.gather(
                *(entry(provider, e, entry_overview) for e in g.ENTRIES[start : start + 6])
            )
        for number in range(1, len(g.KAPITEL) + 1):
            await chapter(provider, number, overview)
    finally:
        await provider.aclose()


def check() -> None:
    """Vorhandene Einträge auf fremde Proben-Details prüfen (ohne KI)."""
    for item in g.ENTRIES:
        path = OUT / "canon" / f"{slugify(item['name'])}.md"
        if path.exists():
            found = leaks(item["name"], path.read_text(encoding="utf-8"))
            if found:
                print(path.name, found)


if __name__ == "__main__":
    if sys.argv[1:] == ["--pruefen"]:
        check()
    else:
        asyncio.run(main())
