/**
 * A run of "Chats auslesen" (step 11.19, ADR-130) outside the component: it goes on while the
 * author is on another page, e.g. after swiping back by mistake (owner, 2026-12-09), and the
 * import page shows it again on return. Only in the memory of the tab – nothing is written to
 * the device (ADR-048); closing or reloading the tab during a run asks first.
 */
import {
  api,
  CATEGORIES,
  describeError,
  type ChatAnswer,
  type ChatSections,
  type ProposalGroup,
} from "../api";
import { base64 } from "../files";
import { costText, type Run, type Step } from "./ChatProgress";

/** A chat of one of the chosen files; `key` tells chats of different files apart. */
export interface LoadedChat {
  key: string;
  file: string;
  chat: ChatSections;
}

export interface ChatRunState {
  chats: LoadedChat[];
  chosen: string[];
  notes: string[];
  /** Whether the system messages of the chats are read along (owner, 2026-12-24). */
  withSystem: boolean;
  run: Run | null;
  busy: boolean;
  error: string | null;
  /** The result of a finished run until the import page has taken it. */
  result: { markdown: string; note: string } | null;
}

/** Failures after which the fallback model gets the same request once. */
const REFUSALS: readonly string[] = ["abgelehnt", "ohne_ergebnis"];

/** Why a request failed, in words for the author. */
const FAILURES: Record<string, string> = {
  zu_viele_anfragen:
    "Der Anbieter meldet zu viele Anfragen. Später weitermachen.",
  abgelehnt: "Der Anbieter hat die Anfrage abgelehnt.",
  ohne_ergebnis:
    "Das Modell hat kein Ergebnis geliefert, meist eine Ablehnung in Worten.",
};

const EMPTY: ChatRunState = {
  chats: [],
  chosen: [],
  notes: [],
  withSystem: false,
  run: null,
  busy: false,
  error: null,
  result: null,
};

/** The models of a run: the main one and the one for refused requests (`""`: none). */
export interface RunModels {
  model: string;
  fallback: string;
}

export class ChatRunner {
  private state: ChatRunState = EMPTY;
  private readonly listeners = new Set<() => void>();
  private stopped = false;

  constructor(private readonly world: string) {}

  readonly get = (): ChatRunState => this.state;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private set(changes: Partial<ChatRunState>) {
    this.state = { ...this.state, ...changes };
    for (const listener of this.listeners) {
      listener();
    }
  }

  private show(run: Run) {
    this.set({ run });
  }

  async addFiles(files: File[]) {
    this.set({ error: null });
    for (const file of files) {
      try {
        const list = await api.readTypingMind(this.world, await base64(file));
        const prefix = `${file.name}#${String(Date.now())}`;
        const loaded = list.chats.map((chat) => ({
          key: `${prefix}/${chat.id}`,
          file: file.name,
          chat,
        }));
        this.set({
          chats: [...this.state.chats, ...loaded],
          chosen: [...this.state.chosen, ...loaded.map((item) => item.key)],
          notes: [
            ...this.state.notes,
            ...list.not_taken_over.map((note) => `${file.name}: ${note}`),
          ],
        });
      } catch (reason: unknown) {
        this.set({ error: `${file.name}: ${describeError(reason)}` });
      }
    }
  }

  toggle(key: string, on: boolean) {
    const before = this.state.chosen;
    this.set({
      chosen: on ? [...before, key] : before.filter((item) => item !== key),
    });
  }

  setWithSystem(on: boolean) {
    this.set({ withSystem: on });
  }

  fail(error: string) {
    this.set({ error });
  }

  stop() {
    this.stopped = true;
  }

  private stopRequested(): boolean {
    return this.stopped;
  }

  /**
   * Go on after the section or entry the run stopped at, without it (owner, 2026-12-09): a
   * skipped section gives no findings; a skipped entry goes unmerged into the preview, which
   * shows its versions as double, without the stored text.
   */
  async skip(from: Run, models: RunModels) {
    if (from.groups === null) {
      const step = from.steps[from.read];
      await this.go(
        {
          ...from,
          read: from.read + 1,
          skipped:
            step === undefined
              ? from.skipped
              : [
                  ...from.skipped,
                  `„${step.title}“, Abschnitt ${String(step.part)} von ${String(step.parts)}`,
                ],
        },
        models,
      );
      return;
    }
    const group = from.groups[from.merged.length];
    if (group === undefined) {
      await this.go(from, models);
      return;
    }
    const versions =
      group.existing === null ? group.versions : group.versions.slice(1);
    const heading =
      CATEGORIES.find((category) => category.id === group.category)?.plural ??
      "Ohne Kategorie";
    await this.go(
      {
        ...from,
        merged: [...from.merged, `# ${heading}\n\n${versions.join("\n\n")}`],
        skipped: [...from.skipped, group.name],
      },
      models,
    );
  }

