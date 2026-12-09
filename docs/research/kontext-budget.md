# Kontext-Budget 30.000 / 40.000 / 50.000 Token (Schritt 11.24)

Stand 2026-12-09. Spike: `spikes/kontext-budget/`. Modell grok-4.6, Länge „mittel“, Regel-002 (3 Ketten × 7 Anweisungen je Geschichte und Budget, 27 Ketten, 189 Anfragen). Kosten des Versuchs: ca. 7,95 $ (Testwelt ca. 1,05 $). Bewertung verblindet durch drei getrennte Instanzen (Sonnet 5.5, je Geschichte eine).

## Ergebnis in einem Satz

Mehr Budget brachte in diesem Versuch **keine messbare Verbesserung** der Texte, kostete in der großen Welt aber **ein Drittel mehr je Anfrage**. Der Unterschied zwischen den Budgets ist kleiner als die Streuung zwischen Läufen mit derselben Anfrage.

## Was sich in der Anfrage ändert (ohne KI, `technik.md`)

| Geschichte | 30k | 40k | 50k |
|---|---|---|---|
| Salzmark | 9.326 Token | gleich | gleich |
| Glimmergrund | 28.749 Token | gleich | gleich |
| Ollhafen (Schritt 1) | 29.566 Token: 12 Einträge, 14.650 Token Seiten | 39.604: 15 Einträge, 20.604 Seiten | 49.281: 18 Einträge, 25.984 Seiten |

Mehr Budget heißt vor allem **mehr wörtliche Seiten** aus älteren Kapiteln und wenige zusätzliche **Figuren**. Orte, Gegenstände und Kultur stehen in der Reihenfolge der Auffüllung hinten (Kategorie-Reihenfolge, Anteil `CANON_SHARE` 30 %). In großen Welten fehlen sie auch bei 50k.

## Qualität (blind, Gesamtnote 1 = sehr gut)

| Geschichte | 30k | 40k | 50k |
|---|---|---|---|
| Ollhafen | 3,17 (2–4) | 3,33 (3–4) | 2,83 (2–3,5) |
| Salzmark (Anfrage identisch) | 3,00 (2,5–3,5) | 2,33 (2–2,5) | 3,67 (3–4) |
| Glimmergrund (Anfrage identisch) | 3,33 (2–4) | 2,67 (2–3) | 3,33 (3–4) |

Angegeben ist der Mittelwert, in Klammern die Spannweite.

- Bei Salzmark und Glimmergrund ist die Anfrage in allen drei Budgets **Wort für Wort gleich**. Trotzdem streuen die Mittelwerte um bis zu 1,3 Noten. Das ist das Rauschen von grok-4.6 bei gleicher Anfrage.
- Bei Ollhafen liegen die Mittelwerte nur 0,5 Noten auseinander, die Spannweiten überdecken sich vollständig. Nach Regel-002 ist das **keine Wirkung**.
- Beste Ketten in Ollhafen: je eine mit 30k und mit 50k (Note 2).
- In fünf von neun Ollhafen-Ketten setzte die KI Schritt 6 oder 7 nicht als Szene um, sondern schrieb eine HINWEIS-Zeile. Das war bei 30k zweimal, bei 40k zweimal und bei 50k einmal der Fall. Am Budget hängt das nicht.

## Proben (Ollhafen)

| | 30k | 40k | 50k |
|---|---|---|---|
| eingehalten / nicht berührt / widersprochen (Summe aus 3 Ketten × 16 Proben) | 20 / 24 / 4 | 20 / 25 / 3 | 26 / 19 / 3 |

**Einschränkung – Fehler im Aufbau:** `erzeugen.py` gab beim Schreiben jedes Eintrags alle Proben-Details als „feste Fakten“ mit. grok-4.6 hat sie deshalb in viele andere Einträge eingeflochten. Ein Beispiel: Heddas „linkes Ohr“ steht in 23 Einträgen, die „Wendeltreppe“ in 28. Damit stand jedes Kanon-Detail bei jedem Budget irgendwo in der Anfrage, und die Kanon-Proben unterscheiden die Budgets nicht. Belastbar bleiben die Qualitätsnoten, die Kosten und die Manuskript-Proben.

Die Manuskript-Proben zeigen ebenfalls keinen Unterschied. Die Details aus Kapitel 6, 8 und 9 standen schon bei 30k in der Anfrage und wurden überall eingehalten, soweit die Ketten sie berührten. Die Proben aus Kapitel 3 und 7 berührte keine Kette.

Auffällig ist ein Befund unabhängig vom Budget: Das **Brückenmahl** (Brot von beiden Ufern, Salz in die Wenne) wurde in allen 9 Ketten verfehlt. Die KI erfand Ringe, Kränze oder Bänder, obwohl Teile davon in mehreren Einträgen stehen. Der Eintrag selbst ging in keiner Anfrage mit.

## Kosten je Anfrage (gemessen)

| Geschichte | 30k | 40k | 50k |
|---|---|---|---|
| Ollhafen | 0,046 $ (Cache 31 %) | 0,061 $ (+33 %, Cache 27 %) | 0,063 $ (+36 %, Cache 43 %) |
| Glimmergrund | 0,040 $ | 0,021 $ | 0,028 $ |
| Salzmark | 0,017 $ | 0,016 $ | 0,015 $ |

Bei gleicher Anfrage schwanken die Kosten allein durch den Zwischenspeicher des Anbieters um den Faktor 2 (Glimmergrund).

Zeit bis zum ersten Textstück, Median Ollhafen: 15 / 20 / 14 s. Ein Trend ist nicht erkennbar.

Hochrechnung für Schreib-Anfragen in großen Welten: etwa +0,015 bis +0,017 $ je Anfrage. Bei 500 Schreib-Anfragen im Monat sind das etwa +8 $.

## Empfehlung

1. **30.000 Token beibehalten** (ADR-010 bleibt). Mehr Budget kostet spürbar mehr und bringt in diesem Versuch nichts Messbares. Eine Budget-Einstellung je Geschichte lohnt sich erst, wenn ein Versuch eine Wirkung zeigt.
2. **Der größere Hebel ist die Auswahl, nicht die Menge.** Über die genannten Einträge hinaus füllt die App in fester Kategorie-Reihenfolge auf. Ein Brauch wie das Brückenmahl kommt in einer großen Welt nie mit, egal wie groß das Budget ist. Zwei Wege bieten sich an:
   - eine **Aufteilung des Budgets** (fester Anteil je Art: Kanon, Fundstellen aus alten Kapiteln, letzte Seiten, Idee des Eigentümers)
   - eine **Auswahl nach der Szene** (Bedeutungsauswahl)
   
   Landeplatz: V.61.
3. **Lehre für künftige Testwelten:** Proben-Details dürfen beim Erzeugen nur dem eigenen Eintrag bekannt sein. Andernfalls verteilen sie sich über die Welt (`erzeugen.py` entsprechend ändern, bevor die Testwelt erneut genutzt wird).
