import { useState } from "react";
import {
  api,
  describeError,
  type CatalogModel,
  type ModelList,
  type ThinkingLevel,
} from "../api";
import { shortName } from "../models";
import { THINKING_LABELS, thinkingEffect } from "../thinking";
import { ErrorText } from "./Common";

/**
 * "Vorab-Denken je Modell" (step 11.28, ADR-134): for the favorites and the models of the tasks
 * a row of levels, a switch or a note that the model always or never thinks. Every change is
 * saved at once and holds for all tasks.
 */
export function ThinkingSettings({
  list,
  onChange,
}: {
  list: ModelList;
  onChange: (list: ModelList) => void;
}) {
  const [saving, setSaving] = useState<string | null>(null);
  const [changed, setChanged] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const models = shownModels(list);

  async function choose(model: string, level: ThinkingLevel) {
    setSaving(model);
    setError(null);
    try {
      onChange(await api.setThinking(model, level));
      setChanged(model);
    } catch (reason: unknown) {
      setError(describeError(reason));
    } finally {
      setSaving(null);
    }
  }

  return (
    <section className="card" id="denken" aria-label="Vorab-Denken je Modell">
      <h2>Vorab-Denken je Modell</h2>
      <p className="note">
        Das Modell denkt nach, bevor es schreibt. Das kann Widersprüche zum
        Kanon verringern, kostet aber Zeit und Geld: Denk-Token werden wie
        Ausgabe berechnet. Gilt für alle Aufgaben, in denen das Modell läuft.
      </p>
      <ErrorText message={error} />
      {!list.catalog_available && (
        <p className="note">
          OpenRouter ist gerade nicht erreichbar. Die Stufen lassen sich erst
          wieder einstellen, wenn die Modell-Liste geladen ist; deine Wahl gilt
          weiter.
        </p>
      )}
      <div className="task-models">
        {models.map((model) => (
          <ThinkingRow
            key={model.id}
            model={model}
            disabled={saving !== null}
            justChanged={changed === model.id}
            onChoose={(level) => void choose(model.id, level)}
          />
        ))}
      </div>
      <p className="note">
        Gezeigt werden deine Favoriten und die Modelle aus „Modell je Aufgabe“.
        Jede Änderung wird sofort gespeichert und gilt auf allen Geräten.
      </p>
    </section>
  );
}

/** Favorites first, then the models of the tasks, each once and only if in the catalog. */
function shownModels(list: ModelList): CatalogModel[] {
  const ids = [
    ...list.favorites,
    ...Object.values(list.tasks).filter((id): id is string => id !== null),
  ];
  return [...new Set(ids)]
    .map((id) => list.catalog.find((model) => model.id === id))
    .filter((model): model is CatalogModel => model !== undefined);
}

function ThinkingRow({
  model,
  disabled,
  justChanged,
  onChoose,
}: {
  model: CatalogModel;
  disabled: boolean;
  justChanged: boolean;
  onChoose: (level: ThinkingLevel) => void;
}) {
  const name = shortName(model, model.id);
  const levels = model.thinking_levels;
  const level = model.thinking_level;
  const always = levels.length === 0 && level !== null;
  // A hint stands out when the owner has just switched to a level above the preset.
  const raised =
    justChanged &&
    level !== null &&
    level !== model.thinking_preset &&
    levels.indexOf(level) > levels.indexOf(model.thinking_preset ?? "off");
  return (
    <div className="task-model thinking-row">
      <span>
        <b>{name}</b>
        <span className="note">
          {model.id}
          {model.thinking_levels.length > 0 && !levels.includes("off")
            ? " · denkt immer"
            : ""}
        </span>
      </span>
      <span className="task-model-choice">
        {levels.length === 0 && (
          <span className="note thinking-fixed">
            {always
              ? "denkt immer – keine Einstellung"
              : "denkt nicht – keine Einstellung"}
          </span>
        )}
        {isSwitch(levels) && (
          <label className="thinking-switch">
            <input
              type="checkbox"
              role="switch"
              checked={level === "on"}
              disabled={disabled}
              aria-label={`Vorab-Denken von ${name}`}
              onChange={(event) => {
                onChoose(event.target.checked ? "on" : "off");
              }}
            />
            {level === "on" ? "an" : "aus"}
          </label>
        )}
        {levels.length > 0 && !isSwitch(levels) && (
          <span
            className="thinking-levels"
            role="group"
            aria-label={`Vorab-Denken von ${name}`}
          >
            {levels.map((choice) => (
              <button
                key={choice}
                type="button"
                className="chip"
                aria-pressed={choice === level}
                disabled={disabled}
                onClick={() => {
                  if (choice !== level) {
                    onChoose(choice);
                  }
                }}
              >
                {THINKING_LABELS[choice]}
              </button>
            ))}
          </span>
        )}
        {level !== null && levels.length > 0 && (
          <span className={raised ? "thinking-hint" : "note"}>
            {thinkingEffect(model, level)}
            {level === model.thinking_preset ? " (Voreinstellung)" : ""}
          </span>
        )}
      </span>
    </div>
  );
}

function isSwitch(levels: ThinkingLevel[]): boolean {
  return levels.length === 2 && levels[0] === "off" && levels[1] === "on";
}
