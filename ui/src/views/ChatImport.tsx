import { useEffect, useRef, useState } from "react";
import {
  api,
  describeError,
  formatCost,
  type ChatAnswer,
  type ChatEstimate,
  type ChatSections,
} from "../api";
import { base64 } from "../files";
import { ErrorText, Field } from "./Common";
import { ModelManager } from "./ModelManager";
import { ModelSelect } from "./ModelSelect";
import { useModelChoice } from "./useModelChoice";
import { ChatProgress, costText, type Run, type Step } from "./ChatProgress";

/** A chat of one of the chosen files; `key` tells chats of different files apart. */
interface LoadedChat {
  key: string;
  file: string;
  chat: ChatSections;
}

/** Why a request failed, in words for the author. */
const FAILURES: Record<string, string> = {
  zu_viele_anfragen:
    "Der Anbieter meldet zu viele Anfragen. Später weitermachen.",
  abgelehnt: "Der Anbieter hat die Anfrage abgelehnt.",
};

/**
 * Read TypingMind chats as a source of world material (step 11.19, ADR-130): choose files and
 * chats, see requests and cost, read section by section, merge what was found several times
 * or belongs to a stored entry, then hand the Markdown to the import preview. A stopped or
 * failed run keeps its findings and can go on or be merged as it is.
 */
