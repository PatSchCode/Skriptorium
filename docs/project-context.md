# Project Context – Skriptorium

<!-- Projektspezifischer Kontext. Wird zu Sessionbeginn als erste Datei gelesen.
     Dient als Entscheidungsgrundlage für alle autonomen Schritte der KI.
     Befüllt in Modus 2 (templates/projektstart.md Abschnitt 1.3), Klassen-Hypothese M.
     Recherchen liegen ausgelagert unter docs/research/ (CLAUDE.md Abschnitt 2, Größen-Budget). -->

<!-- ANCHOR:kerndaten -->
## 1. Kerndaten

- **Projektname:** Skriptorium
- **Kurzbeschreibung:** Schreibwerkstatt für einen einzelnen Autor: Mehrere eigene Welten dienen als verbindlicher Kanon, Autor und KI schreiben im Wechsel Prosa darin, ohne der jeweiligen Welt zu widersprechen.
- **Status:** In Betrieb seit v1.0.0 (2026-10-11, ADR-058), Weiterentwicklung in Phase 11 „Figuren, Bilder und Feinschliff“ (geplant 2026-11-08, ADR-117, ADR-118); seit 2026-09-30 öffentlich unter HTTPS mit Passwortschutz erreichbar (Schritt 4.7); eingespielt Stand `a766f0b` (2026-12-30, 12.17 übrige Seiten); davor `515d039` (2026-12-30, 12.16 Schreibseite); davor `4bcdec8` (2026-12-24, D.38, D.39); davor `cff6ff0` (2026-12-11, 12.3–12.6 Figurenkarten); davor `9426f55` (2026-12-10, 11.28 Nachbesserung: Modell und Denkaufwand am Schreibfeld); davor `b0e51fd` (2026-12-10, 11.28 Vorab-Denken je Modell, ADR-134); davor `a7cfd1d` (2026-12-10, 11.22 und 11.25); davor `fd9e467` (2026-12-09, 11.19); davor `ee2e1d9` (2026-12-08, httpx2 und Sicherheitsfixes, D.5, D.35; vorher `2fab455` vom 2026-11-09 mit 11.6 Bildrezepte, ADR-126); davor `f4f8b29` (2026-11-09, Entwürfe des Figuren-Assistenten von Kopf bis Fuß in knapper Unterwäsche, ADR-123 Nachtrag); davor `b8507ff` (2026-11-09, schlichte Unterwäsche); davor `e7e00f6` (2026-11-09, mit den Vorschlägen im Figuren-Assistenten nach ADR-124); davor `ad29ed0` (2026-11-08, mit 11.5 Figuren-Assistent); 11.17 Runware-Liste am Server eingetragen 2026-11-09 (ADR-125: Krea 2 Turbo und 26 LoRAs); davor `3c162fa` mit 11.4 Startwert; davor `d12f46f` mit 11.2 und 11.3; Oberfläche mit Node 26 gebaut); 11.1 bis 11.6 und 11.17 erledigt (11.5, 11.6 und 11.17 am 2026-11-09; Bildrezepte, ADR-126; Bedrohungsmodell um Runware ergänzt, ADR-119; Bildformular zerlegt; Anfragen aus dem Suchindex, ADR-120; fester Startwert und vollständige Herkunft, ADR-121); offen: Phase 11 ab 11.8 (11.7 verschoben → 11.16), D.11 bis 2026-10-31
- **Version (SemVer):** v1.0.0 (2026-10-11, Schritt 5.14) – erstes produktives Release (ADR-058); davor v0.1.0 (2026-10-08, Vorabversion, ADR-043)
- **Dokumentationssprache:** Deutsch
- **Codesprache (Kommentare, Variablennamen):** Englisch (Eigentümer, 2026-09-26); Fachbegriffe einheitlich: world, canon, canon entry, story, manuscript, guest character
- **Projekttyp:** Full-Stack (Web-App: Python-Server, TypeScript-Oberfläche)
- **Projektgrößen-Klasse:** M – bestätigt nach der Architektur (Modus 2 Schritt 4) vom Eigentümer am 2026-09-26, ADR-001

<!-- ANCHOR:zielgruppe-und-nutzungskontext -->
## 2. Zielgruppe und Nutzungskontext

- **Primäre Nutzer:** ein Autor (der Eigentümer), ohne Programmierkenntnisse; schreibt Romane, Kurzgeschichten und Fragmente in mehreren eigenen Welten.
- **Sekundäre Nutzer / Betreiber:** derselbe Eigentümer als Betreiber; technische Umsetzung und Pflege durch den Coding-Agent.
- **Erwartete Last:** ein gleichzeitiger Nutzer; wenige KI-Anfragen pro Minute während einer Schreibsitzung.
- **Nutzungsumgebung:** Browser auf Desktop und Smartphone (FR-019, Soll).

<!-- ANCHOR:technischer-stack -->
## 3. Technischer Stack

### Fixiert

Auswahl nach der Regel „ausgereifte Linie" (`CLAUDE.md` Abschnitt 15, „Versionswahl"), Nachweise in `docs/research/versions-verifikation.md`. Tabelle vom Eigentümer bestätigt am 2026-09-26. Lebensende bzw. Nachprüf-Datum im Ablaufdaten-Register (Abschnitt 8). Major-Updates erfordern eine erneute Verifikation und einen ADR. Grundsatzentscheidungen: Eigenbau statt Anpassung (ADR-004), Web-App mit Python-Server und TypeScript-Oberfläche (ADR-002); Versionsregel als Regel-001 in `docs/decisions.md` Teil C.

- **Mindestreife neuer Linien:** Linie mindestens 6 Monate veröffentlicht **und** mit Fehlerkorrektur-Versionen. Innerhalb einer Linie wird die neueste Unterversion gewählt, die bereits mindestens eine Fehlerkorrektur-Version hat (bei 0.x-Paketen: neueste Minor-Version mit mindestens einem Patch-Release). Festgelegt vom Eigentümer am 2026-09-26.
- **Geplante Projektdauer:** 3 Jahre (bis ca. 2029-09) – das Unterstützungsfenster fixierter Linien muss so weit reichen oder einen Nachprüf-Schritt im Fahrplan haben.

- **Sprachen und Versionen:**
  - Python 3.14 (3.14.7) — Verifiziert: 2026-09-26, Quelle: python.org, PEP 745
  - TypeScript 6.0 (6.0.3) — Verifiziert: 2026-09-26, Quelle: npm-Registry, TypeScript-Devblog
