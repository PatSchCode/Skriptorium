# Skriptorium

![Status](https://img.shields.io/badge/status-In%20Betrieb-green)
![Version](https://img.shields.io/badge/version-v1.0.0-blue)
![Build](https://img.shields.io/github/actions/workflow/status/Paddel87/Skriptorium/ci.yml?branch=main)
![License](https://img.shields.io/badge/license-AGPL--3.0-blue)
![Python](https://img.shields.io/badge/python-3.14-blue)

> Schreibwerkstatt für einen Autor mit mehreren eigenen Welten: Der Kanon jeder Welt ist verbindlich, Autor und KI schreiben im Wechsel Prosa darin – ohne der Welt zu widersprechen.

## Über das Projekt

Das Skriptorium ist eine Web-App, in der ein Autor seine selbst entwickelten Welten als verbindlichen Kanon pflegt – Figuren, Orte, Gegenstände, Zeitlinie, Regeln, Kultur – und darin gemeinsam mit einer KI Romane, Kurzgeschichten und Fragmente schreibt. Kanon-Einträge lassen sich beim Schreiben per `@` gezielt ansprechen (z. B. `@Kael`); neue Fakten wandern mit einem Handgriff aus dem Text zurück in den Kanon.

**Was es löst:** Allgemeine KI-Assistenten halten den Kanon eigener Welten beim gemeinsamen Schreiben nicht zuverlässig ein, neue Fakten fließen nicht in den Kanon zurück, und bei langen Geschichten wird jede Anfrage teuer, weil der gesamte Verlauf mitgeschickt wird. Das Skriptorium stellt für jede KI-Anfrage nur den relevanten Kanon und einen verdichteten Handlungsstand zusammen.

**Für wen:** einen einzelnen Autor mit mehreren eigenen Welten, der ohne Programmierkenntnisse im Browser – auch am Smartphone – schreibt.

**Was es bewusst nicht ist:** kein Rollenspiel-Werkzeug (keine Würfel, Regeln, Spielleitung), keine Mehrnutzer-Plattform, keine weltübergreifende Multiversums-Verwaltung. Publizieren sowie Bilder und Karten sind nicht Teil der ersten Version.

## Aktueller Status

<!-- Synchronisiert mit docs/project-context.md Abschnitt 1, docs/fahrplan.md „Aktueller Stand",
     docs/architecture.md Abschnitt 9, docs/decisions.md Teil A und docs/blockers.md. -->

- **Projektphase:** Phase 12 – Fremde Figuren, Quellen und Weltenbauer (Umsetzung), geplant 2026-12-10 (ADR-136); Phase 11 läuft mit 11.18, 11.28 und 11.30 aus. Übersicht mit Ampel im [Fahrplan](docs/fahrplan.md#übersicht). Seit 2026-09-30 öffentlich unter HTTPS mit Passwortschutz auf dem netcup-VPS, tägliche Sicherung mit erprobter Wiederherstellung (Phase 4)
- **Version:** v1.0.0 – erstes produktives Release (2026-10-11, ADR-058); davor v0.1.0 als Vorabversion (ADR-043)
- **Status:** In Betrieb
- **Letzte Änderung:** 2026-12-08
- **Architektur-Reife:** Module, Schnittstellen, Datenmodell und Token-Budget BELASTBAR (ADR-013); Reaktionszeit BELASTBAR (grok-4.6 erstes Textstück meist unter 30 s, ADR-052; grok-4.7 denkt zu lange vor und kommt in 5.12 aus der Voreinstellung); Kanon-Treue BELASTBAR (erstes echtes Kapitel des Eigentümers in 4.8: 0 Widersprüche, mit qwen3.8-max); Kontexttreue BELASTBAR bis etwa 30 Kapitel (ADR-103); Sicherheitsniveau und Schutzbedarf BELASTBAR (ADR-006, ADR-007); Observability BELASTBAR (Log-Zeile und Monatskosten, ADR-021, ADR-023); Bedrohungsmodell BELASTBAR (Prüfung 4.5, Nachtrag Runware 11.1, ADR-119); Host BELASTBAR (4.2); Netz BELASTBAR (Prüfungen von außen, 4.7); Backups BELASTBAR (4.3); Secrets im Betrieb VORLÄUFIG (Gate 4.6, BELASTBAR mit D.11)
- **Aktive Blocker:** 0

## Quick Start

Stand 2026-11-08 (v1.0.0 plus Phasen 6 bis 10): Server mit Anmeldung und Oberfläche für Welten, Kanon, Import (Markdown und SillyTavern) und Geschichten; KI-Weltenbauer; Export nach SillyTavern; Aufbau wie ein Chat mit Leiste links und eigener Adresse je Ansicht; Schreiben mit KI (Figuren-Schreibweise, `@`-Menü, wählbare Länge, Kapitel-Kurzfassungen, Gast-Figuren aus anderen Welten) mit `OPENROUTER_API_KEY`; markierte Textstellen in den Kanon übernehmen; Modell je Geschichte, Kosten je Anfrage und Monat; Darstellung hell, dunkel oder schwarz (AMOLED); als App installierbar. Aus Phase 7: Zeitstrahl, E-Book mit Titelbild, Aussehen „Buch“, Bilder an Kanon-Einträgen, Karten mit Zoom und Markierungen, Bilder von der KI erzeugen und beschreiben lassen. Aus Phasen 8 und 9: Weltenbauer aus dem Manuskript, Verweise zwischen Einträgen, feste Abschnitte je Art und Beziehungen, Bilder mit Herkunft und Bild zu Bild, Modell je Aufgabe, Archivieren und Löschen, Seite „Verbrauch“, Gast-Figuren mit Weltbezug. Aus Phase 10: Bilder im Manuskript und beim Schreiben, Auflösung und Qualität, Reiter „Anfragen“ mit dem Wortlaut jeder Schreib-Anfrage.

### Voraussetzungen

- Python 3.14.7 mit uv 0.12.19
- Node.js 26.12.1 LTS mit npm 11.20.0 (nur zum Bauen und Prüfen der Oberfläche)
- git; für Sessions des Coding-Agents (Cloud-Session unter Linux, lokal auf macOS arm64) richtet `scripts/session-start.sh` alles ein (SessionStart-Hook)
- Internetzugang zu `api.pwnedpasswords.com` beim Festlegen oder Ändern des Passworts
- ein OpenRouter-API-Schlüssel in `OPENROUTER_API_KEY` (siehe `.env.example`) – für KI-Anfragen ab Schritt 3.3; Tests laufen ohne Schlüssel

### Einrichten und starten

```bash
uv python install 3.14.7
uv sync --frozen --python 3.14.7
npm ci
uv run pre-commit install
uv run skriptorium-einrichtung          # Einrichtungscode für das erste Passwort (einmal, 24 h)
npx vite build                          # Oberfläche nach dist/ui bauen
uv run uvicorn skriptorium.api:create_app --factory --no-access-log
```

Datenverzeichnis über `SKRIPTORIUM_DATA_DIR` (Standard `./data`, siehe `.env.example`). Passwörter werden beim Festlegen gegen [Pwned Passwords](https://haveibeenpwned.com/Passwords) von Have I Been Pwned geprüft (Daten unter CC BY 4.0); nur die ersten 5 Zeichen des SHA-1-Hashes verlassen den Server.

Prüfen (zweites Terminal): `curl http://127.0.0.1:8000/api/health` → `{"status":"ok"}`. Tests: `uv run pytest --cov` und `npx vitest run --coverage`. Vollständige Anleitung: [`docs/onboarding-runbook.md`](docs/onboarding-runbook.md).

## Architektur (Überblick)

Modularer Monolith: ein Python-Server (FastAPI) liefert die React-Oberfläche aus. Welten und Texte liegen als Markdown-Dateien, SQLite dient als abgeleiteter Suchindex. Jede KI-Anfrage wird unter festem Token-Budget aus Regeln, Kanon-Ausschnitt, Kapitel-Kurzfassungen und den letzten Manuskript-Seiten zusammengestellt.

```text
Browser (ui) ──HTTP/SSE──> api ──> canon ─────┐
                           │ ├──> manuscript ─┼──> storage (Markdown + SQLite-Index)
                           │ ├──> context (liest canon + manuscript)
                           │ └──> ai_gateway ──HTTPS──> OpenRouter (weitere Anbieter später)
```

**Module:**

- **canon:** Welten, Kanon-Einträge, Import von Welt-Material
- **manuscript:** Geschichten, Kapitel, Kurzfassungen, Figuren-Schreibweise, Gast-Figuren
- **context:** Zusammenstellung jeder KI-Anfrage unter Token-Budget
- **ai_gateway:** einheitliche Anbieter-Schnittstelle, OpenRouter als erster Anbieter
- **storage:** Dateien und Suchindex
- **api:** HTTP-Schicht, Anmeldung, Ablauf-Steuerung
- **ui:** React-Oberfläche mit Markdown-Editor (CodeMirror 6)

→ Vollständige Architektur: [`docs/architecture.md`](docs/architecture.md)

## Verwendung

Oberfläche bauen (`npx vite build`) und Server starten; dann `http://localhost:8000` im Browser öffnen (ohne TLS nur über `localhost`, weil das Sitzungs-Cookie `Secure` verlangt). Mit dem Einrichtungscode ein Passwort festlegen, anmelden, Welt anlegen.

- **Links:** eine schmale Symbolleiste (Liste, Welten, Kanon, Import, Darstellung, Einstellungen, Konto, Abmelden) und daneben die einklappbare Liste mit allen Welten, ihren Geschichten und den Kapiteln der offenen Geschichte, mit Suche und „+ Kapitel“, „+ Geschichte“, „+ Welt“. Am Smartphone öffnet „☰“ beides als Menü. Jede Ansicht hat eine eigene Adresse: Neuladen, Zurück und Lesezeichen bleiben an der Stelle.
- **Welt:** Bereiche für Geschichten, Kanon (Suche über Name und Alias, Kategorien als Filter, Liste links, Eintrag rechts zum Lesen und Bearbeiten, eigene Adresse je Eintrag), Import mit Vorschau (Markdown sowie Figurenkarten und Lorebooks aus SillyTavern; Chats aus TypingMind liest die KI abschnittsweise zu Kanon-Vorschlägen aus und erkennt dabei vorhandene Einträge), Einträge in andere Welten kopieren und Änderungen ohne KI nachziehen, „Kanon abgleichen“ über alle Welten (gleiche Einträge verknüpfen, Fassungen vergleichen, nicht Gleiches sehen), Download der Welt als Lorebook und von Figuren als Karte für SillyTavern, Karten der Welt mit Zoom und Punkten, die zum Kanon-Eintrag führen, der KI-Weltenbauer und die Beschreibung der Welt. Passwort ändern und Sitzungen beenden unter „Konto“; „Darstellung“ wechselt zwischen wie das Gerät, hell, dunkel und schwarz (für AMOLED-Bildschirme).
- **Schreibseite einer Geschichte:** aufgebaut wie ein Chat – das Manuskript scrollt, ein langes Kapitel öffnet am Textende, die Anweisung steht fest unten („/“ springt hinein). Oben Kapiteltitel und Speichern. „Kanon & Geschichte“ öffnet rechts eine Leiste mit dem Kanon zum Nachschlagen (Suche über Name und Alias) und den Einstellungen der Geschichte: Figuren-Schreibweise, Gäste aus anderen Welten (nur für diese Geschichte), Fakten dieser Geschichte, Gesamtzusammenfassung.
- **Figuren-Schreibweise:** als Kurzzeile über der Anweisung (Perspektive, selbst geführte Figuren, „ändern“). Für die selbst geführten Figuren schreibt die KI keine Handlung, Rede oder Gedanken; beschreibt die Anweisung, was sie tun oder sagen, schreibt die KI genau das aus.
- **Genre und Schreibweise:** in „Kanon & Geschichte“ unter „Geschichte“ als Knöpfe zum Antippen – Genre, Tonalität, Atmosphäre, Tempo, Stil, Deutlichkeit und freie Angaben als Vorgabe für neue Kapitel; jedes Kapitel hat seine eigene Schreibweise (Zeile „Schreibweise Kapitel N“ über der Anweisung, „ändern“). Die KI hält sie ein, Kanon und Figuren-Schreibweise gehen vor.
- **Schreiben mit KI** (mit `OPENROUTER_API_KEY`): eine Anweisung geben oder eine neue Szene mit Ort, Figuren und Ziel beginnen; Länge kurz, mittel oder lang. Der Vorschlag erscheint fortlaufend am Textende wie eine Chat-Antwort und lässt sich übernehmen (ans Kapitelende), ändern, verwerfen, abbrechen oder mit einem anderen Modell neu schreiben. Leer „Weiterschreiben“ schreibt nur den nächsten Moment.
- **`@` in der Anweisung:** öffnet eine Auswahl der Kanon-Einträge; die gewählten Einträge sind im Feld hervorgehoben und gehen der KI vollständig mit, nach der Auswahl folgt von selbst ein Leerzeichen. Namen ohne `@` werden unter der Anweisung vorgeschlagen („Meintest du: @Tomas“); erst ein Tipp darauf zieht den Eintrag heran.
- **Kapitel abschließen:** Die KI erstellt eine Kurzfassung und schreibt die Gesamtzusammenfassung fort; beide lassen sich ansehen und ändern.
- **In den Kanon:** Eine markierte Stelle wird zum neuen Eintrag oder ergänzt einen Eintrag – im Kanon der Welt oder nur für diese Geschichte.
- **Als App:** Im Browser „Zum Startbildschirm“ (iPhone) bzw. „App installieren“ (Android, Chrome am Rechner) wählen – das Skriptorium öffnet dann ohne Browserleiste. Es arbeitet nur mit Netz; ohne Verbindung erscheint ein Hinweis, Texte bleiben nie auf dem Gerät.
- **Umfang des Kapitels:** Unter dem Manuskript stehen die Wörter des Kapitels; kurz vor der Grenze für die Kurzfassung erscheint ein Hinweis zum Abschließen.
- **Modell und Kosten:** Unter „Einstellungen“ legst du je Aufgabe fest, mit welchem Modell sie beginnt (Schreiben, Weltenbauer, Kurzfassungen, Bild beschreiben, Aussehen herauslösen, Chats auslesen, Bilder erzeugen; sonst gilt grok-4.6 bzw. FLUX.2 Pro). Beim Schreiben wählst du unten neben der Anweisung aus deinen Favoriten, die Geschichte merkt es sich; in den anderen Aufgaben gilt eine andere Wahl nur für dieses Mal. „Modelle verwalten …“ zeigt alle Modelle von OpenRouter mit Preis, Kontextgröße und geschätzten Kosten je Vorschlag; ein Stern nimmt eines in die Favoriten auf. Unter jedem Vorschlag stehen Token und Kosten, unter „Konto“ die KI-Kosten des laufenden Monats.

## Nächste Schritte

- ✅ **Phase 9** (abgeschlossen 2026-11-05): gegliederte Einträge und Beziehungen, Bilder vom Bedarf her mit Herkunft und Bild zu Bild, Modell je Aufgabe, Löschen und Archivieren, Seite „Verbrauch“, Gast-Figuren mit Weltbezug.
- ✅ **Phase 10** (abgeschlossen 2026-11-08): Löschkaskade für Kanon-Einträge, Aussehen herauslösen für Orte und Gegenstände, Auflösung und Qualität bei Bildern, Bilder im Manuskript und E-Book, Bilder beim Schreiben mitschicken, zweiter Bildanbieter Runware mit Community-Modellen und LoRAs, Anfragen an die KI im Wortlaut nachlesen (ADR-106 bis ADR-116).
- ✅ **Erledigt:** 11.25 Kanon beim Schreiben nach der Szene ausgewählt, mit Stellen aus früheren Kapiteln (ADR-133, eingespielt `a7cfd1d`; Versuche 11.24 und V.61: 30k bleibt); 11.1 Bedrohungsmodell um Runware ergänzt, getrennt geprüft, bleibt belastbar (ADR-119); 11.2 Bildformular in Teile zerlegt (Verhalten unverändert); 11.3 Anfragen aus dem Suchindex, Trennzeilen gekennzeichnet (ADR-120); 11.4 fester Startwert beim Bilderzeugen und vollständige Herkunft (ADR-121); 11.5 Figuren-Assistent für das Aussehen mit Vorschlägen der KI und Entwürfen von Kopf bis Fuß (ADR-123, ADR-124); 11.6 Bildrezepte – Szene, Modell und LoRAs als Vorlage für jede Figur (ADR-126); 11.17 Krea 2 Turbo und 26 geprüfte LoRAs in der Runware-Liste (ADR-125). 11.19 TypingMind-Chats als Quelle für den Kanon: abschnittsweise auslesen, Doppelungen erkennen, Vorschau (ADR-130); 11.20 und 11.22 Kanon über Welten abgleichen und Einträge verknüpft in andere Welten kopieren, Änderungen ohne KI nachziehen (ADR-131, ADR-132).
- 🟠 **In Arbeit:** Figurenkarten als Figur übernehmen (ADR-137): 12.3 Gast-Figur, Eigenschaften einzeln wählbar, Porträt aus der PNG-Karte, 12.4 Lorebook als Weltregel und Szenen als Geschichten, 12.5 Übertragung ins Deutsche und Entfernen abhängiger Stellen durch die KI (ADR-138) – gemergt, noch nicht eingespielt; 12.6 Bilder der Karte von Adressen (ADR-139) – gebaut, PR offen; eingespielt wird nach 12.6. 11.30 Widersprüche beim Zusammenführen einzeln entscheiden – gebaut, PR offen (ADR-135); 11.28 Vorab-Denken je Modell einstellbar – eingespielt; Nachbesserung: Modell und Denkaufwand direkt am Schreibfeld, Stufen mit Wartezeit und Kosten (ADR-134, PR offen); 11.18 Runware entfernt (ADR-129) – Bilder über OpenRouter gehen technisch weiter, der Eigentümer lässt die Bilderzeugung aber ruhen, bis ein neuer Bildanbieter feststeht (V.59 → 11.16); 11.8 und 11.7 verschoben auf 11.16. **Als Nächstes:** 11.9 Großansicht und Meldungen bei Bildern.
- ⚪ **Phase 12** (ADR-136): Figurenkarten als Figur (12.3–12.6); Großansicht und Bildmeldungen, Längengrenze, Favoriten, „Wesen:“ im Fließtext, Weltenbauer mit gesperrten Antworten, Fragenliste, Recherche und Namenshilfe (12.7–12.13, aus Phase 11 verschoben); Abruf fremder Quellen entscheiden (12.2), Abgleich-Ansicht entlasten (12.14), Planung der nächsten Ausbaustufe (12.15).
- ⚪ **D.11:** Zugangsdaten der Sicherung außerhalb des Servers ablegen (spätestens 2026-10-31).
- ⚪ **D.33:** Token der Pangolin-API rotieren (bis 2026-12-15).

Ergebnisse der Erkundung: [Modell-Eignungstest](docs/research/modell-eignungstest.md) – damals Startmodell grok-4.7, Zweitmodell grok-4.6; seit 5.7 ist grok-4.6 voreingestellt (ADR-044).

→ Vollständiger Fahrplan: [`docs/fahrplan.md`](docs/fahrplan.md)

## Mitwirken

Privates Einzelprojekt; die Umsetzung erfolgt durch einen KI-Coding-Agent nach dem Regelwerk in [`CLAUDE.md`](CLAUDE.md).

- **Branch-Konvention:** Agent-Sessions auf `claude/<thema>`; Merge nach `main` über Pull Request
- **Commit-Format:** `<bereich>: <kurze beschreibung im imperativ>` mit Fahrplan-Referenz (`CLAUDE.md` Abschnitt 11)
- **Code-Standards:** [`docs/project-context.md`](docs/project-context.md) Abschnitt 7

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [`docs/vision.md`](docs/vision.md) | Ursprüngliche Projektvision (eingefroren) |
| [`docs/requirements.md`](docs/requirements.md) | Anwendungsfälle und Anforderungen |
| [`docs/project-context.md`](docs/project-context.md) | Stack, Constraints, Qualitätsziele |
| [`docs/architecture.md`](docs/architecture.md) | Systemarchitektur, Module, Schnittstellen |
| [`docs/fahrplan.md`](docs/fahrplan.md) | Entwicklungsplan und Fortschritt |
| [`docs/decisions.md`](docs/decisions.md) | Entscheidungen (ADRs) |
| [`docs/blockers.md`](docs/blockers.md) | Aktive Blocker und gelöste Probleme |
| [`docs/logbuch.md`](docs/logbuch.md) | Chronologisches Arbeitsprotokoll |
| [`docs/research/`](docs/research/) | Bestandsprüfung, Versions-Verifikation, Modell-Eignungstest |
| [`docs/import-prompts.md`](docs/import-prompts.md) | Prompts, mit denen eine KI vorhandenes Welt-Material oder einen bestehenden Chat ins Import-Format bringt |
| [`CHANGELOG.md`](CHANGELOG.md) | Versionshistorie |

## Lizenz

GNU Affero General Public License v3.0 (AGPL-3.0) – siehe [`LICENSE`](LICENSE) und ADR-005.
