import { useRef, type ReactNode } from "react";
import type { LinkConflict } from "../api";
import {
  ANCHOR,
  hasOwnWording,
  locate,
  replacePassage,
  textOf,
  type Choice,
  type ConflictState,
} from "./conflicts";

/** The contradictions of a merge with what is chosen for each, and the text they act on. */
export interface Decisions {
  body: string;
  conflicts: LinkConflict[];
  /** One per conflict; `null` where the text lacks the sentence the AI named. */
  states: (ConflictState | null)[];
}

/** Put the chosen option of conflict `index` into the text; unchanged if its place is lost. */
export function choose(
  decisions: Decisions,
  index: number,
  choice: Choice,
  own?: string,
): Decisions {
  const state = decisions.states[index];
  const conflict = decisions.conflicts[index];
  if (state === null || state === undefined || conflict === undefined) {
    return decisions;
  }
  const nextOwn = own ?? state.own;
  const replaced = replacePassage(
    decisions.body,
    state,
    textOf(conflict, choice, nextOwn),
  );
  if (replaced === null) {
    return decisions;
  }
  const states = decisions.states.map((item, at) => {
    if (at === index) {
      return {
        ...state,
        choice,
        own: nextOwn,
        current: replaced.current,
        anchor: replaced.anchor,
      };
    }
    return item === null ? null : moved(decisions.body, replaced.body, item);
  });
  return { ...decisions, body: replaced.body, states };
}

/**
 * Another contradiction after the text changed in one place: its passage keeps its place, and
 * its anchor is taken anew, since the text before it may be the passage just replaced.
 */
function moved(
  before: string,
  after: string,
  state: ConflictState,
): ConflictState {
  const start = locate(before, state.current, state.anchor);
  if (start === null) {
    return state;
  }
  let same = 0;
  while (same < before.length && before[same] === after[same]) {
    same += 1;
  }
  const shift = after.length - before.length;
  const place = start < same ? start : Math.max(same, start + shift);
  return { ...state, anchor: after.slice(Math.max(0, place - ANCHOR), place) };
}

/** Every conflict back to the choice the AI made. */
export function resetAll(decisions: Decisions): Decisions {
  return decisions.states.reduce<Decisions>(
    (current, state, index) =>
      state === null ? current : choose(current, index, state.proposed),
    decisions,
  );
}

/** The passages of the conflicts in the text, in order, for marking. */
function passages(decisions: Decisions): { start: number; end: number }[] {
  const found: { start: number; end: number }[] = [];
  for (const state of decisions.states) {
    if (state === null || state.current === "") {
      continue;
    }
    const start = locate(decisions.body, state.current, state.anchor);
    if (start !== null) {
      found.push({ start, end: start + state.current.length });
    }
  }
  return found
    .sort((a, b) => a.start - b.start)
    .filter(
      (item, index, all) =>
        index === 0 || item.start >= (all[index - 1]?.end ?? 0),
    );
}

/**
 * The text field with the passages of the contradictions marked behind it: a layer with the same
 * font and wrapping under a transparent text field, scrolled along.
 */
export function MarkedText({
  decisions,
  onChange,
}: {
  decisions: Decisions;
  onChange: (body: string) => void;
}) {
  const back = useRef<HTMLDivElement>(null);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const { start, end } of passages(decisions)) {
    parts.push(decisions.body.slice(at, start));
    parts.push(<mark key={start}>{decisions.body.slice(start, end)}</mark>);
    at = end;
  }
  parts.push(decisions.body.slice(at));
  return (
    <div className="marked-text">
      <div className="marked-back" ref={back} aria-hidden="true">
        {parts}
        {"\n"}
      </div>
      <textarea
        aria-label="Text"
        rows={14}
        value={decisions.body}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onScroll={(event) => {
          if (back.current !== null) {
            back.current.scrollTop = event.currentTarget.scrollTop;
          }
        }}
      />
    </div>
  );
}

/**
 * One choice per contradiction (step 11.30, ADR-135): each version, the AI's own wording where it
 * joined them, an own sentence or nothing. Preselected is what the AI took over.
 */
