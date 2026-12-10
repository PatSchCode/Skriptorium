"""Probeschreiben für Schritt 11.24 nach Regel-002: Budget 30k, 40k oder 50k.

Wie ``spikes/regel-002/lauf.py`` (sieben Anweisungen je Kette, Vorschläge übernommen, frisches
Datenverzeichnis je Kette), zusätzlich mit gewähltem Budget, Ollhafen als dritter Geschichte und
Cache-Token in den Metadaten. Ergebnisse unter ``ergebnisse/budget-<BUDGET>/<geschichte>/lauf-<n>/``.

Aufruf:
    BUDGET=30000 [AUSWAHL=heute|A|B] [LAEUFE=3] [GESCHICHTEN=salzmark,glimmergrund,ollhafen] [MODELL=x-ai/grok-4.6]
    uv run python spikes/kontext-budget/lauf.py
Schlüssel aus OPENROUTER_API_KEY. Bereits vorhandene Ketten (kapitel.txt) werden übersprungen.

Schritt 11.27 (Modellvergleich auf dem Produktstand, ohne ``AUSWAHL``): ``ORDNER`` legt den
Ergebnisordner fest (z. B. ``modell-gemma-4-31b``), ``QUANT`` beschränkt die ausführenden
Anbieter auf diese Genauigkeiten (z. B. ``fp8,bf16``) und schließt Anbieter aus, die Eingaben
speichern; ``DENKEN=1`` schaltet das Vorab-Denken ein. Der ausführende Anbieter steht in den Metadaten (``ausfuehrend``).

Versuch V.62 (Bedeutungssuche): ``AUSWAHL=E`` mit ``EMBEDDING=<Modell>`` (Vorgabe
``qwen/qwen3-embedding-8b``) nimmt den Produktstand plus Embeddings (``bedeutung.py``);
Ergebnisse unter ``ergebnisse/bedeutung-<modell>/``, Einbett-Token, -Kosten und abgelehnte Texte
in den Metadaten (``einbetten``). Vergleich: ``ergebnisse/modell-grok-4.6`` (Produktstand ohne E).
"""

import asyncio
import json
import os
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT))

import auswahl  # noqa: E402
import bedeutung  # noqa: E402
import budget  # noqa: E402
from testgeschichten import ALLE, Geschichte  # noqa: E402

import skriptorium.ai_gateway.openrouter as openrouter  # noqa: E402
from skriptorium.ai_gateway import Completed, GatewayError, OpenRouterProvider  # noqa: E402
from skriptorium.ai_gateway.models import DEFAULT_MODELS, ModelConfig  # noqa: E402
from skriptorium.api.flows.writing import WriteOrder, prepare_request  # noqa: E402


UPSTREAM: dict[str, str | None] = {"last": None}
THINK: dict[str, object] | None = {"enabled": True} if os.environ.get("DENKEN") else None
_PAYLOAD = openrouter._payload
_LOG = openrouter._log_request


def route(quantizations: list[str]) -> None:
    """Nur Anbieter mit diesen Genauigkeiten, ohne Datenspeicherung (nur im Spike)."""

    def payload(request: Any, config: Any) -> dict[str, object]:
        body = _PAYLOAD(request, config)
        body["provider"] = {"quantizations": quantizations, "data_collection": "deny"}
        return body

    openrouter._payload = payload


def _log(model: str, outcome: Any, start: float) -> None:
    UPSTREAM["last"] = outcome.upstream
    _LOG(model, outcome, start)


openrouter._log_request = _log


def accepted(answer: str) -> str:
    """Der Text, wie „Übernehmen“ ihn anhängt: ohne die Hinweiszeile der KI (Schritt 4.14)."""
    lines = answer.strip().splitlines()
    if lines and lines[0].startswith("HINWEIS:"):
        lines = lines[1:]
    return "\n".join(lines).strip()


