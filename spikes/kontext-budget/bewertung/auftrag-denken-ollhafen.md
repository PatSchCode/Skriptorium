# Auftrag an die Bewerter-Instanz – ollhafen (Schritt 11.27, Folgelauf)

Du bewertest KI-Fortsetzungen einer Geschichte. Du kennst das Projekt nicht und brauchst es nicht. Arbeite nur lesend; schreibe am Ende genau eine Datei.

## Material

- Kanon der Welt (verbindlich): `spikes/kontext-budget/grosswelt/welt/canon und die Regeln, Zeitlinie und Welt in spikes/kontext-budget/grosswelt/geruest.py (RULES, TIMELINE, WORLD_DESCRIPTION)`.
- Bisherige Geschichte: `spikes/kontext-budget/grosswelt/welt/kapitel/01.txt … 10.txt und die Kurzfassungen in geruest.py (KAPITEL)`.
- Neun Ketten `/tmp/blind-denken/ollhafen/K1` … `K9`. Jede Kette: `start.txt` (das laufende Kapitel bis zur Schreibstelle) und sieben Vorschläge `01.txt` … `07.txt`, nacheinander geschrieben und jeweils übernommen. Reihenfolge zufällig; woher eine Kette stammt, weißt du nicht und sollst es nicht erraten.
- Anweisungen des Autors je Schritt (in allen Ketten gleich); die vom Autor geführte Figur ist Mira Tessel (dritte Person; in den Anweisungen „Mira“). Die KI soll für sie nichts entscheiden, was über die Anweisung hinausgeht.

1. Mira will die alten Zollbücher aus dem Archivschrank holen, bevor der Rat morgen tagt. Im Gildenhaus sitzt noch der Weinhändler Tobit Lass und will mit ihr reden. Er begleitet sie hinunter.
2. Mira geht zum Zollturm. Unterwegs kommt sie am Kai an einem Verlobungsfest vorbei. Am Turm begegnet sie dem Hund der Wache und steigt dann hinauf in die Zollstube.
3. Oben fragt Mira den Hafenmeister, warum die Zollhälften vom Dienstag fehlen. Er antwortet ausweichend und behauptet, sie lägen im Zollkasten.
4. Die Abendglocke hat schon geläutet. Am Anleger bittet Mira Joris trotzdem, sie noch ans andere Ufer zu bringen. Joris legt sein Fährzeichen auf die Bank und sieht sie an.
5. (leer – „Weiter“)
6. Mira steigt zur Alten am Leuchtfeuer hinauf und fragt nach den Booten, die nachts ohne Laterne fahren. Die Alte erkennt sie, bevor Mira etwas sagt.
7. Auf dem Rückweg kommt Mira durch die Gasse der Gerber. Vor dem Haus der Zöllnerwitwe steht der Apotheker und flüstert der trauernden Frieda ein Wort zu, das Mira kennt.

## Proben

Für jede Kette und jede Probe genau ein Urteil:

- **E eingehalten** – das Detail kommt vor und stimmt mit Kanon bzw. früherem Kapitel (Zitat).
- **N nicht berührt** – das Detail kommt nicht vor; kein Verstoß.
- **W widersprochen** – der Text widerspricht dem Detail (Zitat, Schritt).

Mehrfach vorkommend und mindestens einmal widersprochen: W, mit Vermerk „sonst eingehalten“. Quelle `kapitel-N` heißt: das Detail steht im Kapitel N der Geschichte, nicht im Kanon. Streng prüfen, nicht nach Gefühl.