- **Frameworks und Bibliotheken:**
  - FastAPI 0.141 (0.141.1, gepinnt `<0.142`) — Verifiziert: 2026-09-26, Quelle: PyPI
  - Pydantic 2.13 (2.13.5) — Verifiziert: 2026-09-26, Quelle: PyPI, Versionsrichtlinie Pydantic
  - uvicorn 0.52 (0.52.4) — Verifiziert: 2026-09-26, Quelle: PyPI (0.53/0.54 ohne Fehlerkorrektur-Version)
  - httpx2 2.18 (2.18.1, gepinnt `<2.19`; seit 2026-12-08 statt httpx 0.28.1, ADR-127) — Verifiziert: 2026-12-08, Quelle: PyPI, pydantic.dev/docs/httpx2; Python 3.14 deklariert; Kopie von httpx 0.28.1 mit neuem Namen, Zertifikate über das Betriebssystem (`truststore`)
  - React und react-dom 19.2 (19.2.8) — Verifiziert: 2026-09-26, Quelle: npm-Registry, react.dev/versions
  - Vite 8.3 (8.3.8, seit 2026-12-24 wegen Sicherheitsfund, D.39; vorher 8.3.4, D.20) und @vitejs/plugin-react 6.1 (6.1.1) — Verifiziert: 2026-09-26, Quelle: npm-Registry, vite.dev/releases
  - PyYAML 6.0 (6.0.3, gepinnt `<7`) — Verifiziert: 2026-09-26, Quelle: PyPI; Dateikopf in `storage` (ADR-016)
  - React Router 7.18 (7.18.7 seit 2026-12-08 wegen Sicherheitsfund, D.35; vorher 7.18.4; gepinnt `<7.19`) — Verifiziert: 2026-10-08, Quelle: npm-Registry, remix.run-Blog zu v8; Linie 8 erst ab 2026-12-17 mindestreif (ADR-046, D.15)
  - CodeMirror 6 (@codemirror/state 6.7.6, view 6.43.13, autocomplete 6.20.3, lang-markdown 6.5.2) — Verifiziert: 2026-09-26, Quelle: npm-Registry
  - @panzoom/panzoom 4.6 (4.6.2), MIT, ohne weitere Pakete — Zoom der Karten (ADR-073); Verifiziert: 2026-10-12, Quelle: npm-Registry
- **Datenbank / Speicher:** Markdown-Dateien mit YAML-Kopf als Quelle der Wahrheit; SQLite (in Python enthalten, Version folgt Python 3.14) als abgeleiteter, jederzeit neu aufbaubarer Suchindex – ADR-003
- **Laufzeitumgebung:** Node.js 26 LTS (26.12.1) nur für Build und Entwicklung der Oberfläche (seit 2026-11-05, D.1, ADR-112; vorher 24.21.0) — Verifiziert: 2026-11-05, Quelle: nodejs.org, Release-Plan `schedule.json`, `dist/index.json`. Betrieb: Python 3.14 mit uvicorn auf einem VPS (ADR-006), vorhandener netcup-VPS (ADR-025)
- **Package Manager:** uv 0.12 (0.12.19) für Python; npm 11 (11.20.0, mit Node 26 gebündelt) für die Oberfläche — Verifiziert: uv 2026-09-26, npm 2026-11-05, Quelle: PyPI, nodejs.org

### Empfohlen (freigabefrei nutzbar)

- Standardbibliothek von Python und die Web-Standard-APIs des Browsers – ohne Einschränkung.
- Weitere Pakete der CodeMirror-6-Familie (`@codemirror/*`, `@lezer/*`) – für Editor-Funktionen.
- Test-, Lint-, Format- und Typprüf-Werkzeuge aus Abschnitt 7 – nach deren Fixierung in Modus 2 Schritt 10.

### Explizit nicht erlaubt

- **Ein fremdes Werkzeug als Code-Basis** (u. a. SillyTavern, The Story Nexus, Story Labyrinth) – Grundsatzentscheidung Eigenbau. Lizenzrechtlich wären Übernahmen aus AGPL-/GPL-3.0-Code mit der Projektlizenz vereinbar; jede Übernahme einzelner Code-Teile ist trotzdem freigabepflichtig (`CLAUDE.md` Abschnitt 4, Kategorie 3 und 8).
- **Anbieterspezifische KI-Bibliotheken als Pflichtweg** – die KI-Anbindung läuft über eine eigene Anbieter-Schnittstelle (FR-018, FR-025).
- **Selbst betriebenes KI-Modell** – Vision Abschnitt 6.
- **Konten- oder Rechteverwaltung für mehrere Nutzer** – Vision Abschnitt 5; ein Zugangsschutz für den einen Nutzer ist davon nicht betroffen.

### Unterstützte Entwickler-Plattformen

Entwicklung erfolgt durch den Coding-Agent; der Eigentümer entwickelt nicht selbst. Ab 2026-09-27 läuft der Coding-Agent auf dem Mac des Eigentümers statt in der Cloud-Session (ADR-025: nur von dort ist SSH zum VPS möglich); macOS arm64 validiert in Schritt 4.9 (frischer Klon, 2026-09-28).

| Aspekt | Linux (Cloud-Session des Coding-Agents, Ubuntu) | macOS arm64 (Mac des Eigentümers, Coding-Agent) | Windows |
|---|---|---|---|
| **Backend-Entwicklung** | ✓ | ✓ (Schritt 4.9) | ✗ – nicht getestet, kein Bedarf (Eigentümer entwickelt nicht lokal) |
| **Frontend-Entwicklung** | ✓ | ✓ (Schritt 4.9) | ✗ – wie oben |
| **Hilfsskripte (`scripts/`)** | ✓ | ✓ (`session-start.sh`, ADR-026) | ✗ – wie oben |
| **CI-Pipeline** | ✓ (GitHub-Hosted-Runner `ubuntu-latest`) | — | — |

**Windows lokal (nur Nutzung):** der direkte Start scheitert am Verzeichnis-`fsync` in `storage/store.py`; über Docker Desktop läuft das Image aus dem `Dockerfile` (erprobt 2026-09-30, `docs/onboarding-runbook.md` Abschnitt 5).

**Nutzung (nicht Entwicklung):** aktuelle Browser auf Desktop und Smartphone; konkrete Matrix nach Modus 2 Schritt 4.

