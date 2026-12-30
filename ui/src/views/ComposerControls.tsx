import { useCallback, useRef, useState, type ReactNode } from "react";
import type { ModelList, WriteLength } from "../api";
import { Icon } from "./Icons";
import { ModelSelect } from "./ModelSelect";
import { useDismiss } from "./useDismiss";
import type { Phase } from "./useWriteFlow";

/** Lengths of a proposal as the server names them (step 5.15). */
const LENGTHS: readonly WriteLength[] = ["kurz", "mittel", "lang"];

/**
 * The controls of the instruction (step 12.16): "＋", the state of the request and the button to
 * send or stop. On wide screens model, thinking and length stand in the same line and "＋" opens a
 * panel with the rest; on small screens "＋" opens one sheet from the bottom with all of them, so
 * the instruction itself stays one line high. An empty instruction sends "Weiter".
 */
export function ComposerControls({
  offered,
  modelList,
  chosenModel,
  onChooseModel,
  onManageModels,
  onModelList,
  length,
  onLength,
  sceneOpen,
  onSceneOpen,
  mode,
  tools,
  empty,
  phase,
  seconds,
  busy,
  onStop,
  onSend,
}: {
  offered: readonly string[];
  modelList: ModelList | undefined;
  chosenModel: string;
  onChooseModel: (model: string) => void;
  onManageModels: () => void;
  /** A model list saved beside the model field, e.g. after a new thinking level. */
  onModelList: (list: ModelList) => void;
  length: WriteLength;
  onLength: (length: WriteLength) => void;
  sceneOpen: boolean;
  onSceneOpen: (open: boolean) => void;
  /** Short lines of the Figuren-Schreibweise and the style of the chapter. */
  mode?: ReactNode;
  /** More buttons behind "＋" (e.g. "In den Kanon"). */
  tools?: ReactNode;
  /** The instruction is empty: the AI simply writes on. */
  empty: boolean;
  phase: Phase;
  seconds: number;
  busy: boolean;
  onStop: () => void;
  onSend: () => void;
}) {
  const [more, setMore] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setMore(false);
  }, []);
  useDismiss(more, close, box);
  return (
    <div
      ref={box}
      className={["controls", more ? "more" : "", busy ? "busy" : ""].join(" ")}
    >
      <button
        type="button"
        className="more-toggle"
        aria-expanded={more}
        aria-label="Weitere Knöpfe"
        onClick={() => {
          // The keyboard of a phone would cover the sheet; a tap alone does not close it on iOS.
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          setMore(!more);
        }}
      >
        <Icon name="plus" />
      </button>
      {more && (
        <div className="sheet-veil" aria-hidden="true" onClick={close} />
      )}
      <div className="options">
        <div className="sheet-head">
          <span>Schreiben</span>
          <button type="button" onClick={close}>
            Fertig
          </button>
        </div>
        <div className="quick">
          <ModelSelect
            offered={offered}
            modelList={modelList}
            chosenModel={chosenModel}
            onChoose={onChooseModel}
            onManage={onManageModels}
            onModelList={onModelList}
          />
          <label className="compact">
            <span className="narrow-only">Länge</span>
            <select
              aria-label="Länge"
              value={length}
              disabled={busy}
              onChange={(event) => {
                onLength(event.target.value as WriteLength);
              }}
            >
              {LENGTHS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {/*
        After a choice behind "＋" the extra buttons fold away again (step 5.2). A button that
        only opens a menu (it carries aria-expanded, e.g. "＋ Bild") is not yet a choice: folding
        away there would hide its menu on narrow screens (10.6).
      */}
        <div
          className="extra"
          onClick={(event) => {
            const button =
              event.target instanceof Element
                ? event.target.closest("button")
                : null;
            if (button !== null && !button.hasAttribute("aria-expanded")) {
              setMore(false);
            }
          }}
        >
          {mode}
          <label className="check">
            <input
              type="checkbox"
              checked={sceneOpen}
              disabled={busy}
              onChange={(event) => {
                onSceneOpen(event.target.checked);
              }}
            />
            Neue Szene
          </label>
          <span className="tools">{tools}</span>
        </div>
      </div>
      <span className="spacer" />
      {phase === "thinking" && (
        <span className="note" role="status">
          denkt nach … {seconds} s
        </span>
      )}
      {phase === "writing" && (
        <span className="note" role="status">
          schreibt …
        </span>
      )}
      {busy && (
        <button
          type="button"
          className="stop"
          aria-label="Abbrechen"
          title="Abbrechen"
          onClick={onStop}
        >
          <Icon name="stop" />
        </button>
      )}
      <button
        type="button"
        className={sceneOpen || empty ? "primary send" : "primary send round"}
        aria-label={sceneOpen ? "Szene beginnen" : "Weiterschreiben"}
        disabled={busy || chosenModel === ""}
        onClick={onSend}
      >
        {sceneOpen ? "Szene beginnen" : empty ? "Weiter" : <Icon name="send" />}
      </button>
    </div>
  );
}
