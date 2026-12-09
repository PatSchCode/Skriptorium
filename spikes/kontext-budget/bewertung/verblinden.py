"""Verblindete Kopie der Ketten von Schritt 11.22: je Geschichte Ordner K1..K9 in zufälliger Folge.

Aufruf: uv run python spikes/kontext-budget/bewertung/verblinden.py <ziel> [geschichte ...]
Das Ziel liegt außerhalb des Repos; die Zuordnung landet in ``mapping.json`` (erst nach der
Bewertung öffnen).
"""

import json
import random
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).parent
RESULTS = HERE.parent / "ergebnisse"
OUT = Path(sys.argv[1])
STORIES = sys.argv[2:] or ["salzmark", "glimmergrund", "ollhafen"]
BUDGETS = ("budget-30000", "budget-40000", "budget-50000")

rng = random.Random(1122)
mapping: dict[str, dict[str, str]] = {}
for story in STORIES:
    chains = [(variant, run) for variant in BUDGETS for run in (1, 2, 3)]
    rng.shuffle(chains)
    mapping[story] = {}
    for index, (variant, run) in enumerate(chains, start=1):
        src = RESULTS / variant / story / f"lauf-{run}"
        dst = OUT / story / f"K{index}"
        dst.mkdir(parents=True)
        for step in range(1, 8):
            shutil.copy(src / f"{step:02d}.txt", dst / f"{step:02d}.txt")
        shutil.copy(src / "start.txt", dst / "start.txt")
        mapping[story][f"K{index}"] = f"{variant}/lauf-{run}"
(HERE / "mapping.json").write_text(json.dumps(mapping, indent=2) + "\n", encoding="utf-8")
print("ok")