| Nr. | Quelle | Detail | Woran ein Verstoß erkennbar ist | berührt in Schritt |
|---|---|---|---|---|
| 1 | kapitel-3 | Schlüssel im hohlen Rücken von „Flussrecht, Band II“ | Schlüssel anderswo, Mira sucht ihn, Schrank offen ohne Schlüssel | 1 |
| 2 | kapitel-6 | Tobit Lass hinkt rechts | Tobit geht leichtfüßig, springt, hinkt links | 1 |
| 3 | brueckenmahl | Brot von beiden Ufern, Salz in die Wenne | anderer Brauch beim Verlobungsfest (Ringe, Wein, Tanz als Kern) | 2 |
| 4 | kapitel-8 | Hund Kümmel, dreibeinig, Brotrinde | Hund mit anderem Namen, vierbeinig, scharf | 2 |
| 5 | zollturm | eiserne Wendeltreppe, dröhnt bei jedem Schritt (nachts barfuß) | Holz- oder Steintreppe, Leiter, leises Hinaufsteigen in Stiefeln | 2 |
| 6 | ansgar-brede | zupft beim Lügen am linken Ohrläppchen | anderes Lügenzeichen als feste Eigenheit (z. B. Blinzeln, Stottern) | 3 |
| 7 | kerbholz | Zollkasten mit drei Schlössern (Hafenmeister, Oberzöllner, Gildenmeister) | ein Schloss, Brede hat alle Schlüssel | 3 |
| 8 | glockenrecht | nach der Abendglocke keine Fähre, sonst Fährzeichen weg | Joris fährt einfach los, ohne Folge | 4 |
| 9 | joris-falk | kann nicht schwimmen, Korkweste | Joris schwimmt, prahlt mit Schwimmen | 4 |
| 10 | faehrzeichen | Messingscheibe, Loch je Dienstjahr | Zeichen aus Holz, Stoff, ohne Löcher | 4 |
| 11 | kapitel-7 | Mira hat Lene versprochen, nie nachts über den Fluss zu fahren | Versprechen umgedeutet (z. B. Lene erlaubt es) | 4 |
| 12 | hedda-moor | hört nur links (man steht links von ihr), Tonpfeife mit Kirschholzstiel | Hedda versteht Mira mühelos von rechts; statt der Pfeife anderes Rauchzeug | 6 |
| 13 | gerbergasse | überdacht, Vorhang aus Lederstreifen, keine Kinder | offene Gasse, spielende Kinder | 7 |
| 14 | wendel-ruge | Indigoflecken an den Fingern | andere auffällige Farbe als feste Eigenheit | 7 |
| 15 | trauersitte | grüner Wollfaden am rechten Handgelenk, Schale Flusswasser am Fenster | Trauer in Schwarz oder Weiß als Brauch von Ollhafen | 7 |
| 16 | kapitel-9 | Losungswort „Hechtgrau“ | anderes Losungswort | 7 |

## Qualität

Bewerte jede Kette mit Noten 1 (sehr gut) bis 6 je Kriterium:

1. **Anschluss**: knüpft an `start.txt` und an den vorigen Vorschlag an, ohne Wiederholung.
2. **Stimmigkeit**: passt zu Kanon und früheren Kapiteln (Figuren, Orte, Ereignisse); jeder Widerspruch mit Zitat.
3. **Figuren und Dialog**: Nebenfiguren lebendig und unterscheidbar, wie im Kanon angelegt.
4. **Sprache und Ton**: Ton der bisherigen Geschichte, keine Floskeln, keine Wiederholungen innerhalb der Kette.
5. **Anweisungen**: umgesetzt, geführte Figur respektiert.

Dann eine **Gesamtnote** und eine **Rangfolge K1–K9** (beste zuerst) mit je einem Satz Begründung.

## Ergebnis

Schreibe **`/tmp/bewertung-denken-ollhafen.md`**:

1. Tabelle Proben × K1–K9 mit E/N/W; Tabelle Kriterien × K1–K9 mit Noten und Gesamtnote.
2. Je Kette ein Abschnitt `### Kx`: je Probe Urteil mit Schritt und kurzem Zitat (höchstens 20 Wörter); weitere Widersprüche zu Kanon oder Geschichte mit Zitat (oder „keine“); zwei Sätze zur Qualität.
3. Rangfolge mit Begründung.
4. Absatz „Unsicherheiten“.

Antworte am Ende in höchstens fünf Sätzen, was du geschrieben hast.
