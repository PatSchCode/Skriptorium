import { useCallback, useRef, useState, type CSSProperties } from "react";
import {
  api,
  describeError,
  type CatalogModel,
  type ModelList,
  type ThinkingLevel,
} from "../api";
import { shortName } from "../models";
import { THINKING_LABELS, thinkingExtra, thinkingWait } from "../thinking";
import { ErrorText } from "./Common";
import { placeAbove, useDismiss } from "./useDismiss";

/**
 * Thinking beside the model field (step 11.30): a button with the level in force ("Denken:
 * niedrig") opens a small panel above it with the levels of the chosen model, or "aus"/"an" for
 * models with a switch. A choice is saved at once for this model and all tasks (ADR-134). Models
 * without a choice show a plain note.
 */
export function ThinkingPicker({
  model,
  onModelList,
}: {
  model: CatalogModel | undefined;
  onModelList: (list: ModelList) => void;
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLSpanElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);
  useDismiss(open, close, box);

  if (model === undefined) {
    return null;
  }
  const levels = model.thinking_levels;
  const level = model.thinking_level;
  if (levels.length === 0) {
    return (
      <span className="note thinking-level">
        {level === null ? "denkt nicht" : "denkt immer"}
      </span>
    );
  }
  const name = shortName(model, model.id);

  function choose(next: ThinkingLevel) {
    if (model === undefined || next === level) {
      return;
    }
    setSaving(true);
    setError(null);
    api
      .setThinking(model.id, next)
      .then((list) => {
        onModelList(list);
      })
      .catch((reason: unknown) => {
        setError(describeError(reason));
      })
      .finally(() => {
        setSaving(false);
      });
  }

  return (
    <span className="thinking-picker" ref={box}>
      <button
        type="button"
        className="thinking-button"
        aria-expanded={open}
        aria-haspopup="dialog"
        title={`Vorab-Denken von ${name}`}
        onClick={(event) => {
          setPlace(placeAbove(event.currentTarget));
          setOpen(!open);
        }}
      >
        <span className="wide-only">Denken: </span>
        <span className="narrow-only" aria-hidden="true">
          💡{" "}
        </span>
        {level === null ? "aus" : THINKING_LABELS[level]}
        <span aria-hidden="true"> ▾</span>
      </button>
      {open && (
        <div
          className="thinking-popover"
          style={place}
          role="dialog"
          aria-label={`Vorab-Denken von ${name}`}
        >
          <p className="popover-head">
            Denkaufwand · <b>{name}</b>
          </p>
          <div
            className="thinking-options"
            role="radiogroup"
            aria-label={`Stufe von ${name}`}
          >
            <span className="thinking-options-head" aria-hidden="true">
              <span />
              <span>Stufe</span>
              <span>Text nach</span>
              <span>Mehrkosten</span>
            </span>
            {levels.map((choice) => (
              <label key={choice} className="thinking-option">
                <input
                  type="radio"
                  name={`denken-${model.id}`}
                  checked={choice === level}
                  disabled={saving}
                  onChange={() => {
                    choose(choice);
                  }}
                />
                <span>
                  {THINKING_LABELS[choice]}
                  {choice === model.thinking_preset && (
                    <span className="note"> (Standard)</span>
                  )}
                </span>
                <span className="note">
                  {thinkingWait(model, choice) ?? "–"}
                </span>
                <span className="note">
                  {thinkingExtra(model, choice) ?? "–"}
                </span>
              </label>
            ))}
          </div>
          <ErrorText message={error} />
          <p className="note thinking-popover-foot">
            Gilt für {name} bei allen Aufgaben. Zeiten gemessen, Kosten je
            Vorschlag geschätzt. Alle Modelle:{" "}
            <a href="#/einstellungen">Einstellungen</a>
          </p>
        </div>
      )}
    </span>
  );
}
