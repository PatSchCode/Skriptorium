"""Verblindete Kopie der Ketten: je Geschichte Ordner K1..K9 in zufälliger Folge.

Aufruf: [VERSUCH=v61|gemma|denken|v62] uv run python spikes/kontext-budget/bewertung/verblinden.py <ziel> [geschichte ...]
Ohne ``VERSUCH``: Budgets von 11.24 (``mapping.json``). ``VERSUCH=v61``: Auswahl heute/A/B
(``mapping-v61.json``); „heute“ für Salzmark und Glimmergrund stammt aus 11.24 (30k, gleiche
Welt). ``VERSUCH=gemma`` (11.27) bzw. ``VERSUCH=denken`` (11.27 Folgelauf, statt 26B Gemma 31B mit
Vorab-Denken): grok-4.6 und Gemma 4 31B/26B auf dem Produktstand
(``mapping-gemma.json``). ``VERSUCH=v62``: Produktstand gegen Bedeutungssuche mit Qwen3 und
OpenAI-Embeddings (``mapping-v62.json``). Das Ziel liegt außerhalb des Repos; die Zuordnung erst nach der Bewertung öffnen.
"""

import os

import json
import random
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).parent
RESULTS = HERE.parent / "ergebnisse"
OUT = Path(sys.argv[1])
STORIES = sys.argv[2:] or ["salzmark", "glimmergrund", "ollhafen"]
V61 = os.environ.get("VERSUCH") == "v61"
GEMMA = os.environ.get("VERSUCH") == "gemma"
DENKEN = os.environ.get("VERSUCH") == "denken"
V62 = os.environ.get("VERSUCH") == "v62"
BUDGETS = (
    ("auswahl-heute", "auswahl-A", "auswahl-B")
    if V61
    else ("modell-grok-4.6", "modell-gemma-4-31b", "modell-gemma-4-26b")
    if GEMMA
    else ("modell-grok-4.6", "modell-gemma-4-31b", "modell-gemma-4-31b-denken")
    if DENKEN
    else ("modell-grok-4.6", "bedeutung-qwen3-embedding-8b", "bedeutung-text-embedding-3-large")
    if V62
    else ("budget-30000", "budget-40000", "budget-50000")
)

rng = random.Random(61 if V61 else 1127 if GEMMA else 1128 if DENKEN else 62 if V62 else 1122)
mapping: dict[str, dict[str, str]] = {}
for story in STORIES:
    chains = [(variant, run) for variant in BUDGETS for run in (1, 2, 3)]
    rng.shuffle(chains)
    mapping[story] = {}
    for index, (variant, run) in enumerate(chains, start=1):
        folder = variant
        if V61 and variant == "auswahl-heute" and story != "ollhafen":
            folder = "budget-30000"
        src = RESULTS / folder / story / f"lauf-{run}"
        dst = OUT / story / f"K{index}"
        dst.mkdir(parents=True)
        for step in range(1, 8):
            shutil.copy(src / f"{step:02d}.txt", dst / f"{step:02d}.txt")
        shutil.copy(src / "start.txt", dst / "start.txt")
        mapping[story][f"K{index}"] = f"{variant}/lauf-{run}"
name = (
    "mapping-v61.json"
    if V61
    else "mapping-gemma.json"
    if GEMMA
    else "mapping-denken.json"
    if DENKEN
    else "mapping-v62.json"
    if V62
    else "mapping.json"
)
(HERE / name).write_text(json.dumps(mapping, indent=2) + "\n", encoding="utf-8")
print("ok")
