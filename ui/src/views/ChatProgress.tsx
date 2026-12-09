import { formatCost, type ProposalGroup } from "../api";

/** One request of the run: a section, the title of its chat and its place there. */
export interface Step {
  section: string;
  title: string;
  /** Number of the section within its chat, from 1. */
  part: number;
  /** Sections of the chat. */
  parts: number;
}

/** What the run has found and spent so far; kept when it stops (owner, 2026-12-09). */
export interface Run {
  chats: number;
  steps: Step[];
  /** Sections read so far, in order. */
  read: number;
  /** The author chose to merge what was found without reading the rest. */
  skipRest: boolean;
  proposals: string[];
  found: string[];
  cost: number;
  costKnown: boolean;
  /** Set once the proposals are grouped. */
  groups: ProposalGroup[] | null;
  ready: string;
  merged: string[];
  phase: "lesen" | "pruefen" | "zusammenfuehren" | "angehalten" | "fertig";
  /** Milliseconds of each finished request, for the remaining time. */
  readTimes: number[];
  mergeTimes: number[];
  /** When the request now running started (ms), `null` between requests. */
  since: number | null;
  /** Milliseconds the run has worked so far, without pauses. */
  worked: number;
  /** The fallback model while it repeats a refused request, else `null`. */
  retrying: string | null;
  /** What the fallback model took over (owner, 2026-12-09). */
  fallbacks: string[];
  /** Sections and entries the author skipped after a refusal (owner, 2026-12-09). */
  skipped: string[];
}

type RowState = "done" | "now" | "stopped" | "waiting";

interface Row {
  title: string;
  state: RowState;
  count?: string;
  progress?: { value: number; max: number };
  live?: string;
  details: string[];
}

/**
 * The run in five steps (mockup 11.19b, owner 2026-12-09): what is done, what runs now and
 * since when, what comes next, and roughly how long the current step still takes.
 */
export function ChatProgress({ run, now }: { run: Run; now: number }) {
  const rows = rowsOf(run, now);
  return (
    <div className="chat-progress" role="status">
      <ol className="chat-steps">
        {rows.map((row, index) => (
          <li key={row.title} className={`chat-step ${row.state}`}>
            <span className="chat-step-mark" aria-hidden="true">
              {MARKS[row.state] ?? String(index + 1)}
            </span>
            <div>
              <div className="chat-step-title">
                {row.state === "now" || row.state === "stopped" ? (
                  <strong>{row.title}</strong>
                ) : (
                  row.title
                )}
              </div>
              {row.progress !== undefined && (
                <progress
                  max={row.progress.max}
                  value={row.progress.value}
                  aria-label={row.title}
                />
              )}
              {row.live !== undefined && (
                <div className="chat-live">
                  <span className="spinner" aria-hidden="true" />
                  {row.live}
                </div>
              )}
              {row.details.map((detail) => (
                <div key={detail} className="note">
                  {detail}
                </div>
              ))}
            </div>
            <span className="chat-step-count">{row.count ?? ""}</span>
          </li>
        ))}
      </ol>
      <div className="chat-totals">{totals(run, now).join(" · ")}</div>
    </div>
  );
}

const MARKS: Partial<Record<RowState, string>> = { done: "✓", stopped: "■" };

function rowsOf(run: Run, now: number): Row[] {
  const total = run.steps.length;
  const groups = run.groups;
  const readDone = groups !== null || run.read >= total || run.skipRest;
  const stopped = run.phase === "angehalten";
  const running = run.since === null ? 0 : Math.max(0, now - run.since);
  const files: Row = {
    title: "Dateien gelesen",
    state: "done",
    details: [
      `${count(run.chats, "Chat", "Chats")}, ${count(total, "Abschnitt", "Abschnitte")}`,
    ],
  };
  const reading: Row = {
    title: readDone
      ? "Abschnitte ausgelesen"
      : stopped
        ? "Abschnitte auslesen – angehalten"
        : "Abschnitte auslesen",
    state: readDone ? "done" : stopped ? "stopped" : "now",
    count: `${String(run.read)} von ${String(total)}`,
    progress: readDone ? undefined : { value: run.read, max: total },
    details: [],
  };
  const next = run.steps[run.read];
  if (readDone) {
    reading.details.push(count(run.found.length, "Fund", "Funde"));
  } else if (next !== undefined) {
    const where = `„${next.title}“, Abschnitt ${String(next.part)} von ${String(next.parts)}`;
    if (stopped) {
      reading.details.push(
        `Angehalten vor ${where}. ${keepText(run.found.length)}`,
      );
    } else {
      reading.live =
        (run.retrying === null
          ? "Liest gerade: "
          : `Abgelehnt – Ausweichmodell ${run.retrying} liest: `) +
        `${where} · läuft seit ${clock(running)}`;
      reading.details.push(`Danach: ${afterReading(run)}`);
    }
  }
  const checkState: RowState =
    groups !== null
      ? "done"
      : run.phase === "pruefen"
        ? "now"
        : stopped && readDone
          ? "stopped"
          : "waiting";
  const checking: Row = {
    title: groups !== null ? "Doppelungen geprüft" : "Doppelungen prüfen",
    state: checkState,
    details:
      groups !== null
        ? [checked(run.ready, groups)]
        : checkState === "stopped"
          ? [`Angehalten. ${keepText(run.found.length)}`]
          : checkState === "now"
            ? []
            : ["ohne KI, dauert Sekunden"],
  };
  const done = run.phase === "fertig";
  const merging: Row = {
    title: done ? "Einträge zusammengeführt" : "Einträge zusammenführen",
    state: done
      ? "done"
      : groups === null
        ? "waiting"
        : stopped
          ? "stopped"
          : "now",
    details: [],
  };
  if (groups === null) {
    merging.details.push("Zahl steht nach dem Prüfen fest");
  } else {
    merging.count = `${String(run.merged.length)} von ${String(groups.length)}`;
    const group = groups[run.merged.length];
    if (!done && group !== undefined) {
      merging.progress = { value: run.merged.length, max: groups.length };
      if (stopped) {
        merging.details.push(`Angehalten vor „${group.name}“.`);
      } else {
        merging.live =
          (run.retrying === null
            ? "Führt gerade zusammen: "
            : `Abgelehnt – Ausweichmodell ${run.retrying} führt zusammen: `) +
          `„${group.name}“ (${versions(group)}) · läuft seit ${clock(running)}`;
      }
      const rest = groups.slice(run.merged.length + 1).map((item) => item.name);
      if (rest.length > 0) {
        merging.details.push(`Noch: ${listed(rest)}`);
      }
    } else if (groups.length === 0) {
      merging.details.push("nichts doppelt");
    }
  }
  const preview: Row = done
    ? {
        title: "Ergebnis steht unten in der Vorschau",
        state: "done",
        details: [
          `${count(entries(run), "Eintrag", "Einträge")} · Kosten ${costText(run)}` +
            ` · Dauer ${clock(run.worked)}`,
          ...listLines("Mit Ausweichmodell", run.fallbacks),
          ...listLines("Übersprungen", run.skipped),
        ],
      }
    : { title: "Ergebnis in die Vorschau", state: "waiting", details: [] };
  return [files, reading, checking, merging, preview];
}

