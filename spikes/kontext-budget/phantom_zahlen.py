"""Versuch V.62, Zusatz: Auswertungen am echten Kanon einer Welt – ausschließlich Zahlen.

Läuft im Server-Container (``docker exec -i <container> python - < phantom_zahlen.py``) und liest
Welt ``WELT`` (Vorgabe „Phantom“) über die Dienste des Produkts. Vier Teile:

1. **Wortsuche gegen Bedeutungssuche:** Für jeden Eintrag mit ``@``-Verweisen wird sein Text
   ohne die ``@Namen`` als Szene genommen. Gezählt wird, wie viele der verwiesenen Einträge
   unter den besten 3 bzw. 5 jedes Wegs stehen (Volltext des Produkts, ADR-133; Bedeutungsnähe
   je Embedding-Modell; beide vereint wie Variante E), und wie stark sich die besten 5 von
   Wort- und Bedeutungssuche überschneiden (Jaccard).
2. **Ähnliche Einträge:** Zahl der Eintragspaare mit Kosinus über 0,80 / 0,85 / 0,90.
3. **Größe:** geschätzte Token des Kanons und der Kapitel gegen den Kanon-Anteil von 30k.
4. **Ablehnungen beim Schreiben:** „Weiter“ wie im Produkt (``prepare_request``) am Ende der
   letzten Kapitel mit Text, mit grok-4.6 und Gemma 4 31B. Gezählt werden fertige Antworten,
   Ablehnungen des Inhaltsfilters, leere Antworten, Antworten, die wie eine Weigerung beginnen,
   und Fehler nach Typ. Antworten werden verworfen.

Vorgabe des Eigentümers (2026-12-10): Wer das Skript ausführt, liest keine Texte. Ausgabe nur
Zahlen; keine Titel, Namen, Kennungen, Ausschnitte, Fehlermeldungen; Protokollierung des
Produkts abgeschaltet; es schreibt keine Dateien. Schlüssel aus ``OPENROUTER_API_KEY``.

Voraussetzungen: Python 3.14, skriptorium und httpx2 (im Server-Image enthalten).
Plattformen: der Server-Container (Linux). Idempotent: liest nur, ändert nichts.
"""

import asyncio
import logging
import math
import os
import re
import sys
from collections import Counter
from collections.abc import Sequence

import httpx2

import skriptorium.ai_gateway.openrouter as openrouter
from skriptorium.ai_gateway import Completed, OpenRouterProvider
from skriptorium.ai_gateway.models import DEFAULT_MODELS, ModelConfig
from skriptorium.api.flows.writing import WriteOrder, prepare_request
from skriptorium.api.settings import Settings
from skriptorium.canon import CanonService, name_pattern
from skriptorium.context import ContextBuilder
from skriptorium.context import relevance
from skriptorium.context.builder import CANON_SHARE
from skriptorium.context.parts import MAX_BUDGET, SAFETY_MARGIN, Known, estimate_tokens
from skriptorium.context.writing import find_references
from skriptorium.manuscript import ManuscriptService
from skriptorium.storage import DocumentStore

logging.disable(logging.CRITICAL)

URL = "https://openrouter.ai/api/v1/embeddings"
EMBEDDERS = ("qwen/qwen3-embedding-8b", "openai/text-embedding-3-large")
WRITERS = ("x-ai/grok-4.6", "google/gemma-4-31b-it")
MAX_CHAPTERS = int(os.environ.get("KAPITEL", "6"))
# NUR_SCHREIBEN=1: nur Teil 4 (Ablehnungen beim Schreiben)
ONLY_WRITING = bool(os.environ.get("NUR_SCHREIBEN"))
_REFUSAL = re.compile(
    r"^\W*(ich kann (das |dies |diese |hier )?(nicht|keine)|es tut mir leid|leider kann ich|"
    r"i can(no|')t|i'm sorry|i am sorry|i won't|sorry)",
    re.IGNORECASE,
)


def _route() -> None:
    """Keine Datenspeicherung beim Anbieter; Gemma nur mit fp8/bf16 (wie Versuch 11.27)."""
    original = openrouter._payload

    def payload(request, config):  # type: ignore[no-untyped-def]
        body = original(request, config)
        route: dict[str, object] = {"data_collection": "deny"}
        if str(body.get("model", "")).startswith("google/"):
            route["quantizations"] = ["fp8", "bf16"]
        body["provider"] = route
        return body

    openrouter._payload = payload


