"""Auswahl-Varianten für V.61: Auffüllung nach der Szene statt nach Kategorie.

- ``heute``: Produkt unverändert (Kategorie-Reihenfolge, ``CANON_SHARE`` 30 %).
- ``A``: Aufteilung des Budgets (Kanon 35 %, Fundstellen aus früheren Kapiteln 10 %, Rest
  letzte Seiten) und Rangfolge der Einträge und Fundstellen per Volltext (SQLite FTS5, bm25)
  nach Anweisung und letzter Seite. Ohne KI.
- ``B``: wie A, aber die Rangfolge der Einträge und die Suchwörter für Fundstellen liefert eine
  Vorauswahl durch das Schreibmodell (``vorauswahl``), vor jeder Anfrage aufgerufen von
  ``lauf.py``.

Nur im Spike: ersetzt Funktionen im Modul ``skriptorium.context.builder``; der Produktcode bleibt
unverändert. Genannte Einträge (``@``), geführte Figuren, Regeln und Zeitlinie gehen wie heute
vorrangig ein; die Varianten ändern nur, was danach aufgefüllt wird.
"""

import math
import re
import sqlite3
from collections.abc import Sequence
from typing import Any

import skriptorium.context.builder as builder
from skriptorium.ai_gateway import Completed, OpenRouterProvider
from skriptorium.ai_gateway.provider import CompletionRequest, Message, Usage
from skriptorium.canon import CanonEntry
from skriptorium.context import ContextBuilder
from skriptorium.context import parts
from skriptorium.context.parts import (
    SAFETY_MARGIN,
    Known,
    Part,
    category_rank,
    estimate_tokens,
    render_known,
)
from skriptorium.context.writing import Request, reference_candidates

SHARE_CANON = 0.35
SHARE_FINDINGS = 0.10
TAIL_WORDS = 250
PASSAGE_WORDS = 120

_STOP = set(
    "aber alle allem allen aller alles also auch auf aus bei beim bevor bin bis bist dann darf "
    "dass dein deine dem den denn der des dich die dies diese dieser doch dort durch eine einem "
    "einen einer eines etwas euch für gegen hat hatte hier hinter ihm ihn ihr ihre ihrem ihren "
    "immer jede jeder jetzt kann kein keine mich mir mit nach nicht noch nun nur oder ohne schon "
    "sehr sein seine seinem seinen sich sie sind soll über unter vom von vor war waren was weil "
    "wenn wer wie wieder wird wir zum zur zwei noch einmal sagt fragt geht kommt steht".split()
)

# Zustand der laufenden Anfrage: Suchtext, Budget und (Variante B) Rangfolge und Suchwörter.
STATE: dict[str, Any] = {"answer": "", "instruction": "", "tail": "", "budget": 30000, "rank": None, "words": []}
_ORIGINAL_BUILD = ContextBuilder.build
_ORIGINAL_PAGES = builder.last_pages


def _terms(text: str) -> list[str]:
    words = []
    for word in re.findall(r"[A-Za-zÄÖÜäöüß]{4,}", text):
        low = word.casefold()
        if low in _STOP:
            continue
        stem = low[:6] if len(low) > 7 else low
        if stem not in words:
            words.append(stem)
    return words


def _bm25(docs: Sequence[tuple[str, str]], query: str) -> list[float]:
    """Wert je Dokument (Titel, Text); kleiner = passender, 0 = kein Treffer.

    SQLite FTS5 mit bm25; ein Treffer im Titel (Name, Aliasse) zählt zehnfach.
    """
    terms = _terms(query)
    if not terms or not docs:
        return [0.0] * len(docs)
    con = sqlite3.connect(":memory:")
    con.execute(
        "CREATE VIRTUAL TABLE d USING fts5(titel, body, tokenize='unicode61 remove_diacritics 0')"
    )
    con.executemany(
        "INSERT INTO d(rowid, titel, body) VALUES (?, ?, ?)",
        [(i, t, b) for i, (t, b) in enumerate(docs, start=1)],
    )
    match = " OR ".join(f'"{t}"*' for t in terms)
    scores = [0.0] * len(docs)
    sql = "SELECT rowid, bm25(d, 10.0, 1.0) FROM d WHERE d MATCH ?"
    for rowid, score in con.execute(sql, (match,)):
        scores[rowid - 1] = score
    con.close()
    return scores


def _score(docs: Sequence[tuple[str, str]]) -> list[float]:
    """Anweisung (und bei B die Suchwörter) dreifach, Ende der letzten Seite einfach."""
    focus = " ".join([STATE["instruction"], *STATE["words"]])
    first = _bm25(docs, focus)
    second = _bm25(docs, STATE["tail"])
    return [3 * a + b for a, b in zip(first, second, strict=True)]