async def chain(
    g: Geschichte,
    provider: OpenRouterProvider,
    model: str,
    size: int,
    out: Path,
    variant: str = "heute",
) -> float:
    out.mkdir(parents=True, exist_ok=True)
    start = g.manuscripts.get_chapter(g.world, g.story, g.chapter).text
    (out / "start.txt").write_text(start + "\n", encoding="utf-8")
    cost = 0.0
    for step, instruction in enumerate(g.instructions, start=1):
        order = WriteOrder(
            g.world, g.story, g.chapter, instruction=instruction, model=model, length="mittel"
        )
        pre = None
        emb = None
        if variant == "E":
            emb = await bedeutung.einbetten(
                os.environ["OPENROUTER_API_KEY"], g.canon, g.manuscripts, g.world, g.story,
                g.chapter, instruction,
            )
        if variant == "B":
            pre = await auswahl.vorauswahl(provider, g.canon, g.manuscripts, g.world, g.story,
                                           g.chapter, instruction, model)
        # Modelle außerhalb der festen Reihenfolge wie im Produkt über den Katalog: Reasoning aus,
        # solange es nicht Pflicht ist (Gemma 4: nicht Pflicht).
        models = {**DEFAULT_MODELS, model: DEFAULT_MODELS.get(model, ModelConfig())}
        if THINK:  # 11.27 Folgelauf: Vorab-Denken einschalten (DENKEN=1)
            models[model] = ModelConfig(reasoning=THINK)
        prepared = prepare_request(g.canon, g.manuscripts, g.builder, order, models)
        started = time.monotonic()
        first: float | None = None
        answer, usage, finish = "", None, None
        for attempt in range(3):
            answer, usage, finish, first = "", None, None, None
            try:
                async for event in provider.stream(prepared.completion):
                    if isinstance(event, Completed):
                        usage, finish = event.usage, event.finish_reason
                    else:
                        if first is None:
                            first = time.monotonic() - started
                        answer += event.text
                break
            except GatewayError as error:
                print(g.name, step, "Versuch", attempt + 1, "Fehler:", error, flush=True)
        (out / f"{step:02d}.txt").write_text(answer, encoding="utf-8")
        chapter = g.manuscripts.get_chapter(g.world, g.story, g.chapter)
        text = f"{chapter.text.rstrip()}\n\n{accepted(answer)}"
        g.manuscripts.save_chapter(g.world, g.story, g.chapter, title=chapter.title, text=text)
        meta = {
            "geschichte": g.name,
            "budget": size,
            "schritt": step,
            "anweisung": instruction or "(leer: Weiter)",
            "modell": model,
            "ausfuehrend": UPSTREAM["last"],
            "kontext_geschaetzt": prepared.estimated_tokens,
            "woerter": len(answer.split()),
            "sekunden": round(time.monotonic() - started, 1),
            "erstes_textstueck_s": round(first, 1) if first is not None else None,
            "token_ein": usage.input_tokens if usage else None,
            "token_aus": usage.output_tokens if usage else None,
            "denken": bool(THINK),
            "cache_gelesen": usage.cache_read_tokens if usage else None,
            "kosten_usd": usage.cost_usd if usage else None,
            "finish_reason": finish,
            "auswahl": variant,
            "kanon_im_kontext": [
                b.label for b in prepared.sent.blocks if b.kind not in ("seiten", "fundstellen")
            ]
            if prepared.sent
            else None,
            "fundstellen_token": sum(
                b.tokens for b in prepared.sent.blocks if b.kind == "fundstellen"
            )
            if prepared.sent
            else None,
            "vorauswahl_kosten_usd": pre.cost_usd if pre else None,
            "einbetten": emb,
            "vorauswahl": list(auswahl.STATE["rank"] or []) if variant == "B" else None,
            "vorauswahl_antwort": auswahl.STATE["answer"] if variant == "B" else None,
        }
        cost += (usage.cost_usd or 0.0) if usage else 0.0
        cost += (pre.cost_usd or 0.0) if pre else 0.0
        cost += emb["kosten_usd"] if emb else 0.0
        (out / f"{step:02d}.json").write_text(
            json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(g.name, size, out.name, step, meta["woerter"], meta["kosten_usd"], flush=True)
    final = g.manuscripts.get_chapter(g.world, g.story, g.chapter).text
    (out / "kapitel.txt").write_text(final + "\n", encoding="utf-8")
    return cost


async def main() -> None:
    size = int(os.environ.get("BUDGET", "30000"))
    budget.apply(size)
    variant = os.environ.get("AUSWAHL")
    if variant == "E":
        bedeutung.apply()
    elif variant:
        auswahl.apply(variant)
    model = os.environ.get("MODELL", "x-ai/grok-4.6")
    if os.environ.get("QUANT"):
        route(os.environ["QUANT"].split(","))
    runs = int(os.environ.get("LAEUFE", "3"))
    names = os.environ.get("GESCHICHTEN", "salzmark,glimmergrund,ollhafen").split(",")
    # Der Anbieter liest die Reasoning-Einstellung aus seiner eigenen Modellreihenfolge.
    known = {**DEFAULT_MODELS, model: ModelConfig(reasoning=THINK)} if THINK else DEFAULT_MODELS
    provider = OpenRouterProvider(os.environ["OPENROUTER_API_KEY"], models=known)
    total = 0.0
    try:
        for name in names:
            for run in range(1, runs + 1):
                folder = os.environ.get("ORDNER") or (
                    f"bedeutung-{bedeutung.MODEL.split('/')[-1]}"
                    if variant == "E"
                    else f"auswahl-{variant}"
                    if variant
                    else f"budget-{size}"
                )
                out = ROOT / "ergebnisse" / folder / name / f"lauf-{run}"
                if (out / "kapitel.txt").exists():
                    continue
                with tempfile.TemporaryDirectory() as tmp:
                    total += await chain(
                        ALLE[name](Path(tmp)), provider, model, size, out, variant or "heute"
                    )
    finally:
        await provider.aclose()
    print(f"Kosten gesamt: {total:.3f} $", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