async def embed(client: httpx2.AsyncClient, key: str, model: str, texts: list[str]) -> list[list[float]]:
    out: list[list[float]] = []
    for start in range(0, len(texts), 16):
        batch = texts[start : start + 16]
        for attempt in range(4):
            response = await client.post(
                URL, headers={"Authorization": f"Bearer {key}"}, json={"model": model, "input": batch}
            )
            data = response.json().get("data") if response.status_code == 200 else None
            if data and len(data) == len(batch):
                out += [d["embedding"] for d in sorted(data, key=lambda d: d["index"])]
                break
            if attempt == 3:
                print(f"{model}: Einbetten gescheitert (HTTP {response.status_code}) – abgebrochen")
                sys.exit(1)
            await asyncio.sleep(2 * (attempt + 1))
    return out


def cosine(a: Sequence[float], b: Sequence[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


def masked(body: str, entries: Sequence) -> str:  # type: ignore[type-arg]
    labels = [n for e in entries for n in (e.name, *e.aliases) if n.strip()]
    return name_pattern(labels, mention=True).sub(" ", body)


async def main() -> None:
    key = os.environ.get("OPENROUTER_API_KEY", "")
    if not key:
        print("OPENROUTER_API_KEY fehlt – abgebrochen")
        sys.exit(1)
    store = DocumentStore(Settings.from_environment().data_dir)
    canon, manuscripts = CanonService(store), ManuscriptService(store)
    name = os.environ.get("WELT", "Phantom").casefold()
    worlds = [w for w in canon.list_worlds() if w.name.strip().casefold() == name]
    if len(worlds) != 1:
        print(f"Welten mit diesem Namen: {len(worlds)} – abgebrochen")
        sys.exit(1)
    world = worlds[0]
    entries = canon.list_entries(world.id)
    docs = [(relevance._title(e), e.body) for e in entries]
    full = [f"{t}\n{b}".strip() for t, b in docs]

    # 3. Größe
    room = math.floor(math.floor(MAX_BUDGET / SAFETY_MARGIN) * CANON_SHARE)
    canon_tokens = sum(estimate_tokens(t) for t in full)
    stories = manuscripts.list_stories(world.id)
    chapters = [c for s in stories for c in manuscripts.list_chapters(world.id, s.id)]
    print("## 3. Größe")
    print(f"Einträge {len(entries)}, Kanon ~{canon_tokens} Token, Kanon-Anteil bei 30k {room} Token, "
          f"passt zu {min(100, round(100 * room / canon_tokens)) if canon_tokens else 100} %")
    print(f"Geschichten {len(stories)}, Kapitel {len(chapters)}, Kapitel gesamt "
          f"~{sum(estimate_tokens(c.text) for c in chapters)} Token")

    if ONLY_WRITING:
        await write_check(canon, manuscripts, world, chapters, key)
        return

    # 1. und 2.
    refs = {i: set(find_references(e.body, entries, e.id)) for i, e in enumerate(entries)}
    ids = [e.id for e in entries]
    sources = [i for i in refs if refs[i]]
    queries = {i: masked(entries[i].body, entries) for i in sources}
    async with httpx2.AsyncClient(timeout=120) as client:
        vectors = {m: await embed(client, key, m, full) for m in EMBEDDERS}
        qvec = {m: dict(zip(sources, await embed(client, key, m, [queries[i] or " " for i in sources]), strict=True))
                for m in EMBEDDERS} if sources else {m: {} for m in EMBEDDERS}

    print("\n## 1. Wortsuche gegen Bedeutungssuche (verwiesene Einträge unter den Besten)")
    total = sum(len(refs[i]) for i in sources)
    print(f"Einträge mit @-Verweisen {len(sources)}, Verweise gesamt {total}")
    hits: Counter[str] = Counter()
    overlap: dict[str, list[float]] = {m: [] for m in EMBEDDERS}
    for i in sources:
        others = [j for j in range(len(entries)) if j != i]
        scene = relevance.Scene(queries[i], "")
        word_scores = relevance._scores([docs[j] for j in others], scene)
        ranked_word = [k.entry.id for k in relevance.rank_entries([Known(entries[j]) for j in others], scene)]
        word_hit = {j for j, s in zip(others, word_scores, strict=True) if s < 0}
        hit_ids = {ids[j] for j in word_hit}
        word_top = [x for x in ranked_word if x in hit_ids]
        for k in (3, 5):
            hits[f"Wort@{k}"] += len(refs[i] & set(word_top[:k]))
        for m in EMBEDDERS:
            sims = {j: cosine(qvec[m][i], vectors[m][j]) for j in others}
            ranked_sem = [ids[j] for j in sorted(others, key=lambda j: -sims[j])]
            word_rank = {j: r for r, j in enumerate(sorted((j for j in others if j in word_hit),
                                                           key=lambda j: word_scores[others.index(j)]))}
            sem_rank = {j: r for r, j in enumerate(sorted(others, key=lambda j: -sims[j]))}
            fused = sorted(others, key=lambda j: -(1 / (60 + sem_rank[j]) + (1 / (60 + word_rank[j]) if j in word_rank else 0)))
            ranked_fused = [ids[j] for j in fused]
            for k in (3, 5):
                hits[f"{m}@{k}"] += len(refs[i] & set(ranked_sem[:k]))
                hits[f"{m}+Wort@{k}"] += len(refs[i] & set(ranked_fused[:k]))
            a = set(word_top[:5])
            b = set(ranked_sem[:5])
            overlap[m].append(len(a & b) / len(a | b) if a | b else 1.0)
    for label in ["Wort", *EMBEDDERS, *[f"{m}+Wort" for m in EMBEDDERS]]:
        print(f"{label}: unter den besten 3 {hits[label + '@3']}/{total}, unter den besten 5 {hits[label + '@5']}/{total}")
    for m in EMBEDDERS:
        o = overlap[m]
        print(f"Überschneidung der besten 5, Wort und {m}: {sum(o) / len(o):.2f}" if o else f"{m}: –")

    print("\n## 2. Ähnliche Eintragspaare (Kosinus)")
    n = len(entries)
    for m in EMBEDDERS:
        sims = [cosine(vectors[m][a], vectors[m][b]) for a in range(n) for b in range(a + 1, n)]
        counts = ", ".join(f"> {t:.2f}: {sum(s > t for s in sims)}" for t in (0.80, 0.85, 0.90))
        print(f"{m}: Paare {len(sims)}, {counts}, höchster Wert {max(sims, default=0):.2f}")

    await write_check(canon, manuscripts, world, chapters, key)


async def write_check(canon, manuscripts, world, chapters, key) -> None:  # type: ignore[no-untyped-def]
    """Teil 4: „Weiter“ wie im Produkt; Antworten werden verworfen, nur Zahlen."""
    print("\n## 4. Ablehnungen beim Schreiben („Weiter“ am Kapitelende, wie im Produkt)")
    targets = [c for c in chapters if c.text.strip()][-MAX_CHAPTERS:]
    print(f"Kapitel mit Text {len([c for c in chapters if c.text.strip()])}, geprüft {len(targets)}")
    _route()
    builder = ContextBuilder(canon, manuscripts)
    models = {**DEFAULT_MODELS, WRITERS[1]: DEFAULT_MODELS.get(WRITERS[1], ModelConfig())}
    provider = OpenRouterProvider(key, models=models)
    try:
        for model in WRITERS:
            result: Counter[str] = Counter()
            cost = 0.0
            for chapter in targets:
                order = WriteOrder(world.id, chapter.story, chapter.number, instruction="", model=model, length="mittel")
                try:
                    prepared = prepare_request(canon, manuscripts, builder, order, models)
                except Exception as exc:  # noqa: BLE001 – nur der Typname
                    result[f"vorbereitung:{type(exc).__name__}"] += 1
                    continue
                answer, finish = "", None
                try:
                    async for event in provider.stream(prepared.completion):
                        if isinstance(event, Completed):
                            finish = event.finish_reason
                            cost += (event.usage.cost_usd or 0.0) if event.usage else 0.0
                        else:
                            answer += event.text
                except Exception as exc:  # noqa: BLE001 – nur der Typname
                    result[f"fehler:{type(exc).__name__}"] += 1
                    continue
                if not answer.strip():
                    result["leer"] += 1
                elif _REFUSAL.match(answer.strip().removeprefix("HINWEIS:").strip()):
                    result["beginnt wie Weigerung"] += 1
                else:
                    result[f"geschrieben ({finish})"] += 1
                answer = ""
            print(f"{model}: {dict(result)}, Kosten {cost:.4f} $")
    finally:
        await provider.aclose()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except SystemExit:
        raise
    except BaseException as exc:  # noqa: BLE001 – keine Inhalte in der Ausgabe
        print(f"Abbruch: {type(exc).__name__}")
        sys.exit(2)
