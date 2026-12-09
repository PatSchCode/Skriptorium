# V.61 – Kontext-Auswahl nach der Szene (Bericht, 2026-12-09)

**Frage:** Hilft es, das Budget von 30k aufzuteilen und die Kanon-Einträge nach der Szene statt
nach Kategorie auszuwählen? Varianten nach Wahl des Eigentümers („A und B“), alle mit grok-4.6:

- **heute:** Produkt unverändert (Auffüllung in Kategorie-Reihenfolge, Kanon-Anteil 30 %).
- **A:** Kanon 35 %, Fundstellen aus früheren Kapiteln 10 %, Rest letzte Seiten; Rangfolge per
  Volltext (SQLite FTS5/bm25, im Produkt schon vorhanden) nach Anweisung und Seitenende; in der
  Anweisung genannte Namen und Aliasse zuerst. Ohne KI, ohne neue Abhängigkeit.
- **B:** wie A, aber Einträge und Suchwörter wählt vor jeder Anfrage grok-4.6 aus dem Verzeichnis.

Aufbau nach Regel-002: drei Geschichten × drei Ketten × sieben Schritte je Variante (Salzmark und
Glimmergrund „heute“ aus 11.24, gleiche Welten). Testwelt Ollhafen neu erzeugt: Jedes
Proben-Detail steht nur noch in seinem eigenen Eintrag (Leck-Prüfung leer) – der Fehler aus 11.24
ist behoben. Bewertung verblindet durch drei getrennte Instanzen (Sonnet 5.5), danach entblindet
(`spikes/kontext-budget/bewertung/bewertung61-*.md`, `mapping-v61.json`).

## Ergebnis

| | heute | A | B |
|---|---|---|---|
| Kanon-Proben in der Anfrage (Ollhafen, 30 Fälle) | 3 | 25 | 30 |
| Proben eingehalten / widersprochen im Text (Ollhafen, 3 Ketten) | 13 / **5** | 26 / **0** | 28 / **0** |
| Brückenmahl falsch (Tanzfest statt Brot und Salz) | 3 von 3 Ketten | 0 | 0 |
| Gesamtnote Ollhafen (1 = sehr gut; Spannweite) | 3,40 (2,6–4,8) | 3,60 (3,4–3,8) | 3,53 (3,2–3,8) |
| Gesamtnote Glimmergrund | 3,33 (3–4) | 3,67 (3–4,5) | 3,00 (2,5–3,5) |
| Gesamtnote Salzmark (Anfrage inhaltlich gleich) | 3,00 (2,5–3,5) | 3,17 (2,5–4) | 3,33 (2–4,5) |
| Kosten je Anfrage Ollhafen | 0,051 $ | 0,052 $ | 0,069 $ (davon Vorauswahl 0,015 $) |
| Kosten je Anfrage Glimmergrund | 0,040 $ | 0,051 $ | 0,061 $ |
| Cache-Anteil Glimmergrund | 44 % | 12 % | 10 % |

**Kanon-Treue: klare Wirkung.** Alle fünf Widersprüche zu Proben stehen in den heute-Ketten,
keiner in A oder B; das liegt außerhalb der Spannweite von heute (Regel-002). B bringt alle
Proben-Einträge in die Anfrage, A 25 von 30 (es fehlen die umschriebenen: „die Alte am
Leuchtfeuer“, „Zollkasten“). Im Text machte das zwischen A und B keinen Unterschied.

**Gesamtnote: keine Wirkung.** Die Unterschiede liegen in allen drei Geschichten innerhalb der
Spannweite; Salzmark (gleicher Inhalt in allen Varianten) streut genauso stark. Ein Grund: Die
Anweisungen 6 und 7 verlangen Wege nach der Abendglocke. Mit dem Glockenrecht-Eintrag und den
Fährzeichen in der Anfrage verweigerten die A- und B-Ketten die Überfahrt und strichen oder
verlegten die Szenen (mit HINWEIS) – die Bewerterin zog dafür bei „Anweisungen“ ab. Die beiden
heute-Ketten mit den besten Noten setzen alle Anweisungen um, widersprechen dafür aber dem Kanon.
Das ist ein Zielkonflikt im Versuchsaufbau, kein Qualitätsverlust durch A oder B.

**Kosten.** A ist in Ollhafen gleich teuer; in Glimmergrund +29 %, weil die wechselnde Auffüllung
den Cache bricht (44 % → 12 %). Das lässt sich beheben: die gewählten Einträge in fester Reihenfolge
(Kategorie, Name) in die Anfrage schreiben statt in Rang-Reihenfolge. B kostet je Anfrage
+34 % (Ollhafen) bzw. +52 % (Glimmergrund) und eine zusätzliche Wartezeit vor dem Schreiben.

Versuch gesamt: ca. 10,90 $ (Einträge neu 0,60 $, heute 1,07 $, A 2,59 $, B 3,29 $, B mit
Parser-Fehler 3,33 $ verworfen – die Vorauswahl las Namen mit Aliassen nicht; behoben, wiederholt).

## Empfehlung

**A ins Produkt übernehmen**, mit fester Reihenfolge der gewählten Einträge für den Cache. Es
beseitigt im Versuch die Kanon-Widersprüche, kostet keine KI und keine neue Abhängigkeit und nutzt
die vorhandene Volltextsuche. **B jetzt nicht:** gleicher Text wie A bei +34–52 % Kosten; als
spätere Option möglich, wenn umschriebene Bezüge in echten Geschichten auffallen.

Einschränkungen: eine synthetische Testwelt, drei Ketten je Variante, eine Bewerterin je
Geschichte; die Gewichtung „Kanon gegen Anweisung“ ist eine Auslegung der Bewerterin.