_ARTICLES = ("der ", "die ", "das ", "den ", "dem ")


def _labels(entry: CanonEntry) -> list[str]:
    labels = []
    for label in (entry.name, *entry.aliases):
        low = label.casefold().strip()
        for article in _ARTICLES:
            if low.startswith(article):
                low = low[len(article) :]
        if len(low) >= 4:
            labels.append(low)
    return labels


def _mentioned(entry: CanonEntry, text: str) -> bool:
    """Name oder Alias steht als Wort (auch gebeugt: Endung bis zwei Buchstaben) im Text."""
    low = text.casefold()
    return any(re.search(rf"\b{re.escape(label)}\w{{0,2}}\b", low) for label in _labels(entry))


def _tier(entry: CanonEntry) -> int:
    """0: in der Anweisung beim Namen genannt, 1: sonst (dann zählt der Volltext-Wert)."""
    return 0 if _mentioned(entry, STATE["instruction"]) else 1


def _entry_doc(entry: CanonEntry) -> tuple[str, str]:
    return (" ".join([entry.name, *entry.aliases]), entry.body)


def _filler(request: Request, remaining: int) -> list[Part]:
    """Wie ``builder._filler_parts``, aber übrige Einträge nach Szene statt nach Kategorie."""
    filler: list[Part] = []
    candidates = reference_candidates(request)
    rest = [Known(entry) for entry in request.entries] + list(request.guests)
    scores = _score([_entry_doc(k.entry) for k in rest])
    order: dict[str, int] = {}
    if STATE["rank"] is not None:
        order = {entry_id: i for i, entry_id in enumerate(STATE["rank"])}
    keyed = sorted(
        zip(rest, scores, strict=True),
        key=lambda ks: (
            order.get(ks[0].entry.id, len(order)),
            _tier(ks[0].entry),
            ks[1],
            category_rank(ks[0].entry),
        ),
    )
    candidates += [k for k, _ in keyed]
    for known in candidates:
        if known.key in request.included:
            continue
        part = Part("auffuellung", known.entry.name, render_known(known))
        if part.block.tokens <= remaining:
            filler.append(part)
            remaining -= part.block.tokens
            request.included.add(known.key)
    return filler


def _passages(text: str) -> list[str]:
    """Absätze, zu Stellen von mindestens ``PASSAGE_WORDS`` Wörtern zusammengefasst."""
    passages: list[str] = []
    current: list[str] = []
    for paragraph in (p.strip() for p in text.split("\n\n")):
        if not paragraph:
            continue
        current.append(paragraph)
        if sum(len(p.split()) for p in current) >= PASSAGE_WORDS:
            passages.append("\n\n".join(current))
            current = []
    if current:
        passages.append("\n\n".join(current))
    return passages