function totals(run: Run, now: number): string[] {
  if (run.phase === "fertig") {
    return [];
  }
  const parts = [
    `Bisher ${costText(run)}`,
    count(run.found.length, "Fund", "Funde"),
  ];
  if (run.fallbacks.length > 0) {
    parts.push(`${String(run.fallbacks.length)} mit Ausweichmodell`);
  }
  if (run.skipped.length > 0) {
    parts.push(`${String(run.skipped.length)} übersprungen`);
  }
  const left = remaining(run, now);
  if (left !== null) {
    parts.push(left);
  }
  return parts;
}

/** Average time per request of the current step and what that leaves; `null` without data. */
function remaining(run: Run, now: number): string | null {
  if (run.phase === "angehalten") {
    return null;
  }
  const reading = run.groups === null;
  const times = reading ? run.readTimes : run.mergeTimes;
  if (times.length === 0) {
    return null;
  }
  const average = times.reduce((sum, time) => sum + time, 0) / times.length;
  const open = reading
    ? run.steps.length - run.read
    : (run.groups?.length ?? 0) - run.merged.length;
  const running = run.since === null ? 0 : Math.max(0, now - run.since);
  const left = Math.max(0, open * average - running);
  const what = reading ? "Auslesen" : "Zusammenführen";
  return (
    `Ø ${String(Math.round(average / 1000))} s je Anfrage · ${what} noch etwa ` +
    minutes(left)
  );
}

/** `label: a; b … und n weitere`, nothing for an empty list. */
function listLines(label: string, items: readonly string[]): string[] {
  if (items.length === 0) {
    return [];
  }
  const shown = items.slice(0, 5).join("; ");
  const more =
    items.length > 5 ? ` und ${String(items.length - 5)} weitere` : "";
  return [`${label}: ${shown}${more}`];
}

function afterReading(run: Run): string {
  const current = run.steps[run.read];
  if (current === undefined) {
    return "Doppelungen prüfen";
  }
  const left = current.parts - current.part;
  if (left > 0) {
    return `noch ${count(left, "Abschnitt", "Abschnitte")} in diesem Chat`;
  }
  const following = run.steps[run.read + 1];
  return following === undefined
    ? "Doppelungen prüfen"
    : `„${following.title}“, ${count(following.parts, "Abschnitt", "Abschnitte")}`;
}

function checked(ready: string, groups: ProposalGroup[]): string {
  const single = headings(ready);
  const stored = groups.filter((group) => group.existing !== null).length;
  return (
    `${count(single, "Eintrag", "Einträge")} ohne Doppelung · ` +
    `${String(groups.length)} zum Zusammenführen, davon ${String(stored)} schon im Kanon`
  );
}

function versions(group: ProposalGroup): string {
  const found = group.versions.length - (group.existing === null ? 0 : 1);
  const text = count(found, "Fassung", "Fassungen");
  return group.existing === null ? text : `${text} + Eintrag im Kanon`;
}

function listed(names: string[]): string {
  const shown = names.slice(0, 3).join(", ");
  return names.length > 3
    ? `${shown} und ${String(names.length - 3)} weitere`
    : shown;
}

function keepText(found: number): string {
  return found === 0
    ? "Bisher nichts gefunden."
    : `${found === 1 ? "Der Fund bleibt" : `Die ${String(found)} Funde bleiben`}.`;
}

function entries(run: Run): number {
  return headings([run.ready, ...run.merged].join("\n"));
}

function headings(markdown: string): number {
  return markdown.split("\n").filter((line) => line.startsWith("## ")).length;
}

export function costText(run: Run): string {
  return run.costKnown
    ? formatCost(run.cost)
    : `${formatCost(run.cost)} (teils unbekannt)`;
}

function count(value: number, one: string, many: string): string {
  return `${String(value)} ${value === 1 ? one : many}`;
}

/** Minutes and seconds, as 0:41 or 7:20. */
export function clock(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, "0")}`;
}

function minutes(milliseconds: number): string {
  const value = Math.ceil(milliseconds / 60_000);
  return value <= 1 ? "1 Min." : `${String(value)} Min.`;
}