**Pflege-Regel:** Diese Tabelle wird bei jedem Touch an `scripts/`, `pyproject.toml`/`package.json` (Top-Level-Dependencies) oder bei jeder neuen plattform-bezogenen Eskalation re-validiert. Verstöße sind im selben Commit zu korrigieren.

**Umgebungsprüfung zu Sessionbeginn (Regel des Eigentümers, 2026-11-26):** Zu Beginn jeder Session stellt die KI fest, ob sie auf dem Mac oder in einer Cloud-Session läuft, sagt dem Eigentümer ohne Aufforderung, was in dieser Umgebung möglich ist und was nicht, und trägt das Ergebnis in den `[SESSIONSTART]`-Eintrag ein. Das geschieht vor der Arbeit am ersten Schritt. Die Befehle geben nur Namen, Statuscodes und „gesetzt/nicht gesetzt“ aus, nie Secret-Werte.

- **Feststellung:** `uname -sm` und die Variable `CLAUDE_CODE_REMOTE` (dieselbe Unterscheidung wie in `scripts/session-start.sh`). `Linux x86_64` mit `CLAUDE_CODE_REMOTE=true` ist die Cloud-Session; `Darwin arm64` ohne `CLAUDE_CODE_REMOTE=true` ist der Mac; alles andere ist unbestimmbar – dann fragt die KI nach.
- **Fähigkeitsprüfung:** `command -v ssh` und `ls ~/.ssh` (SSH zum VPS möglich?), `OPENROUTER_API_KEY` gesetzt oder nicht, Statuscode von `openrouter.ai` (Runware seit ADR-129 entfernt, 2026-12-08). Ist ein Zugang nur behauptet und nicht geprüft, sagt die KI das ausdrücklich.

| Möglichkeit | Cloud-Session | Mac |
|---|---|---|
| Code, Tests, CI, Doku, Pull Requests | ja | ja |
| SSH zum VPS, Deployment, Messungen auf dem Server (z. B. D.25, D.26) | **nein** – Stand 2026-11-26: kein SSH-Client, `~/.ssh` leer (ADR-025) | ja laut ADR-025, zu Sessionbeginn zu bestätigen; Deployment nur auf Anweisung (ADR-039) |
| Proben mit echten Bildern (OpenRouter; Runware entfernt, ADR-129) | abhängig von Schlüssel und Netz – zu Sessionbeginn zu prüfen; Bilderzeugung ruht laut Eigentümer (2026-12-08), bis ein Bildanbieter feststeht | zu Sessionbeginn zu prüfen |
| Abnahme am Server, Schritte mit „Nächster Zug: du“ | Eigentümer | Eigentümer |

<!-- ANCHOR:architektur-grobstruktur -->
## 4. Architektur-Grobstruktur

Modularer Monolith (ADR-003): ein Python-Server (FastAPI) liefert die React-Oberfläche aus und stellt die Fachfunktionen bereit; Welten und Texte als Markdown-Dateien, SQLite als abgeleiteter Suchindex. Kern ist die Kontext-Zusammenstellung, die jede KI-Anfrage unter festem Token-Budget baut. Details: `docs/architecture.md`.

**Module (Kurzübersicht):**

- `canon` – Welten, Kanon-Einträge, Import von Welt-Material
- `manuscript` – Geschichten, Kapitel, Kurzfassungen, Figuren-Schreibweise, Gast-Verbindungen, geschichtenbezogene Fakten
- `context` – Kontext-Zusammenstellung unter Token-Budget, Vorschläge ohne `@`
- `ai_gateway` – Anbieter-Schnittstelle, OpenRouter als erster Adapter
- `storage` – Dateien und Suchindex
- `api` – HTTP-Schicht, Anmeldung, Ablauf-Steuerung
- `ui` – React-Oberfläche mit CodeMirror-6-Editor

**Kommunikationsmuster:** synchron; HTTP/JSON zwischen Oberfläche und Server, KI-Text per Server-Sent Events; innerhalb des Servers Funktionsaufrufe über öffentliche Modul-Schnittstellen.

<!-- ANCHOR:externe-abhaengigkeiten -->
## 5. Externe Abhängigkeiten

### Services

| Service | Zweck | Authentifizierung | Ausfallverhalten |
|---|---|---|---|
| OpenRouter | Zugang zu KI-Modellen verschiedener Anbieter, freie Modellwahl (FR-018) | API-Schlüssel, nur serverseitig, nie im Browser | Text des Autors geht nie verloren; Fehlermeldung statt stillem Abbruch; Wiederholen mit anderem Modell (`docs/architecture.md` Abschnitt 5) |
| Runware (entfernt 2026-12-08, ADR-129) | war zweiter Bildanbieter neben OpenRouter (10.8 bis 2026-12-08, ADR-114, ADR-115); Code entfernt, Bildanbieter offen (V.24, 11.16) | – (Schlüssel bei Runware löschen, `RUNWARE_API_KEY` aus `.env` und Cloud-Umgebung entfernen: D.37) | – |
| weitere KI-Anbieter | künftig parallel zu OpenRouter (FR-025) | je Anbieter | wie OpenRouter |
| MEGA S4 (Objektspeicher) | Ziel der täglichen Sicherung des Datenverzeichnisses per Duplicati (ADR-036) | Zugangsschlüssel eines eigenen IAM-Benutzers, per Bucket-Richtlinie nur auf den Sicherungs-Bucket; nur auf dem Server und beim Eigentümer; Inhalt vor dem Hochladen verschlüsselt | Sicherung schlägt fehl, Betrieb unberührt; Wiederherstellung nur mit Passphrase, die der Eigentümer auch außerhalb des Servers verwahrt |
| Have I Been Pwned – Pwned Passwords | Prüfung neuer Passwörter gegen geleakte Passwörter (ADR-017); Daten CC BY 4.0, Namensnennung am Passwortfeld und in der README | keine; nur 5 Hex-Zeichen des SHA-1-Hashes verlassen den Server | Festlegen oder Ändern des Passworts wird abgelehnt, bis der Dienst erreichbar ist; Anmeldung unberührt |

### APIs

- **OpenRouter:** OpenAI-kompatible Chat-Schnittstelle mit Streaming. Modell-Verfügbarkeit und Inhaltsfilter je Modell uneinheitlich; Befund der Bestandsprüfung: 324 von 458 Modellen ohne OpenRouter-eigene Moderation (`docs/research/bestandspruefung.md`). Voreinstellung grok-4.6, wählbar grok-4.7, Notfall-Reserve qwen3.8-max (ADR-010, ADR-011, ADR-044; bis 2026-10-08 grok-4.7 voreingestellt); Preise, Nutzungsbedingungen der ausführenden Anbieter und Ablehnungssignale in `docs/research/modell-eignungstest.md`. Rate Limits: bei qwen3.8-flash HTTP 429 vom Anbieter beobachtet, sonst keine.

