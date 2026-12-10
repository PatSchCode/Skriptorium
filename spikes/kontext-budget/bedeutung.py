"""Variante E (Versuch V.62): Auswahl des Produkts (ADR-133) plus Bedeutungsnähe (Embeddings).

Das Produkt ordnet Kanon-Einträge und Stellen früherer Kapitel per Volltext (FTS5, bm25) nach
der Szene (Anweisung und Kapitelende). Variante E verbindet diesen Rang mit dem Rang nach
Bedeutungsnähe: Kosinus zwischen dem Vektor des Dokuments und den Vektoren von Anweisung
(dreifach) und Kapitelende (einfach). Die Ränge gehen per Reciprocal Rank Fusion ein,
1/(60 + Rang); ein Dokument ohne Volltext-Treffer bekommt nur den Bedeutungsanteil. Vor jeder
Anfrage bettet ``einbetten`` fehlende Dokumente und die Szene ein (OpenRouter, Modell aus
``EMBEDDING``). Lehnt der Anbieter einen Text ab, wird er einzeln wiederholt und als Fehler
gezählt; er nimmt dann nur über den Volltext teil.

Nur im Spike: ersetzt ``relevance._scores``; der Produktcode bleibt unverändert. Genannte
Einträge (Stufe 0 in ``rank_entries``) bleiben vorn.
"""

import math
import os
from collections.abc import Sequence
from typing import Any

import httpx2

import skriptorium.context.relevance as relevance

MODEL = os.environ.get("EMBEDDING", "qwen/qwen3-embedding-8b")
RRF_K = 60
BATCH = 32
URL = "https://openrouter.ai/api/v1/embeddings"
VECTORS: dict[str, list[float]] = {}
QUERY: dict[str, list[float] | None] = {"instruction": None, "tail": None}
_WORDS = relevance._scores


def _key(doc: tuple[str, str]) -> str:
    return f"{doc[0]}\n{doc[1]}".strip()


def _cosine(a: Sequence[float], b: Sequence[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


def scores(docs: Sequence[tuple[str, str]], at: relevance.Scene) -> list[float]:
    """Wie ``relevance._scores`` (kleiner = passender), aber Volltext- und Bedeutungsrang vereint."""
    words = _WORDS(docs, at)
    q_instr, q_tail = QUERY["instruction"], QUERY["tail"]
    sims = []
    for doc in docs:
        v = VECTORS.get(_key(doc)) or []
        a = _cosine(v, q_instr) if v and q_instr else 0.0
        b = _cosine(v, q_tail) if v and q_tail else 0.0
        sims.append(relevance._INSTRUCTION_WEIGHT * a + b)
    hits = sorted((i for i, w in enumerate(words) if w < 0), key=lambda i: words[i])
    word_rank = {i: r for r, i in enumerate(hits)}
    near = sorted((i for i, s in enumerate(sims) if s), key=lambda i: -sims[i])
    sim_rank = {i: r for r, i in enumerate(near)}
    fused = []
    for i in range(len(docs)):
        value = 0.0
        if i in word_rank:
            value += 1 / (RRF_K + word_rank[i])
        if i in sim_rank:
            value += 1 / (RRF_K + sim_rank[i])
        fused.append(-value)
    return fused


def apply() -> None:
    """Variante E für alle folgenden Schreib-Anfragen setzen."""
    relevance._scores = scores  # type: ignore[assignment]


def documents(canon: Any, manuscripts: Any, world: str, story: str, chapter: int) -> list[str]:
    """Alles, was ``relevance`` bei dieser Anfrage bewerten kann, als Schlüssel."""
    docs = [(relevance._title(e), e.body) for e in canon.list_entries(world)]
    for c in manuscripts.list_chapters(world, story):
        if c.number < chapter:
            docs += [("", p) for p in relevance._passages(c.text)]
    return [_key(d) for d in docs]


async def einbetten(
    key: str, canon: Any, manuscripts: Any, world: str, story: str, chapter: int, instruction: str
) -> dict[str, Any]:
    """Fehlende Dokumente und die Szene einbetten; Token, Kosten und Ablehnungen zurückgeben."""
    current = manuscripts.get_chapter(world, story, chapter)
    tail = relevance.scene(instruction, current).tail
    missing = [k for k in dict.fromkeys(documents(canon, manuscripts, world, story, chapter))
               if k not in VECTORS]
    spent: dict[str, Any] = {"modell": MODEL, "token": 0, "kosten_usd": 0.0, "texte": 0,
                             "abgelehnt": []}
    async with httpx2.AsyncClient(timeout=120) as client:

        async def call(inputs: list[str]) -> list[list[float]] | None:
            for attempt in range(3):
                try:
                    response = await client.post(
                        URL,
                        headers={"Authorization": f"Bearer {key}"},
                        json={"model": MODEL, "input": inputs},
                    )
                except httpx2.HTTPError as exc:
                    print("Einbetten: Netzfehler", type(exc).__name__, attempt + 1, flush=True)
                    continue
                if response.status_code == 402:
                    raise SystemExit("Einbetten: Guthaben leer (402)")
                body = response.json() if response.status_code == 200 else {}
                data = body.get("data") or []
                if response.status_code == 200 and len(data) == len(inputs):
                    usage = body.get("usage") or {}
                    spent["token"] += usage.get("prompt_tokens") or usage.get("total_tokens") or 0
                    spent["kosten_usd"] += usage.get("cost") or 0.0
                    return [d["embedding"] for d in sorted(data, key=lambda d: d["index"])]
                print("Einbetten: HTTP", response.status_code, response.text[:300], flush=True)
            return None

        async def embed(inputs: list[str]) -> list[list[float] | None]:
            spent["texte"] += len(inputs)
            whole = await call(inputs)
            if whole is not None:
                return list(whole)
            out: list[list[float] | None] = []
            for text in inputs:  # Bündel abgelehnt: einzeln, damit jede Ablehnung zählt
                one = await call([text])
                if one is None:
                    spent["abgelehnt"].append(text[:80])
                out.append(one[0] if one else None)
            return out

        for start in range(0, len(missing), BATCH):
            batch = missing[start : start + BATCH]
            for k, v in zip(batch, await embed(batch), strict=True):
                if v:
                    VECTORS[k] = v
        queries = [instruction.strip() or "Weiter", tail or " "]
        q_instr, q_tail = await embed(queries)
    QUERY["instruction"] = q_instr if instruction.strip() else None
    QUERY["tail"] = q_tail if tail else None
    return spent