  /** Forget the finished run; the chats stay for another one. */
  reset() {
    this.set({ run: null, error: null });
  }

  /** The result of a finished run, once; `null` if there is none or it was taken. */
  takeResult(): { markdown: string; note: string } | null {
    const { result } = this.state;
    if (result !== null) {
      this.set({ result: null });
    }
    return result;
  }

  async start(models: RunModels) {
    const selected = this.state.chats.filter((loaded) =>
      this.state.chosen.includes(loaded.key),
    );
    const steps: Step[] = selected.flatMap((loaded) => {
      const parts = runSections(loaded, this.state.withSystem);
      return parts.map((section, index) => ({
        section,
        title: loaded.chat.title,
        part: index + 1,
        parts: parts.length,
      }));
    });
    await this.go(
      {
        chats: selected.length,
        steps,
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
      },
      models,
    );
  }

  /** Read the remaining sections, then group and merge; stops on request or failure. */
  async go(from: Run, models: RunModels) {
    this.stopped = false;
    this.set({ busy: true, error: null });
    let state: Run = { ...from, phase: "lesen" };
    try {
      while (!state.skipRest && state.read < state.steps.length) {
        const step = state.steps[state.read];
        if (this.stopRequested() || step === undefined) {
          state = { ...state, phase: "angehalten" };
          return;
        }
        const order = {
          section: step.section,
          number: state.read + 1,
          total: state.steps.length,
          title: step.title,
          found: state.found,
        };
        const asked = await this.ask(
          state,
          models,
          `„${step.title}“, Abschnitt ${String(step.part)} von ${String(step.parts)}`,
          (model) => api.readChatSection(this.world, { ...order, model }),
        );
        state = asked.run;
        if (asked.answer.failure !== null) {
          this.set({ error: failureText(asked.answer.failure, asked.retried) });
          state = { ...state, phase: "angehalten" };
          return;
        }
        const { proposals } = asked.answer;
        state = {
          ...state,
          read: state.read + 1,
          readTimes: [...state.readTimes, asked.took],
          proposals: proposals
            ? [...state.proposals, proposals]
            : state.proposals,
          found: [...state.found, ...names(proposals)],
        };
        this.show(state);
      }
      state = await this.merge(state, models);
    } catch (reason: unknown) {
      this.set({ error: describeError(reason) });
      state = {
        ...finished(this.state.run ?? state).run,
        retrying: null,
        phase: "angehalten",
      };
    } finally {
      this.set({ run: state, busy: false });
    }
  }

  /** Group the findings and merge each group; the run so far, finished or stopped. */
  private async merge(from: Run, models: RunModels): Promise<Run> {
    let state: Run = from;
    if (state.groups === null) {
      state = { ...state, phase: "pruefen" };
      this.show(state);
      const grouped = await api.groupChatProposals(this.world, state.proposals);
      state = { ...state, groups: grouped.groups, ready: grouped.ready };
    }
    state = { ...state, phase: "zusammenfuehren" };
    this.show(state);
    const groups = state.groups ?? [];
    while (state.merged.length < groups.length) {
      const group: ProposalGroup | undefined = groups[state.merged.length];
      if (this.stopRequested() || group === undefined) {
        return { ...state, phase: "angehalten" };
      }
      const asked = await this.ask(
        state,
        models,
        `Eintrag „${group.name}“`,
        (model) => api.mergeChatEntry(this.world, group, model),
      );
      state = asked.run;
      if (asked.answer.failure !== null) {
        this.set({ error: failureText(asked.answer.failure, asked.retried) });
        return { ...state, phase: "angehalten" };
      }
      state = {
        ...state,
        merged: [...state.merged, asked.answer.proposals],
        mergeTimes: [...state.mergeTimes, asked.took],
      };
      this.show(state);
    }
    const done: Run = { ...state, phase: "fertig" };
    this.set({
      result: { markdown: resultMarkdown(done), note: summary(done) },
    });
    return done;
  }