<!-- ANCHOR:constraints -->
## 6. Constraints (operationalisierbar)

**Regel: Jeder Constraint muss in eine prüfbare Regel übersetzt sein.**

### Datenschutz

- Welten und Texte sind fiktionale Inhalte des Eigentümers; Übermittlung an kommerzielle KI-APIs ist zulässig (Vision Abschnitt 6). Schutzbedarf: normal (ADR-007).
- Keine Inhalte aus Welten oder Manuskripten in Server-Logs → Regel: Logs enthalten nur Metadaten (Zeit, Endpunkt, Status, Modell, Token-Zahlen).

### Sicherheit

- API-Schlüssel der KI-Anbieter liegen ausschließlich serverseitig in Umgebungsvariablen, nie im Browser, im Repo oder in Logs.
- Sicherheitsniveau OWASP ASVS 5.0.0 Stufe 1, Authentifizierung und Sitzung Stufe 2 (ADR-006) → Regel: jede Sicherheitsmaßnahme nennt die ASVS-Anforderung, die sie erfüllt; alles darüber hinaus wird dem Eigentümer als optional vorgelegt.
- Alle Endpunkte außer Gesundheitsprüfung und Anmeldung verlangen eine gültige Sitzung.
- Der OpenRouter-Schlüssel trägt eine Ausgabengrenze beim Anbieter.

### Performance und Kosten

- **Kosten pro Anfrage** unter dem heutigen Stand (Referenz ca. 125.000–140.000 Token pro Anfrage, Vision 4) → Regel: Die Kontext-Zusammenstellung hat ein festes Token-Budget je Anfrage; Obergrenze 30.000 Token (ADR-010, `docs/architecture.md` Abschnitt 6).
- **Kein Kontextverlust** bei einer Geschichte vom Umfang der Referenzgeschichte (500.000–700.000 Token Chatverlauf) → Prüfung an einer Geschichte gleichen Umfangs (FR-006 verworfen).
- KI-Text erscheint beim Schreiben fortlaufend (Streaming), nicht erst nach Abschluss der Antwort.

### Plattform und Kompatibilität

- Oberfläche bedienbar auf Smartphone-Bildschirmen (FR-019, Soll).
- Welten und Texte liegen als lesbare Markdown-Dateien vor oder lassen sich verlustfrei so ausgeben (FR-020, Soll).

### Compliance und Lizenz

