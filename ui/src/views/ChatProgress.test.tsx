import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProposalGroup } from "../api";
import { ChatProgress, clock, type Run } from "./ChatProgress";

const NOW = 1_000_000;

function run(changes: Partial<Run> = {}): Run {
  return {
    chats: 2,
    steps: [
      { section: "a", title: "Die Salzinseln", part: 1, parts: 2 },
      { section: "b", title: "Die Salzinseln", part: 2, parts: 2 },
      { section: "c", title: "Der Leuchtturm", part: 1, parts: 2 },
      { section: "d", title: "Der Leuchtturm", part: 2, parts: 2 },
    ],
    read: 0,
    skipRest: false,
    proposals: [],
    found: [],
    cost: 0,
    costKnown: true,
    groups: null,
    ready: "",
    merged: [],
    phase: "lesen",
    readTimes: [],
    mergeTimes: [],
    since: null,
    worked: 0,
    retrying: null,
    fallbacks: [],
    skipped: [],
    ...changes,
  };
}

function group(name: string, existing: string | null = null): ProposalGroup {
  return {
    name,
    category: "figur",
    existing,
    versions: [`## ${name}`, `## ${name}`, `## ${name}`],
  };
}

function shown(value: Run): string {
  const { container } = render(<ChatProgress run={value} now={NOW} />);
  return container.textContent;
}

describe("ChatProgress", () => {
  it("names the section that runs, what follows and the time left", () => {
    const text = shown(
      run({
        read: 1,
        since: NOW - 41_000,
        found: ["Tilde Marr", "Kael"],
        readTimes: [48_000],
        cost: 0.04,
      }),
    );
    expect(text).toContain(
      "Liest gerade: „Die Salzinseln“, Abschnitt 2 von 2 · läuft seit 0:41",
    );
    expect(text).toContain("Danach: „Der Leuchtturm“, 2 Abschnitte");
    expect(text).toContain(
      "Bisher 0,04 $ · 2 Funde · Ø 48 s je Anfrage · Auslesen noch etwa 2 Min.",
    );
  });

  it("goes on to checking after the last section and shows no time without data", () => {
    const text = shown(run({ read: 3, since: NOW }));
    expect(text).toContain("Danach: Doppelungen prüfen");
    expect(text).not.toContain("je Anfrage");
  });

  it("shows checking while the proposals are grouped", () => {
    const { container } = render(
      <ChatProgress run={run({ read: 4, phase: "pruefen" })} now={NOW} />,
    );
    const now = container.querySelector(".chat-step.now");
    expect(now?.textContent).toBe("3Doppelungen prüfen");
  });

  it("names the entry being merged, its versions and the rest", () => {
    const text = shown(
      run({
        read: 4,
        phase: "zusammenfuehren",
        ready: "# Orte\n\n## Riff\n\n## Weißes Auge",
        groups: [
          group("Tilde Marr", "tilde-marr"),
          group("Kael"),
          group("Salzgebot"),
          group("Ufer"),
          group("Hafen"),
          group("Moor"),
        ],
        merged: ["# Figuren\n\n## Tilde Marr"],
        mergeTimes: [20_000],
        since: NOW - 12_000,
      }),
    );
    expect(text).toContain(
      "2 Einträge ohne Doppelung · 6 zum Zusammenführen, davon 1 schon im Kanon",
    );
    expect(text).toContain(
      "Führt gerade zusammen: „Kael“ (3 Fassungen) · läuft seit 0:12",
    );
    expect(text).toContain("Noch: Salzgebot, Ufer, Hafen und 1 weitere");
    expect(text).toContain("1 von 6");
    expect(text).toContain("Zusammenführen noch etwa 2 Min.");
  });

  it("counts the stored entry apart and keeps nothing doubled apart", () => {
    expect(
      shown(
        run({
          read: 4,
          phase: "zusammenfuehren",
          groups: [group("Tilde Marr", "tilde-marr")],
          since: NOW,
        }),
      ),
    ).toContain("(2 Fassungen + Eintrag im Kanon)");
    expect(
      shown(run({ read: 4, phase: "zusammenfuehren", groups: [] })),
    ).toContain("nichts doppelt");
  });

  it("tells a stop before anything was found and leaves the time out", () => {
    const text = shown(
      run({ phase: "angehalten", readTimes: [30_000], read: 0 }),
    );
    expect(text).toContain(
      "Angehalten vor „Die Salzinseln“, Abschnitt 1 von 2. Bisher nichts gefunden.",
    );
    expect(text).not.toContain("je Anfrage");
    expect(
      shown(run({ phase: "angehalten", read: 1, found: ["A", "B"] })),
    ).toContain("Die 2 Funde bleiben.");
  });

  it("marks checking as stopped when grouping failed", () => {
    const { container } = render(
      <ChatProgress
        run={run({ phase: "angehalten", skipRest: true, read: 2 })}
        now={NOW}
      />,
    );
    expect(container.querySelector(".chat-step.stopped")?.textContent).toBe(
      "■Doppelungen prüfenAngehalten. Bisher nichts gefunden.",
    );
  });

  it("names the fallback model while it retries a refused request", () => {
    expect(
      shown(run({ read: 1, since: NOW, retrying: "qwen/qwen3.8" })),
    ).toContain(
      "Abgelehnt – Ausweichmodell qwen/qwen3.8 liest: „Die Salzinseln“",
    );
    expect(
      shown(
        run({
          read: 4,
          phase: "zusammenfuehren",
          groups: [group("Kael")],
          since: NOW,
          retrying: "qwen/qwen3.8",
        }),
      ),
    ).toContain(
      "Abgelehnt – Ausweichmodell qwen/qwen3.8 führt zusammen: „Kael“",
    );
  });

  it("lists what the fallback model delivered", () => {
    const text = shown(
      run({
        read: 4,
        phase: "fertig",
        ready: "# Orte\n\n## Riff",
        groups: [],
        fallbacks: ["a", "b", "c", "d", "e", "f", "g"],
      }),
    );
    expect(text).toContain("Mit Ausweichmodell: a; b; c; d; e und 2 weitere");
  });

  it("sums up a finished run without totals", () => {
    const text = shown(
      run({
        read: 4,
        phase: "fertig",
        ready: "# Orte\n\n## Riff",
        groups: [group("Kael")],
        merged: ["# Figuren\n\n## Kael"],
        cost: 0.11,
        costKnown: false,
        worked: 440_000,
      }),
    );
    expect(text).toContain(
      "Ergebnis steht unten in der Vorschau2 Einträge · Kosten 0,11 $ (teils unbekannt) · Dauer 7:20",
    );
    expect(text).toContain("Einträge zusammengeführt");
    expect(text).not.toContain("Bisher");
  });

  it("writes minutes and seconds", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(-5)).toBe("0:00");
    expect(clock(65_400)).toBe("1:05");
  });
});
