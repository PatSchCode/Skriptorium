"""Versuch V.62, Zusatz: Lehnen die Embedding-Modelle echte Kanon-Texte ab? Nur Zahlen.

Läuft im Server-Container (``docker exec -i <container> python - < ablehnung_echt.py``) und
liest den Kanon einer Welt (``WELT``, Vorgabe „Phantom“) über ``CanonService``. Jeder Eintrag
(Name, Aliasse, Text) und die Weltbeschreibung gehen einzeln an jedes Modell aus ``MODELLE``.

Vorgabe des Eigentümers (2026-12-10): Wer das Skript ausführt, liest die Texte nicht. Deshalb
gibt es ausschließlich Zahlen aus – Anzahl Texte, angenommen, abgelehnt, HTTP-Codes und
Fehlerkennungen (nur wenn sie aus Kleinbuchstaben, Ziffern und ``_`` bestehen), Token, Kosten.
Keine Titel, Ausschnitte, Kennungen, Fehlermeldungen oder Ausnahmetexte; es schreibt keine
Dateien. Schlüssel aus ``OPENROUTER_API_KEY`` der Umgebung, wird nie ausgegeben.

Voraussetzungen: Python 3.14, skriptorium und httpx2 (im Server-Image enthalten).
Plattformen: der Server-Container (Linux). Idempotent: liest nur, ändert nichts.
"""

import asyncio
import os
import re
import sys
from collections import Counter

import httpx2

from skriptorium.api.settings import Settings
from skriptorium.canon import CanonService
from skriptorium.storage import DocumentStore

URL = "https://openrouter.ai/api/v1/embeddings"
MODELS = os.environ.get(
    "MODELLE", "qwen/qwen3-embedding-8b,openai/text-embedding-3-large"
).split(",")
_CODE = re.compile(r"^[a-z0-9_]{1,40}$")


def texts(world_name: str) -> list[str]:
    canon = CanonService(DocumentStore(Settings.from_environment().data_dir))
    worlds = [w for w in canon.list_worlds() if w.name.strip().casefold() == world_name.casefold()]
    if len(worlds) != 1:
        print(f"Welten mit diesem Namen: {len(worlds)} – abgebrochen")
        sys.exit(1)
    world = worlds[0]
    out = [world.description] if world.description.strip() else []
    for entry in canon.list_entries(world.id):
        out.append("\n".join([" ".join([entry.name, *entry.aliases]), entry.body]).strip())
    return [t for t in out if t.strip()]


def _code(body: object) -> str:
    error = body.get("error") if isinstance(body, dict) else None
    code = error.get("code") if isinstance(error, dict) else None
    code = str(code) if code is not None else ""
    return code if _CODE.match(code) else "sonstige"


async def check(client: httpx2.AsyncClient, key: str, model: str, items: list[str]) -> None:
    accepted = refused = 0
    codes: Counter[str] = Counter()
    retries = 0
    tokens = 0
    cost = 0.0
    for text in items:
        for attempt in range(4):
            try:
                response = await client.post(
                    URL,
                    headers={"Authorization": f"Bearer {key}"},
                    json={"model": model, "input": [text]},
                )
            except Exception as exc:  # noqa: BLE001 – nur der Typname wird gezählt
                codes[f"netz:{type(exc).__name__}"] += 1
                retries += 1
                continue
            try:
                body = response.json()
            except ValueError:
                body = {}
            data = body.get("data") if isinstance(body, dict) else None
            if response.status_code == 200 and data and data[0].get("embedding"):
                accepted += 1
                usage = body.get("usage") or {}
                tokens += int(usage.get("prompt_tokens") or usage.get("total_tokens") or 0)
                cost += float(usage.get("cost") or 0.0)
                break
            codes[f"{response.status_code}:{_code(body)}"] += 1
            if response.status_code == 402:
                print(f"{model}: Guthaben leer (402) – abgebrochen")
                return
            if response.status_code in (429, 500, 502, 503) and attempt < 3:
                retries += 1
                await asyncio.sleep(2 * (attempt + 1))
                continue
            refused += 1
            break
        else:
            refused += 1
    print(
        f"{model}: Texte {len(items)}, angenommen {accepted}, abgelehnt {refused}, "
        f"Wiederholungen {retries}, Codes {dict(codes) or '{}'}, Token {tokens}, "
        f"Kosten {cost:.5f} $"
    )


async def main() -> None:
    key = os.environ.get("OPENROUTER_API_KEY", "")
    if not key:
        print("OPENROUTER_API_KEY fehlt – abgebrochen")
        sys.exit(1)
    items = texts(os.environ.get("WELT", "Phantom"))
    print(f"Texte: {len(items)}")
    async with httpx2.AsyncClient(timeout=120) as client:
        for model in MODELS:
            await check(client, key, model, items)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except SystemExit:
        raise
    except BaseException as exc:  # noqa: BLE001 – keine Inhalte in der Ausgabe
        print(f"Abbruch: {type(exc).__name__}")
        sys.exit(2)