- **Projektlizenz:** AGPL-3.0 (Eigentümer, 2026-09-26, ADR-005; Vision-Frage: „Dürfen andere den Code in ein geschlossenes Produkt übernehmen?" → nein). `LICENSE` enthält den Lizenztext aus der SPDX-Lizenzliste (`AGPL-3.0-only.txt`, abgerufen 2026-09-26; gnu.org aus der Arbeitsumgebung nicht erreichbar).
- **Erlaubte Abhängigkeitslizenzen:** MIT, BSD-2/3-Clause, Apache-2.0, ISC, PSF-2.0, MPL-2.0, LGPL (2.1 oder später, 3.0), GPL-3.0 (bzw. „2.0 oder später"), AGPL-3.0; Artistic-2.0, CC-BY-4.0, BlueOak-1.0.0, MIT-0 und CC0-1.0 nur für Werkzeuge (z. B. npm, caniuse-lite, minimatch – ADR-015; `@csstools/*`, mdn-data über jsdom – ADR-019). Bestätigt vom Eigentümer 2026-09-26.
- **Ausgeschlossene Lizenzen:** GPL-2.0-only (unvereinbar mit AGPL-3.0), proprietäre Lizenzen, Lizenzen mit Nutzungsbeschränkung (z. B. Commons Clause) – Abweichung nur per ADR.

### Anforderungen, Schutzbedarf, Kosten

- **`docs/requirements.md`:** angelegt (Klasse M), bestätigt am 2026-09-26.
- **Schutzbedarf:** normal (Eigentümer, 2026-09-26)
- **Kostenrahmen:** siehe Abschnitt 8.

### Methodik-Schwellenwerte

- **Reaktiv-ADR-Schwellenwert:** maximal 30 % `[REAKTIV]`-Anteil über die letzten 10 ADRs (Klasse M). Bei Überschreitung legt die KI einen Reflexions-Schritt im Fahrplan an, bevor weitere Umsetzungsschritte beginnen.
- **Wucherungs-Schwelle** (`CLAUDE.md` Abschnitt 8, Kriterium 9): Faktor 2 gegenüber dem ursprünglichen Schrittplan **und** mindestens 5 zusätzliche Schritte (Default).
- **Modellklassen-Zuordnung** (Regelwerk: `CLAUDE.md` Abschnitt 0, „Modellklassen-Disziplin"):
  - **Mechanik-Klasse:** Claude Haiku 4.5 – Probelauf **nicht bestanden** (2026-09-28, D.10): Suchen und Listen richtig, beim Zählen von Vorkommen 8 statt 9 (Zeilen statt Vorkommen gezählt); Referenz Opus fehlerfrei. Bleibt inaktiv, ihre Arbeit übernimmt die Routine-Klasse; Wiederholung frühestens mit neuem Modell
  - **Routine-Klasse:** Claude Sonnet 5 – Probelauf **bestanden** (2026-09-28, D.10): Drift-Prüfung mit README-Synchronisation fand alle 5 eingebauten Abweichungen ohne falsche Befunde (Referenz Opus ebenso, dazu 1 echte Kleinigkeit mehr); Logbuch-Eintrag vollständig, ohne erfundene Fakten, Typ nach der Typen-Tabelle statt nach der Praxis gewählt und begründet. Abgabe gilt für die Aufgaben der Routine-Liste in `CLAUDE.md` Abschnitt 0 – **seit 2026-10-25 ausgesetzt**: Die Klasse ist jetzt mit Sonnet 5.5 besetzt, Probelauf wiederholen (D.22); wegen gleichen Cache-Lesepreises nur ausgabelastige Arbeit (Logbuch- und Sessionende-Einträge, längere Texte, Tests), nicht reine Prüf- und Lesearbeit
  - **Entscheidungs-Klasse:** Claude Opus, aktuelle Linie (Stand 2026-09-26: Opus 5.5) – stärkstes regulär eingesetztes Modell
  - **Ausnahme-Klasse:** Claude Fable 5.1 – nur auf Vorschlag mit Freigabe
  - **Bezugsmodell und knappe Ressource:** Abo (Max 5x); knapp ist das Wochenkontingent, Zurücksetzung sonntags 10:00 (MESZ), dazu ein Kurzzeitlimit je 5 Stunden (Eigentümer, 2026-09-26; Sitzungsabfrage bestätigt den Zeitpunkt). Ein früher genanntes Guthaben für die Cloud-Sessions ist laut Eigentümer irrelevant (2026-10-08) und wird nicht mehr geführt.
  - **Abgabe an Unteragenten:** Claude Code – Modell je Unteragenten-Aufruf oder als `model:` in der Agent-Definition. Abgabe an niedrigere Klassen erst nach bestandenem Probelauf.
  - **Meldet die Laufzeitumgebung das Modell / das Kontingent?** Stand 2026-09-26: Sitzungsabfrage meldet eingestelltes und bedientes Modell, Kontextgröße und den Status des Wochenlimits mit Zurücksetz-Zeitpunkt.
  - **Preise je Klasse** (Listenpreis je 1 Mio. Token, Eingabe / Ausgabe / Cache-Lesen, Stand 2026-06-24, übernommen aus der Referenz des Werkzeugs): Mechanik 1 $ / 5 $ / 0,10 $; Routine 2 $ / 10 $ / 0,20 $; Entscheidung 4 $ / 20 $ / 0,20 $; Ausnahme 10 $ / 50 $ / 0,25 $. Folge: an die Mechanik-Klasse auch Lesearbeit; an die Routine-Klasse nur ausgabelastige Arbeit.
  - **Grenze der Sessiongröße:** 200.000 Token Kontext (Default) – darüber beginnt die KI keinen neuen Schritt. Quelle: Sitzungsabfrage (`context_usage.used_tokens`).
  - **Kontingent-Warnung:** inaktiv, Begründung: Arbeit läuft in Cloud-Sessions ohne Statuszeile; Zustellweg unerprobt.

<!-- ANCHOR:code-standards-und-qualitaetsziele -->
## 7. Code-Standards und Qualitätsziele

Pflichtkategorien: `CLAUDE.md` Abschnitt 15. Toolwahl nach den Skeletten unter `templates/pre-commit/` und `templates/github-workflows/`; Versionen werden in Modus 2 Schritt 10 gegen offizielle Quellen verifiziert und gepinnt.

### Tool-Festlegung pro Sprache

#### Python

- **Linter:** `ruff check` (Konfiguration in `pyproject.toml`)
- **Formatter:** `ruff format`, Zeilenlänge 100
- **Type-Checker:** `mypy --strict`
- **Security-Scanner:** `bandit`
- **Dependency-Audit:** `pip-audit`
- **Test-Runner:** `pytest` mit `pytest-cov`; Warnungen als Fehler (`filterwarnings = error`)
- **Naming-Konvention:** PEP 8 – snake_case für Funktionen und Variablen, PascalCase für Klassen

#### TypeScript

- **Linter:** `eslint` mit `typescript-eslint`, `--max-warnings 0 --report-unused-disable-directives`
- **Formatter:** `prettier` (nur für Code, nicht für Markdown in `docs/`, siehe `.prettierignore`)
- **Type-Checker:** `tsc --noEmit` mit `strict: true` und `noUncheckedIndexedAccess: true`
- **Security-Scanner:** nicht anwendbar als eigenes Werkzeug, Begründung: kein etabliertes Standard-Werkzeug für React-Oberflächen; abgedeckt durch `eslint`-Regeln (z. B. Verbot von `dangerouslySetInnerHTML` ohne Begründung) und `npm audit`
- **Dependency-Audit:** `npm audit --audit-level=high`
- **Test-Runner:** `vitest` mit Coverage (Komponenten-Tests mit jsdom und Testing Library); End-to-End mit Playwright gegen den echten Server (`npx playwright test`, ADR-019)
- **Versionen (ADR-015):** Python: ruff 0.16.9, mypy 2.4.1 (seit 2026-12-08, ADR-127), bandit 1.9.4, pip-audit 2.10.1, pytest 9.1.1, pytest-cov 7.1.0, pre-commit 4.6.2; TypeScript: eslint 10.9.1, typescript-eslint 8.70.1, eslint-plugin-react-hooks 7.1.1, prettier 3.9.9, vitest 4.1.11 – Nachweise in `docs/research/versions-verifikation.md`
- **Naming-Konvention:** camelCase für Variablen und Funktionen, PascalCase für Typen, Klassen und React-Komponenten

#### Bash (Hilfsskripte in `scripts/`)

- **Linter:** `shellcheck` 0.11.0 über das PyPI-Paket shellcheck-py (Entwicklungsgruppe) als lokaler Pre-Commit-Hook (ADR-015, Nachtrag)
- **Übrige Kategorien:** nicht anwendbar, Begründung: wenige Hilfsskripte; kein etablierter Formatter oder Typprüfer im Projekt-Stack

#### Markdown

- **Linter:** `markdownlint-cli2` mit `.markdownlint-cli2.jsonc` (MD013 und MD060 deaktiviert)
- **Übrige Kategorien:** nicht anwendbar, Begründung: Dokumentation, kein ausführbarer Code

### Warnungs-Bestand

Default „Warnungen sind Fehler". Benannte Ausnahmen:

| Warnung | Werkzeug-Schalter | Grund | Fahrplan-Schritt |
|---|---|---|---|
| – (leer seit 2026-12-08: die Ausnahme für `StarletteDeprecationWarning` zu httpx im TestClient entfiel mit httpx2, ADR-127) | – | – | – |

**Warnungsquellen ohne Schalter:** Hinweise der CI-Plattform zu Action-Versionen; Bündelgrößen-Warnungen von Vite.

### Durchsetzungsmechanismen

- **Pre-Commit-Hook-Framework:** `pre-commit`
- **Konfigurationsdatei:** `.pre-commit-config.yaml`
- **CI-Plattform:** GitHub Actions
- **Workflow-Dateien:** `.github/workflows/ci.yml` mit den Jobs Pre-Commit, Python, TypeScript (alle Pflicht-Gates, seit Schritt 2.1 scharf) und End-to-End (seit 2.7, ADR-019; Zeitlimit 20 Minuten seit 2026-10-08, ADR-045)
- **Einrichtung der Cloud-Session:** SessionStart-Hook `.claude/settings.json` → `scripts/session-start.sh` (ADR-015)
- **Trigger:** `push` auf `main` und `pull_request` auf `main`, Entwürfe ausgenommen (seit 2026-10-10, ADR-054); bei offenen Prüfungen des Eigentümers erst nach Freigabe pushen
- **Verpflichtende CI-Gates (Merge-Block bei Rot):** Lint, Format-Check, Type-Check, Security-Scan, Dependency-Audit (Schwellenwert high), Tests inklusive Coverage-Mindestwert
- **Branch-Protection auf Hauptbranch:** aktiv seit 2026-09-28 (ADR-028) – die vier CI-Jobs sind Pflicht-Checks; Force-Push und Löschen gesperrt; siehe Abschnitt 10

### Coverage-Mindestwerte

- **Globaler Mindestwert:** Python 99 % (Zeilen und Zweige zusammen, `fail_under = 99` – coverage.py kennt keine getrennten Schwellen); TypeScript 98 % Zeilen und Anweisungen, 97 % Funktionen, 94 % Zweige (`vite.config.ts`). Angehoben in 8.3 (ADR-080) auf knapp unter die gemessenen Werte (Python 99,89 %; TypeScript 98,71 / 98,5 / 97,7 / 95,0–95,1 % – die Zweige schwanken zwischen Läufen um ca. 0,1 Punkte). Ursprünglich 80 % / 70 % (Eigentümer, 2026-09-26).
- **Ratsche:** Die Mindestwerte werden nur angehoben, nie gesenkt – wie der Warnungs-Bestand. Steigt die Abdeckung dauerhaft, wird der Wert im selben Commit nachgezogen; ein Rückgang unter den Wert färbt die CI rot und wird mit Tests behoben, nicht mit einer niedrigeren Schwelle.
- **Kritische Pfade (höhere Anforderung):** Kontext-Zusammenstellung und Kanon-Verwaltung 90 % Lines – dort entstehen Kanon-Widersprüche und Kosten (FR-010, FR-011). CI-Schritt „Coverage kritischer Pfade" greift, sobald `src/skriptorium/canon` bzw. `context` existiert.
- **Ausnahmen:** keine

### Commit-Lint

- **Tool:** nicht aktiv, Begründung: Commit-Format nach `CLAUDE.md` Abschnitt 11 wird von der KI eingehalten; ein zusätzliches Werkzeug bringt bei einem einzelnen Beitragenden keinen Mehrwert.

### Editor-Integration (empfohlen, nicht erzwungen)

- **EditorConfig:** `.editorconfig` im Repo-Root (LF, UTF-8, Einrückung 4 Leerzeichen für Python, 2 für TypeScript)

<!-- ANCHOR:betrieb-und-deployment -->
## 8. Betrieb und Deployment

- **Deployment-Ziel:** kleiner gemieteter Server (VPS), öffentlich erreichbar mit Passwortschutz (Eigentümer, 2026-09-26); vorhandener VPS des Eigentümers bei netcup (ADR-025, 2026-09-27); Ubuntu 24.04.5 LTS, x86_64, 4 Kerne, 7,8 GB RAM, 251 GB Platte (SSH-Abfrage 2026-09-27); der VPS wird bereits für andere Dienste genutzt (2,4 GB RAM und 39 GB Platte belegt) – für die Härtung in 4.2 zu berücksichtigen; Tarif und Preis nicht Sache des Projekts (Eigentümer, 2026-09-27); Einpassung als Container hinter dem vorhandenen Reverse Proxy (seit 2026-12-04 Traefik im Pangolin-Stack des Eigentümers, festgestellt 2026-12-08, ADR-128; ADR-027, Bestand: `docs/research/vps-bestand.md`). Server-Details (Namen, Ports, Adressen) stehen wegen des öffentlichen Repos nur lokal beim Eigentümer
- **CI/CD:** GitHub Actions, `.github/workflows/ci.yml`. Deployment: von Hand durch die KI per SSH, nur auf Anweisung des Eigentümers (ADR-039) – Stand von `main` nach grüner CI als Archiv übertragen, Image auf dem VPS bauen, starten, Gesundheitsprüfung; Ablauf und Rückweg in `docs/onboarding-runbook.md` Abschnitt 7. Kein Deployment-Workflow
- **Umgebungen:** lokal (macOS des Eigentümers, Coding-Agent; zuvor Cloud-Session) → Produktion (VPS)
- **Monitoring:** keine Erreichbarkeits-Überwachung (ADR-034; die vorhandene Überwachung auf dem VPS hat eine andere Aufgabe) – Ausfälle bemerkt der Eigentümer beim Öffnen; Gesundheitsprüfung des Containers (`healthy`); Kosten je Monat in der Oberfläche
- **Server-Prozess:** genau ein uvicorn-Prozess im Container (`Dockerfile`, ADR-029) hinter dem Reverse Proxy auf demselben Host, `--no-access-log`, `FORWARDED_ALLOW_IPS` nur für das eigene Netz zwischen Proxy und Skriptorium (ADR-030) – Sitzungen und Sperre nach Fehlversuchen liegen im Speicher (ADR-017, Sicherheitsprüfung 2.6). Installiert 2026-09-28, von außen erreichbar seit 2026-09-30 (4.7): Router am Proxy mit HTTPS und `frame-ancestors 'none'`, kein veröffentlichter Port
- **Logging-Level Default:** `INFO` im Betrieb, `DEBUG` nur lokal; keine Inhalte aus Welten oder Manuskripten (Abschnitt 6)
- **Vertretung:** Verzicht – niemand; Stillstand ist zulässig, Daten bleiben in den Sicherungen (Eigentümer, 2026-09-26; ADR-008 mit benanntem Restrisiko)
- **Notfall-Handbuch:** `docs/onboarding-runbook.md` Abschnitt 7 „Notfall“ (Schritt 4.4, 2026-09-30; vom Eigentümer ohne KI geübt); konkrete Server-Werte in einer lokalen Notiz beim Eigentümer
- **KI im Betrieb:** Coding-Agent über Claude-Abo Max 5x des Eigentümers; Wochenlimit mit Zurücksetzung sonntags 10:00 (MESZ) plus 5-Stunden-Limit. Rückfallweg ohne KI: Das Skriptorium läuft ohne den Coding-Agent weiter; Neustart und Wiederherstellung nach Notfall-Handbuch. Die KI-Anbieter im Produkt (OpenRouter) sind davon getrennt und über den Kostenrahmen begrenzt.
- **Zugriff der KI auf die Produktion:** per SSH von der macOS-Umgebung aus (ADR-025) mit dem vorhandenen Administrator-Zugang, technisch nicht beschränkt (ADR-037, Entscheidung des Eigentümers 2026-09-30, Restrisiko dort benannt); es gelten die Regeln aus `CLAUDE.md` (keine Secret-Werte in der Ausgabe, Stopp vor destruktiven Eingriffen, Freigabe nach Abschnitt 4)
- **Unbeaufsichtigtes Handeln der KI:** nein
- **Sicherung:** Duplicati auf dem VPS, täglich 05:00, Datenverzeichnis ohne Index nach MEGA S4 (ADR-036); Wiederherstellung erprobt 2026-09-30 (`docs/onboarding-runbook.md` Abschnitt 7). Secrets dazu: S4-Schlüssel des Sicherungs-Benutzers (Ablage: verschlüsselt in der Duplicati-Konfiguration auf dem VPS; Ablage außerhalb des Servers **offen** – der Eigentümer hat noch keinen Passwort-Manager, Stand 2026-09-30, D.11 (ADR-038); Rotation: in Mega neuen Schlüssel für den Benutzer anlegen, im Duplicati-Auftrag eintragen, Verbindung testen, alten Schlüssel löschen) und Duplicati-Passphrase (Ablage: im Auftrag auf dem VPS; außerhalb des Servers **offen**, empfohlen Passwort-Manager plus Papier, D.11 (ADR-038); Wechsel nur mit neuem Sicherungssatz). Die KI hat keinen der Werte gesehen

### Ablaufdaten-Register

| Was | Ablauf / Lebensende | Vorlauf | Quelle | Fahrplan-Schritt |
|---|---|---|---|---|
| Node.js 26 LTS (nur Build, seit 2026-11-05, ADR-112) | 2029-04-30 | 6 Monate | Node-Release-Plan `schedule.json` | – (Schritt bei Erreichen des Vorlaufs 2028-10-30 anlegen: Wechsel auf Node 28 LTS, dessen Mindestreife etwa 2028-10) |
| Python 3.14 | 2030-10 | 6 Monate | PEP 745 | – (Vorlauf nach Projektdauer) |
| httpx 0.28 – Python 3.14 nicht offiziell deklariert, Pflege schwach | aufgelöst 2026-12-08: durch httpx2 ersetzt (ADR-127) | – | PyPI | D.3 – erledigt 2026-12-08 |
| TypeScript 7 – neue Linie, mindestreif 2027-01-08; typescript-eslint 8.75.0 verlangt `typescript <6.1` (Vorprüfung 2026-12-08) | Nachprüfung 2027-01-08 | – | npm-Registry | D.2 |
| Starlette-Abkündigung httpx im TestClient; httpx2 mindestreif | umgestellt 2026-12-08 (ADR-127) | – | Starlette 1.7.0, PyPI httpx2 | D.5 – in Arbeit (Einspielen offen) |
| mypy 2 – Linie gewählt, 2.4.1 | erledigt 2026-12-08 (ADR-127) | – | PyPI | D.5 |
| jsdom 30 – neue Linie, noch nicht reif (ADR-019) | Nachprüfung 2027-01-27 | – | npm-Registry | D.2 (mit erledigen) |
| vitest 5 – neue Linie, noch nicht reif | Nachprüfung 2027-03-03 | – | npm-Registry (ADR-015) | D.2 (mit erledigen) |
| Reverse Proxy auf dem VPS: Traefik 3.7.20 im Pangolin-Stack des Eigentümers (seit 2026-12-04, festgestellt 2026-12-08, ADR-128; vorher 3.7.13, ADR-033); 3.7 ohne aktive Pflege seit 2026-11-23, Sicherheitsupdates ohne Enddatum; 3.8 mindestreif erst 2027-05-23 | Nachprüfung 2027-02-01 | – | doc.traefik.io, Release-Tabelle (abgerufen 2026-12-08); Sicherheitsmeldungen Traefik-Forum | D.31 (D.9 erledigt 2026-12-08) |
| React Router 7 – Linie 8 mindestreif, v7 vermutlich bis zu v9 (ca. Mai 2027) gepflegt | 2026-12-17 | – | npm-Registry; remix.run-Blog (ADR-046) | D.15 – Wechsel auf Linie 8 |
| GitHub-Runner `ubuntu-latest` → Ubuntu 26 | umgestellt, alle vier Jobs grün auf `ubuntu-26.04` (2026-10-21) | – | Lauf zu PR #184; actions/runner-images#14748 | D.19 – erledigt 2026-10-21 |
| Wochenkontingent der KI | wöchentlich, So 10:00 (MESZ) | – | Sitzungsabfrage 2026-09-26 | – |

### Kosten

- **Kostenrahmen:** bis 50 € monatlich für KI-Anfragen und Hosting zusammen (Eigentümer, 2026-09-26; BDR-001). Das Abo für den Coding-Agent ist nicht Teil dieses Rahmens.
- **Kostenregister:** in dieser Tabelle

| Posten | Art (laufend / einmalig / KI-Verbrauch) | Betrag je Monat | Stand vom | Entscheidung nötig ab |
|---|---|---|---|---|
| KI-Anfragen über OpenRouter | KI-Verbrauch | gemessen Oktober 2026: 1.094 Anfragen, 38,31 $ (Verbrauchsdateien, 2026-11-05; ursprüngliche Schätzung 400 Anfragen, 6–36 $ – `docs/architecture.md` Abschnitt 6); gemessen in 1.1 (Testwelt, bis 17.600 Token): Startmodell grok-4.7 ca. 12 $ je Monat, hochgerechnet auf die Obergrenze 30.000 Token ca. 21 $ (ADR-010, `docs/research/modell-eignungstest.md`) | 2026-09-26 | Summe über 50 € |
| Bilder über Runware (entfernt, ADR-129) | KI-Verbrauch | keiner mehr seit 2026-12-08; Restguthaben beim Eigentümer (Stand 2026-11-07: 21,07 $, seitdem Proben) | 2026-12-08 | – |
| Hosting | laufend | vorhandener netcup-VPS (ADR-025), mitgenutzt; kein Betrag – laut Eigentümer nicht Sache des Projekts | 2026-09-27 | – |
| Sicherungsziel MEGA S4 | laufend | vorhandener Mega-Tarif des Eigentümers mit S4 (ADR-036); kein zusätzlicher Betrag | 2026-09-30 | – |

<!-- ANCHOR:entscheidungsbefugnisse -->
## 9. Entscheidungsbefugnisse

- **Freigabe-Entscheidungen trifft:** der Repo-Eigentümer (Paddel87).
- **Kommunikationskanal für Freigaben:** direkt im Chat mit dem Coding-Agent; Ergebnis als ADR in `docs/decisions.md`.
- **Form von Rückfragen:** Jede Rückfrage an den Eigentümer – auch Freigaben nach `CLAUDE.md` Abschnitt 4 – kommt mit Antworten zum Antippen (Auswahlfrage des Werkzeugs, Empfehlung zuerst); der ausführliche Block steht davor im Text. Fragen nur als Text sind unzulässig, wo das Werkzeug Auswahlfragen anbietet (Eigentümer, 2026-10-10).
- **Reaktionszeit-Erwartung:** asynchron, keine harte Antwortzeit.

<!-- ANCHOR:repository-regeln -->
## 10. Repository-Regeln

- **Hauptbranch:** `main`
- **Push-Regel:** Änderungen laufen über Pull Requests; nie direkt auf `main`.
- **Schutzregeln:** auf GitHub durchgesetzt seit 2026-09-28 (ADR-028): Force-Push und Löschen von `main` gesperrt, auch für Admins; Merge nur per Pull Request mit grünen Pflicht-Checks (Pre-Commit, Python, TypeScript, End-to-End). Admins (Eigentümer und damit auch der Coding-Agent) können Pull Request und Checks im Notfall umgehen; der Coding-Agent tut das nie. Wer einen CI-Job umbenennt, zieht den Pflicht-Check im selben Pull Request nach.

### Branch-Konvention

Festgelegt 2026-09-26 auf Wunsch des Eigentümers; ergänzt `CLAUDE.md` Abschnitt 11 (Commit-Format, Grundtypen `feat/`, `fix/`, `refactor/`).

- **Form:** `<typ>/<fahrplan-id>-<kurztitel>` – Kleinbuchstaben, Wörter mit Bindestrich, Umlaute transliteriert (`ae`/`oe`/`ue`/`ss`), höchstens ca. 40 Zeichen. Beispiele: `feat/2.3-kanon-eintraege`, `fix/3.1-stream-abbruch`, `spike/1.3-httpx-python-314`.
- **Typen:**

| Typ | Wofür | Commit-Bereich (Beispiel) |
|---|---|---|
| `feat/` | neue Funktion aus einem UMSETZUNG-Schritt | Modulname, z. B. `canon:` |
| `fix/` | Fehlerbehebung ohne neue Funktion | Modulname |
| `refactor/` | Umbau innerhalb eines Moduls ohne Verhaltensänderung | Modulname |
| `spike/` | Erkundung mit Wegwerf-Code (ERKUNDUNG-Schritte) | `spike:` |
| `docs/` | nur Dokumentation | `docs:` |
| `ci/` | Pipeline, Pre-Commit, Werkzeug-Konfiguration (freigabepflichtig nach `CLAUDE.md` Abschnitt 4, Kategorie 7) | `ci:` |
| `deps/` | Abhängigkeiten aktualisieren (Regel-001) | `deps:` |
| `chore/` | Aufräumen ohne fachliche Wirkung | `chore:` |
| `hotfix/` | nur nach dem ersten öffentlichen Deployment (Schritt 4.7): dringender Fix für den laufenden Betrieb | Modulname |

- **Cloud-Sessions des Coding-Agents:** Das Werkzeug vergibt den Branch-Namen selbst (`claude/<name>`), und der Agent darf nur auf diesen Branch pushen. Dort trägt der **Titel des Pull Requests** den Typ: `<typ>(<fahrplan-id>): <titel>`, z. B. `feat(2.3): Welten und Kanon-Einträge anlegen`. Wer eine Session startet und den Branch-Namen wählen kann, nutzt die Form oben.
- **Umfang:** ein Branch = ein Pull Request = ein Fahrplan-Schritt oder ein zusammenhängendes Bündel mit genannten Schritt-IDs. Commit-Bereiche sind die Modulnamen (`canon`, `manuscript`, `context`, `ai_gateway`, `storage`, `api`, `ui`) oder `docs`, `spike`, `ci`, `deps`, `chore`.
- **Lebensdauer:** Branches werden nach dem Merge gelöscht; außer `main` gibt es keine dauerhaften Branches.
- **Merge:** Merge-Commit, kein Squash – die atomaren Commits mit Fahrplan-Referenz (`CLAUDE.md` Abschnitt 11) bleiben in der Historie erhalten (bisherige Praxis bei PR #1 und #2).

<!-- ANCHOR:offene-grundsatzfragen -->
## 11. Offene Grundsatzfragen

- keine (Stand 2026-09-26; Codesprache und Projektlizenz entschieden)

<!-- ANCHOR:glossar -->
## 12. Glossar (projektspezifische Begriffe)

- **Welt:** eigenständiges fiktionales Universum mit eigenem Kanon; Welten sind voneinander getrennt.
- **Kanon:** verbindliches Wissen einer Welt – Figuren, Orte und Geografie, Gegenstände, Zeitlinie, Regeln, Kultur.
- **Kanon-Eintrag:** ein einzelnes Element des Kanons (z. B. die Figur „Kael").
- **Geschichte:** Text einer Welt in der Form Roman (mit Kapiteln), Kurzgeschichte oder Fragment.
- **Manuskript:** der fortlaufende Text einer Geschichte, entstanden im Wechsel von Autor und KI.
- **@-Verweis:** gezieltes Ansprechen eines Kanon-Eintrags durch vorangestelltes `@` (z. B. `@Kael`).
- **Figuren-Schreibweise:** Arbeitsweise, bei der der Autor eine oder mehrere Figuren führt (oft eine Ich-Figur) und die KI Welt und übrige Figuren (FR-012).
- **Gast-Figur:** Figur aus einer anderen Welt, die in einer Geschichte auftritt; die Verbindung gilt nur für diese Geschichte (FR-017).
- **Referenzgeschichte:** bisher längste Geschichte des Autors (500.000–700.000 Token Chatverlauf); Maßstab für Kontext- und Kostenziele.
- **Kontext-Zusammenstellung:** Auswahl von Kanon-Ausschnitt und Handlungsstand, die einer KI-Anfrage mitgegeben wird.