export function ChatImport({
  world,
  onResult,
}: {
  world: string;
  onResult: (markdown: string, note: string) => void;
}) {
  const [chats, setChats] = useState<LoadedChat[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  // The estimate with the choice it was made for, so a stale one is not shown.
  const [estimated, setEstimated] = useState<{
    key: string;
    value: ChatEstimate;
  } | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  // Ticks once a second while a request runs, for "läuft seit" and the remaining time.
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const stopped = useRef(false);
  // The run as last shown, so a request that throws keeps what the run had reached.
  const shown = useRef<Run | null>(null);
  const stopRequested = () => stopped.current;
  const choice = useModelChoice(null, "chatauslese", undefined, "weltenbau");
  const model = choice.chosenModel;
  const selected = chats.filter((loaded) => chosen.includes(loaded.key));
  const sections = selected.flatMap((loaded) => loaded.chat.sections);
  const estimateKey = `${model}|${chosen.join(",")}`;
  const estimate = estimated?.key === estimateKey ? estimated.value : null;

  useEffect(() => {
    const key = `${model}|${chosen.join(",")}`;
    const parts = chats
      .filter((loaded) => chosen.includes(loaded.key))
      .flatMap((loaded) => loaded.chat.sections);
    if (model === "" || parts.length === 0) {
      return;
    }
    let current = true;
    api.estimateChats(world, parts, model).then(
      (result) => {
        if (current) {
          setEstimated({ key, value: result });
        }
      },
      (reason: unknown) => {
        if (current) {
          setError(describeError(reason));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [world, model, chats, chosen]);

  useEffect(() => {
    if (!busy) {
      return;
    }
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [busy]);

  async function addFiles(files: FileList | null) {
    if (files === null) {
      return;
    }
    setError(null);
    for (const file of Array.from(files)) {
      try {
        const list = await api.readTypingMind(world, await base64(file));
        const prefix = `${file.name}#${String(Date.now())}`;
        const loaded = list.chats.map((chat) => ({
          key: `${prefix}/${chat.id}`,
          file: file.name,
          chat,
        }));
        setChats((before) => [...before, ...loaded]);
        setChosen((before) => [...before, ...loaded.map((item) => item.key)]);
        setNotes((before) => [
          ...before,
          ...list.not_taken_over.map((note) => `${file.name}: ${note}`),
        ]);
      } catch (reason: unknown) {
        setError(`${file.name}: ${describeError(reason)}`);
      }
    }
  }

  function toggle(key: string, on: boolean) {
    setChosen((before) =>
      on ? [...before, key] : before.filter((item) => item !== key),
    );
  }

  async function start() {
    const steps: Step[] = selected.flatMap((loaded) =>
      loaded.chat.sections.map((section, index) => ({
        section,
        title: loaded.chat.title,
        part: index + 1,
        parts: loaded.chat.sections.length,
      })),
    );
    await go({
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
    });
  }

  function show(state: Run) {
    shown.current = state;
    setRun(state);
  }

  /** Show `state` with the request that starts now. */
  function begin(state: Run): Run {
    const started = Date.now();
    setNow(started);
    const next = { ...state, since: started };
    show(next);
    return next;
  }

  /** How long the request just answered took; the run counts it as worked time. */
  function finished(state: Run): { took: number; run: Run } {
    const took = state.since === null ? 0 : Date.now() - state.since;
    return {
      took,
      run: { ...state, since: null, worked: state.worked + took },
    };
  }

  /** Read the remaining sections, then group and merge; stops on request or failure. */
  async function go(from: Run) {
    stopped.current = false;
    setBusy(true);
    setError(null);
    let state: Run = { ...from, phase: "lesen" };
    try {
      while (!state.skipRest && state.read < state.steps.length) {
        const step = state.steps[state.read];
        if (stopRequested() || step === undefined) {
          state = { ...state, phase: "angehalten" };
          return;
        }
        state = begin(state);
        const answer = await api.readChatSection(world, {
          section: step.section,
          number: state.read + 1,
          total: state.steps.length,
          title: step.title,
          found: state.found,
          model,
        });
        const read = finished(state);
        state = counted(read.run, answer);
        if (answer.failure !== null) {
          setError(failureText(answer.failure));
          state = { ...state, phase: "angehalten" };
          return;
        }
        state = {
          ...state,
          read: state.read + 1,
          readTimes: [...state.readTimes, read.took],
          proposals: answer.proposals
            ? [...state.proposals, answer.proposals]
            : state.proposals,
          found: [...state.found, ...names(answer.proposals)],
        };
        show(state);
      }
      state = await merge(state);
    } catch (reason: unknown) {
      setError(describeError(reason));
      state = {
        ...finished(shown.current ?? state).run,
        phase: "angehalten",
      };
    } finally {
      show(state);
      setBusy(false);
    }
  }

  /** Group the findings and merge each group; the run so far, finished or stopped. */
  async function merge(from: Run): Promise<Run> {
    let state: Run = from;
    if (state.groups === null) {
      state = { ...state, phase: "pruefen" };
      show(state);
      const grouped = await api.groupChatProposals(world, state.proposals);
      state = { ...state, groups: grouped.groups, ready: grouped.ready };
    }
    state = { ...state, phase: "zusammenfuehren" };
    show(state);
    const groups = state.groups ?? [];
    while (state.merged.length < groups.length) {
      const group = groups[state.merged.length];
      if (stopRequested() || group === undefined) {
        return { ...state, phase: "angehalten" };
      }
      state = begin(state);
      const answer = await api.mergeChatEntry(world, group, model);
      const merged = finished(state);
      state = counted(merged.run, answer);
      if (answer.failure !== null) {
        setError(failureText(answer.failure));
        return { ...state, phase: "angehalten" };
      }
      state = {
        ...state,
        merged: [...state.merged, answer.proposals],
        mergeTimes: [...state.mergeTimes, merged.took],
      };
      show(state);
    }
    const done: Run = { ...state, phase: "fertig" };
    onResult(resultMarkdown(done), summary(done, selected.length));
    return done;
  }

  const total = run?.steps.length ?? 0;

  return (
    <section className="card chat-import">
      <h2>Aus TypingMind-Chats auslesen</h2>
      <Field label="TypingMind-Datei">
        <input
          type="file"
          multiple
          accept=".json,application/json"
          disabled={busy}
          onChange={(event) => {
            void addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </Field>
      <p className="note">
        Export aus TypingMind (Chat → Export → JSON, auch mehrere Chats in einer
        Datei). Weitere Dateien kommen dazu. Die KI zieht Figuren, Orte, Regeln
        usw. heraus und gleicht sie mit dem Kanon ab; die Geschichte selbst wird
        nicht übernommen.
      </p>
      {chats.length > 0 && (
        <fieldset className="chat-list" disabled={busy}>
          <legend>Chats für diesen Lauf (ein gemeinsamer Kanon)</legend>
          {chats.map((loaded) => (
            <label key={loaded.key} className="check">
              <input
                type="checkbox"
                checked={chosen.includes(loaded.key)}
                onChange={(event) => {
                  toggle(loaded.key, event.target.checked);
                }}
              />
              {chatLabel(loaded)}
            </label>
          ))}
        </fieldset>
      )}
      {notes.length > 0 && (
        <div className="import-note" role="status">
          <strong>Nicht übernommen:</strong>
          <ul>
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
      {chats.length > 0 && (
        <div className="controls">
          <ModelSelect
            offered={choice.offered}
            modelList={choice.modelList}
            chosenModel={model}
            onChoose={choice.choose}
            onManage={() => {
              choice.setManaging(true);
            }}
          />
          {estimate !== null && (
            <span className="note" aria-live="polite">
              {estimateText(estimate)}
            </span>
          )}
        </div>
      )}
      {choice.managing && choice.modelList !== undefined && (
        <ModelManager
          list={choice.modelList}
          onChange={choice.setSavedList}
          onClose={() => {
            choice.setManaging(false);
          }}
        />
      )}
      {run !== null && <ChatProgress run={run} now={now} />}
      <ErrorText
        message={
          (chats.length > 0 ? (choice.loadError ?? choice.modelError) : null) ??
          error
        }
      />
      <div className="controls">
        {busy ? (
          <button
            type="button"
            onClick={() => {
              stopped.current = true;
            }}
          >
            Abbrechen
          </button>
        ) : run !== null && run.phase === "angehalten" ? (
          <>
            {run.groups === null && !run.skipRest && run.read < total && (
              <button type="button" onClick={() => void go(run)}>
                Weiterlesen ab Abschnitt {run.read + 1}
              </button>
            )}
            <button
              type="button"
              className="primary"
              onClick={() => void go({ ...run, skipRest: true })}
            >
              {run.groups === null
                ? "Bisherige Funde zusammenführen"
                : "Zusammenführen fortsetzen"}
            </button>
          </>
        ) : run !== null && run.phase === "fertig" ? (
          <button
            type="button"
            onClick={() => {
              setRun(null);
            }}
          >
            Neuer Lauf
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            disabled={sections.length === 0 || model === ""}
            onClick={() => void start()}
          >
            Auslesen starten
          </button>
        )}
      </div>
    </section>
  );
}

function chatLabel(loaded: LoadedChat): string {
  const { chat } = loaded;
  const date = chat.created === "" ? "" : ` · ${chat.created.slice(0, 10)}`;
  return (
    `${chat.title} (${loaded.file})${date} · ${String(chat.messages)} Nachrichten` +
    ` · ca. ${chat.tokens.toLocaleString("de-DE")} Token`
  );
}

function estimateText({ estimate }: ChatEstimate): string {
  const requests =
    `${String(estimate.read_requests)} Anfragen zum Auslesen, dazu bis zu ` +
    `${String(estimate.merge_requests)} zum Zusammenführen`;
  if (estimate.low_usd === null || estimate.high_usd === null) {
    return `${requests}; Preis des Modells unbekannt.`;
  }
  return `${requests}; geschätzt ${formatCost(estimate.low_usd)} bis ${formatCost(estimate.high_usd)}.`;
}

function counted(run: Run, answer: ChatAnswer): Run {
  return {
    ...run,
    cost: run.cost + (answer.cost_usd ?? 0),
    costKnown: run.costKnown && answer.cost_usd !== null,
  };
}

function failureText(kind: string): string {
  return (
    FAILURES[kind] ??
    `Eine Anfrage ist gescheitert (${kind}). Die bisherigen Funde bleiben.`
  );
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

function summary(run: Run, chats: number): string {
  const groups = run.groups ?? [];
  const stored = groups.filter((group) => group.existing !== null).length;
  return (
    `Aus ${String(chats)} ${chats === 1 ? "Chat" : "Chats"} ausgelesen: ` +
    `${String(groups.length - stored)} aus mehreren Abschnitten zusammengeführt, ` +
    `${String(stored)} mit einem vorhandenen Eintrag zusammengeführt. Kosten ${costText(run)}.`
  );
}