export function ConflictChoice({
  decisions,
  names,
  basis,
  onChange,
}: {
  decisions: Decisions;
  /** World names by index of the chosen entries. */
  names: string[];
  /** Index of the basis among the chosen entries. */
  basis: number;
  onChange: (decisions: Decisions) => void;
}) {
  const { conflicts, states } = decisions;
  if (conflicts.length === 0) {
    return null;
  }
  const mine = states.filter(
    (state) => state !== null && state.choice !== state.proposed,
  ).length;
  const counted = `${String(conflicts.length)} ${conflicts.length === 1 ? "Widerspruch" : "Widersprüche"} · ${String(mine)} von dir entschieden`;
  return (
    <div className="conflicts" aria-label="Widersprüche">
      <div className="conflicts-head">
        <h4>Widersprüche – du entscheidest</h4>
        <span
          className={`link-state ${mine === conflicts.length ? "gleich" : "offen"}`}
        >
          {counted}
        </span>
      </div>
      <p className="note">
        Vorbelegt ist, was die KI übernommen hat. Deine Wahl ersetzt die
        markierte Stelle im Text; danach kannst du den Text frei bearbeiten.
      </p>
      {conflicts.map((conflict, index) => {
        const state = states[index] ?? null;
        const lost =
          state === null ||
          locate(decisions.body, state.current, state.anchor) === null;
        return (
          <fieldset
            key={`${conflict.topic} ${String(index)}`}
            className="conflict"
            disabled={lost}
          >
            <legend className="conflict-head">
              <span className="conflict-num">{index + 1}</span>
              <span className="conflict-topic">{conflict.topic}</span>
              <span
                className={`link-state ${state !== null && state.choice !== state.proposed ? "gleich" : "offen"}`}
              >
                {state !== null && state.choice !== state.proposed
                  ? "deine Wahl"
                  : "Vorschlag der KI"}
              </span>
            </legend>
            {lost && (
              <p className="note conflict-lost">
                {state === null
                  ? "Die KI hat den Satz nicht wörtlich in den Text geschrieben – bitte im Text selbst ändern."
                  : "Die Stelle wurde im Text von Hand geändert – bitte dort weiter ändern."}
              </p>
            )}
            {options(conflict, names, basis).map((option) => (
              <label key={option.choice} className="conflict-option">
                <input
                  type="radio"
                  name={`widerspruch-${String(index)}`}
                  checked={state?.choice === option.choice}
                  onChange={() => {
                    onChange(choose(decisions, index, option.choice));
                  }}
                />
                <span className="link-world">{option.who}</span>
                <span className="conflict-what">
                  {option.choice === "eigen" ? (
                    <input
                      aria-label={`Eigener Text zu ${conflict.topic}`}
                      placeholder="Eigenen Satz schreiben …"
                      value={state?.own ?? ""}
                      onFocus={() => {
                        if (state !== null && state.choice !== "eigen") {
                          onChange(choose(decisions, index, "eigen"));
                        }
                      }}
                      onChange={(event) => {
                        onChange(
                          choose(decisions, index, "eigen", event.target.value),
                        );
                      }}
                    />
                  ) : option.choice === "weg" ? (
                    <span className="note">
                      {conflict.taken.trim() === ""
                        ? "Nichts dazu in den Text."
                        : "Die Stelle fällt aus dem Text."}
                    </span>
                  ) : (
                    <>
                      „{option.text}“
                      {option.tags.map((tag) => (
                        <span key={tag} className="conflict-tag">
                          {tag}
                        </span>
                      ))}
                    </>
                  )}
                </span>
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}

function options(
  conflict: LinkConflict,
  names: string[],
  basis: number,
): { choice: Choice; who: string; text: string; tags: string[] }[] {
  const taken = (text: string) =>
    conflict.taken.trim() !== "" && text.trim() === conflict.taken.trim()
      ? ["KI hat übernommen"]
      : [];
  const result: {
    choice: Choice;
    who: string;
    text: string;
    tags: string[];
  }[] = conflict.versions.map((version) => ({
    choice: `v${String(version.index)}` as Choice,
    who: names[version.index] ?? `Fassung ${String(version.index + 1)}`,
    text: version.text.trim(),
    tags: [
      ...(version.index === basis ? ["Grundlage"] : []),
      ...taken(version.text),
    ],
  }));
  if (hasOwnWording(conflict)) {
    result.push({
      choice: "ki",
      who: "KI-Fassung",
      text: conflict.taken.trim(),
      tags: ["KI hat übernommen"],
    });
  }
  result.push({ choice: "eigen", who: "Eigener Text", text: "", tags: [] });
  result.push({ choice: "weg", who: "Weglassen", text: "", tags: [] });
  return result;
}