def _pages(chapters: Sequence[Any], current: Any, remaining: int) -> tuple[list[Part], int]:
    """Letzte Seiten wie heute, davor Fundstellen aus früheren Kapiteln im eigenen Anteil."""
    reserve = min(math.floor(STATE["budget"] / SAFETY_MARGIN * SHARE_FINDINGS), remaining // 2)
    taken, rest = _ORIGINAL_PAGES(chapters, current, remaining - reserve)
    covered = "\n\n".join(part.text for part in taken)
    paragraphs = [
        (c.number, passage)
        for c in chapters
        if c.number < current.number
        for passage in _passages(c.text)
        if passage not in covered
    ]
    scores = _score([("", p) for _, p in paragraphs])
    ranked = sorted(
        (i for i, s in enumerate(scores) if s < 0), key=lambda i: scores[i]
    )
    heading = "# Frühere Stellen der Geschichte (wörtlich, Auszüge)"
    room = reserve - estimate_tokens(heading) - 2
    chosen: list[int] = []
    for i in ranked:
        cost = estimate_tokens(paragraphs[i][1]) + 4
        if cost <= room:
            chosen.append(i)
            room -= cost
    if not chosen:
        return taken, rest + reserve
    chosen.sort(key=lambda i: (paragraphs[i][0], i))
    text = "\n\n".join(f"[Kapitel {paragraphs[i][0]}] {paragraphs[i][1]}" for i in chosen)
    part = Part("fundstellen", "Fundstellen", f"{heading}\n\n{text}")
    return [part, *taken], rest + reserve - part.block.tokens


def apply(variant: str) -> None:
    """Variante ``heute``, ``A`` oder ``B`` für alle folgenden Schreib-Anfragen setzen."""
    if variant == "heute":
        return
    if variant not in ("A", "B"):
        raise SystemExit(f"AUSWAHL muss heute, A oder B sein, nicht {variant!r}")
    builder.CANON_SHARE = SHARE_CANON  # type: ignore[misc]
    builder._filler_parts = _filler  # type: ignore[assignment]
    builder.last_pages = _pages  # type: ignore[assignment]
    current_build = ContextBuilder.build

    def build(self: ContextBuilder, world: str, story: str, chapter: int, instruction: str,
              *args: Any, **kwargs: Any) -> Any:
        text = self._manuscripts.get_chapter(world, story, chapter).text
        STATE["instruction"] = instruction
        STATE["tail"] = " ".join(text.split()[-TAIL_WORDS:])
        STATE["budget"] = kwargs.get("budget", parts.MAX_BUDGET)
        return current_build(self, world, story, chapter, instruction, *args, **kwargs)

    ContextBuilder.build = build  # type: ignore[method-assign]


async def vorauswahl(
    provider: OpenRouterProvider, canon: Any, manuscripts: Any, world: str, story: str,
    chapter: int, instruction: str, model: str,
) -> Usage | None:
    """Variante B: das Schreibmodell wählt Einträge und Suchwörter für die nächste Anfrage."""
    entries = canon.list_entries(world)
    lines = []
    for e in entries:
        first = " ".join(e.body.replace("*", "").split()[:25])
        aliases = f" ({', '.join(e.aliases)})" if e.aliases else ""
        lines.append(f"- {e.name}{aliases} [{e.category}]: {first}")
    chapters = manuscripts.list_chapters(world, story)
    summaries = "\n".join(
        f"Kapitel {c.number}: {c.summary}" for c in chapters if c.number < chapter and c.summary
    )
    text = manuscripts.get_chapter(world, story, chapter).text
    tail = " ".join(text.split()[-400:])
    user = (
        f"Verzeichnis der Kanon-Einträge:\n" + "\n".join(lines)
        + f"\n\nKurzfassungen früherer Kapitel:\n{summaries or '(keine)'}"
        + f"\n\nEnde des laufenden Kapitels:\n…{tail}\n\nNächste Anweisung des Autors:\n"
        + (instruction or "Weiter")
        + "\n\nWelche Kanon-Einträge braucht die KI, um diese Szene ohne Widerspruch zur Welt zu "
        "schreiben? Denke auch an Einträge, die nicht beim Namen genannt sind (Bräuche, Orte, "
        "Gegenstände, Personen, die umschrieben werden). Antworte nur so:\n"
        "EINTRAG: <Name> (eine Zeile je Eintrag, wichtigste zuerst, höchstens 25)\n"
        "SUCHWORTE: <5 bis 10 Wörter, mit denen sich passende Stellen in früheren Kapiteln "
        "finden lassen>"
    )
    request = CompletionRequest(
        model=model,
        messages=[
            Message(role="system", content="Du hilfst, den Kontext für eine Schreib-KI auszuwählen."),
            Message(role="user", content=user),
        ],
        max_tokens=3000,
        temperature=0.2,
    )
    answer, usage = "", None
    async for event in provider.stream(request):
        if isinstance(event, Completed):
            usage = event.usage
        else:
            answer += event.text
    rank, words = parse_choice(answer, entries)
    STATE["rank"] = rank
    STATE["words"] = words
    STATE["answer"] = answer
    return usage


def parse_choice(answer: str, entries: Sequence[CanonEntry]) -> tuple[list[str], list[str]]:
    """Einträge (Kennungen, in Antwort-Reihenfolge) und Suchwörter aus der Vorauswahl.

    Der Name darf so stehen, wie das Verzeichnis ihn zeigt: mit Aliassen in Klammern, Kategorie
    in eckigen Klammern oder Beschreibung nach dem Doppelpunkt.
    """
    names: dict[str, str] = {}
    for e in entries:
        for n in (e.name, *e.aliases):
            names[n.strip().casefold()] = e.id
    rank: list[str] = []
    words: list[str] = []
    for raw in answer.splitlines():
        line = raw.strip().lstrip("-*0123456789. ").replace("**", "")
        head, _, rest = line.partition(":")
        if head.strip().upper() == "EINTRAG":
            name = re.split(r"\s[(\[]|:|\s[–-]\s", rest.strip(), maxsplit=1)[0]
            entry_id = names.get(name.strip().strip("„“\"'").casefold())
            if entry_id and entry_id not in rank:
                rank.append(entry_id)
        elif head.strip().upper() == "SUCHWORTE":
            words = rest.replace(",", " ").split()
    return rank, words
