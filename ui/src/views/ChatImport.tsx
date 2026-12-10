import { useEffect, useState, useSyncExternalStore } from "react";
import {
  api,
  describeError,
  formatCost,
  type ChatEstimate,
  type ModelList,
} from "../api";
import { optionLabel, taskModel } from "../models";
import { ChatProgress, type Run } from "./ChatProgress";
import { runnerFor, type LoadedChat } from "./chatRunner";
import { ErrorText, Field } from "./Common";
import { ModelManager } from "./ModelManager";
import { ModelSelect } from "./ModelSelect";
import { useModelChoice } from "./useModelChoice";

/**
 * Read TypingMind chats as a source of world material (step 11.19, ADR-130): choose files and
 * chats, see requests and cost, read section by section, merge what was found several times
 * or belongs to a stored entry, then hand the Markdown to the import preview. A stopped or
 * failed run keeps its findings and can go on or be merged as it is. The run itself lives in
 * `chatRunner`, so it goes on while the author is on another page; a refused request is
 * repeated once with the fallback model (owner, 2026-12-09).
 */
export function ChatImport({
  world,
  onResult,
}: {
  world: string;
  onResult: (markdown: string, note: string) => void;
}) {
  const runner = runnerFor(world);
  const { chats, chosen, notes, run, busy, error, result } =
    useSyncExternalStore(runner.subscribe, runner.get);
  // The estimate with the choice it was made for, so a stale one is not shown.
  const [estimated, setEstimated] = useState<{
    key: string;
    value: ChatEstimate;
  } | null>(null);
  // Ticks once a second while a request runs, for "läuft seit" and the remaining time.
  const [now, setNow] = useState(() => Date.now());
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const choice = useModelChoice(null, "chatauslese", undefined, "weltenbau");
  const model = choice.chosenModel;
  const fallback =
    choice.modelList === undefined
      ? ""
      : (taskModel(choice.modelList, "chatauslese_ausweich") ?? "");
  const selected = chats.filter((loaded) => chosen.includes(loaded.key));
  const sections = selected.flatMap((loaded) => loaded.chat.sections);
  const estimateKey = `${model}|${chosen.join(",")}`;
  const estimate = estimated?.key === estimateKey ? estimated.value : null;

  useEffect(() => {
    if (result === null) {
      return;
    }
    const taken = runner.takeResult();
    if (taken !== null) {
      onResult(taken.markdown, taken.note);
    }
  }, [result, runner, onResult]);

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
      (value) => {
        if (current) {
          setEstimated({ key, value });
        }
      },
      (reason: unknown) => {
        if (current) {
          runner.fail(describeError(reason));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [world, model, chats, chosen, runner]);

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

  async function chooseFallback(list: ModelList, value: string) {
    setFallbackError(null);
    try {
      choice.setSavedList(
        await api.setTaskModels({
          ...list.tasks,
          chatauslese_ausweich: value === "" ? null : value,
        }),
      );
    } catch (reason: unknown) {
      setFallbackError(describeError(reason));
    }
  }

  const models = { model, fallback };

  const total = run?.steps.length ?? 0;
  const stopped = run !== null && run.phase === "angehalten";
  // After a stop the model choice stands next to the buttons that go on (owner, 2026-12-09).
  const modelControls = chats.length > 0 && (
    <div className="controls">
      <ModelSelect
        offered={choice.offered}
        modelList={choice.modelList}
        chosenModel={model}
        onChoose={choice.choose}
        onManage={() => {
          choice.setManaging(true);
        }}
        onModelList={choice.setSavedList}
      />
      {choice.modelList !== undefined && (
        <FallbackSelect
          list={choice.modelList}
          saved={fallback}
          disabled={busy}
          onChoose={(value) => {
            if (choice.modelList !== undefined) {
              void chooseFallback(choice.modelList, value);
            }
          }}
        />
      )}
      {estimate !== null && (
        <span className="note" aria-live="polite">
          {estimateText(estimate)}
        </span>
      )}
    </div>
  );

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
            void runner.addFiles(Array.from(event.target.files ?? []));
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
                  runner.toggle(loaded.key, event.target.checked);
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
      {!stopped && modelControls}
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
      {stopped && modelControls}
      <ErrorText
        message={
          (chats.length > 0 ? (choice.loadError ?? choice.modelError) : null) ??
          fallbackError ??
          error
        }
      />
      <div className="controls">
        {busy ? (
          <button
            type="button"
            onClick={() => {
              runner.stop();
            }}
          >
            Abbrechen
          </button>
        ) : stopped ? (
          <>
            {run.groups === null && !run.skipRest && run.read < total && (
              <button type="button" onClick={() => void runner.go(run, models)}>
                Weiterlesen ab Abschnitt {run.read + 1}
              </button>
            )}
            <button
              type="button"
              className="primary"
              onClick={() => void runner.go({ ...run, skipRest: true }, models)}
            >
              {run.groups === null
                ? "Bisherige Funde zusammenführen"
                : "Zusammenführen fortsetzen"}
            </button>
            {skippable(run) && (
              <button
                type="button"
                onClick={() => void runner.skip(run, models)}
              >
                {run.groups === null
                  ? "Diesen Abschnitt überspringen"
                  : "Diesen Eintrag überspringen"}
              </button>
            )}
          </>
        ) : run !== null && run.phase === "fertig" ? (
          <button
            type="button"
            onClick={() => {
              runner.reset();
            }}
          >
            Neuer Lauf
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            disabled={sections.length === 0 || model === ""}
            onClick={() => void runner.start(models)}
          >
            Auslesen starten
          </button>
        )}
      </div>
    </section>
  );
}

/** The fallback model for refused requests, saved as the task "chatauslese_ausweich". */
/** Whether the run stopped at a section or entry that can be left out. */
function skippable(run: Run): boolean {
  return run.groups === null
    ? !run.skipRest && run.read < run.steps.length
    : run.merged.length < run.groups.length;
}

function FallbackSelect({
  list,
  saved,
  disabled,
  onChoose,
}: {
  list: ModelList;
  saved: string;
  disabled: boolean;
  onChoose: (value: string) => void;
}) {
  const ids =
    list.favorites.includes(saved) || saved === ""
      ? list.favorites
      : [...list.favorites, saved];
  return (
    <label className="compact">
      <span>Bei Ablehnung</span>{" "}
      <select
        aria-label="Ausweichmodell bei Ablehnung"
        value={saved}
        disabled={disabled}
        onChange={(event) => {
          onChoose(event.target.value);
        }}
      >
        <option value="">kein Ausweichmodell</option>
        {ids.map((id) => (
          <option key={id} value={id}>
            {optionLabel(
              list.catalog.find((entry) => entry.id === id),
              id,
              list.favorites.includes(id),
            )}
          </option>
        ))}
      </select>
    </label>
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