  /**
   * One request with the main model; if the model refuses, the same request once with the
   * fallback model (owner, 2026-12-09) – the next request starts with the main model again.
   */
  private async ask(
    from: Run,
    models: RunModels,
    label: string,
    send: (model: string) => Promise<ChatAnswer>,
  ): Promise<{ run: Run; answer: ChatAnswer; took: number; retried: boolean }> {
    let state = this.begin(from);
    let answer = await send(models.model);
    let done = finished(state);
    state = counted(done.run, answer);
    const refused =
      answer.failure !== null && REFUSALS.includes(answer.failure);
    if (
      !refused ||
      models.fallback === "" ||
      models.fallback === models.model
    ) {
      return { run: state, answer, took: done.took, retried: false };
    }
    state = this.begin({ ...state, retrying: models.fallback });
    answer = await send(models.fallback);
    done = finished(state);
    state = counted({ ...done.run, retrying: null }, answer);
    if (answer.failure === null) {
      state = { ...state, fallbacks: [...state.fallbacks, label] };
    }
    return { run: state, answer, took: done.took, retried: true };
  }

  /** Show `state` with the request that starts now. */
  private begin(state: Run): Run {
    const next = { ...state, since: Date.now() };
    this.show(next);
    return next;
  }
}

const runners = new Map<string, ChatRunner>();

/** The run of `world`, the same one on every visit of its import page. */
export function runnerFor(world: string): ChatRunner {
  let runner = runners.get(world);
  if (runner === undefined) {
    runner = new ChatRunner(world);
    runners.set(world, runner);
  }
  return runner;
}

/** Whether a run is going on in any world. */
export function anyRunning(): boolean {
  return [...runners.values()].some((runner) => runner.get().busy);
}

/** Forget all runs (tests). */
export function forgetRuns() {
  runners.clear();
}

/** Ask before closing or reloading the tab while a run goes on. */
export function guardUnload(event: BeforeUnloadEvent) {
  if (anyRunning()) {
    event.preventDefault();
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", guardUnload);
}

/** The sections of a chat for a run: its system messages first if they are read along. */
export function runSections(loaded: LoadedChat, withSystem: boolean): string[] {
  return withSystem
    ? [...loaded.chat.system_sections, ...loaded.chat.sections]
    : loaded.chat.sections;
}

/** How long the request just answered took; the run counts it as worked time. */
function finished(state: Run): { took: number; run: Run } {
  const took = state.since === null ? 0 : Date.now() - state.since;
  return {
    took,
    run: { ...state, since: null, worked: state.worked + took },
  };
}

function counted(run: Run, answer: ChatAnswer): Run {
  return {
    ...run,
    cost: run.cost + (answer.cost_usd ?? 0),
    costKnown: run.costKnown && answer.cost_usd !== null,
  };
}

function failureText(kind: string, retried: boolean): string {
  const text =
    FAILURES[kind] ??
    `Eine Anfrage ist gescheitert (${kind}). Die bisherigen Funde bleiben.`;
  return retried
    ? `${text} Auch das Ausweichmodell hat nicht geliefert.`
    : text;
}

/** Names of the proposed entries: the level-2 headings, for the next requests. */
function names(proposals: string): string[] {
  return proposals
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => line.slice(3).trim())
    .filter((name) => name !== "");
}

function resultMarkdown(run: Run): string {
  return [run.ready, ...run.merged]
    .map((text) => text.trim())
    .filter((text) => text !== "")
    .join("\n\n");
}

function summary(run: Run): string {
  const groups = run.groups ?? [];
  const merged = groups.filter((group) => !run.skipped.includes(group.name));
  const stored = merged.filter((group) => group.existing !== null).length;
  const fallback =
    run.fallbacks.length === 0
      ? ""
      : ` ${String(run.fallbacks.length)} mit dem Ausweichmodell.`;
  const skipped =
    run.skipped.length === 0
      ? ""
      : ` ${String(run.skipped.length)} übersprungen.`;
  return (
    `Aus ${String(run.chats)} ${run.chats === 1 ? "Chat" : "Chats"} ausgelesen: ` +
    `${String(merged.length - stored)} aus mehreren Abschnitten zusammengeführt, ` +
    `${String(stored)} mit einem vorhandenen Eintrag zusammengeführt. Kosten ${costText(run)}.` +
    fallback +
    skipped
  );
}
