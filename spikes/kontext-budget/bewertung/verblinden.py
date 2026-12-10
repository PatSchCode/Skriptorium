"""Verblindete Kopie der Ketten: je Geschichte Ordner K1..K9 in zufälliger Folge.

Aufruf: [VERSUCH=v61] uv run python spikes/kontext-budget/bewertung/verblinden.py <ziel> [geschichte ...]
Ohne ``VERSUCH``: Budgets von 11.24 (``mapping.json``). ``VERSUCH=v61``: Auswahl heute/A/B
(``mapping-v61.json``); „heute“ für Salzmark und Glimmergrund stammt aus 11.24 (30k, gleiche
Welt). Das Ziel liegt außerhalb des Repos; die Zuordnung erst nach der Bewertung öffnen.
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
BUDGETS = (
    ("auswahl-heute", "auswahl-A", "auswahl-B")
    if V61
    else ("budget-30000", "budget-40000", "budget-50000")
)

rng = random.Random(61 if V61 else 1122)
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
(HERE / ("mapping-v61.json" if V61 else "mapping.json")).write_text(json.dumps(mapping, indent=2) + "\n", encoding="utf-8")
print("ok")
