import type { LinkConflict } from "../api";

/**
 * Choosing per contradiction after merging with the AI (step 11.30, ADR-135). The AI names for
 * each contradiction the sentence the merged text holds and what every version says; the author
 * picks one of them, the AI's own wording, an own sentence or nothing. A choice replaces only
 * that passage of the text, found again by its wording and the text just before it, so the author
 * can keep editing the text by hand. Computed here, without another request.
 */

/** The chosen option: a version (`v0`, `v1` …), the AI's own wording, an own sentence, none. */
export type Choice = `v${number}` | "ki" | "eigen" | "weg";

/** Where a contradiction stands in the text and what is chosen. */
export interface ConflictState {
  choice: Choice;
  /** The initial choice, the one the AI made. */
  proposed: Choice;
  own: string;
  /** The passage the text holds now for this contradiction; empty if it holds none. */
  current: string;
  /** Up to {@link ANCHOR} characters before the passage, to find it again. */
  anchor: string;
}

/** Characters before a passage that mark its place. */
export const ANCHOR = 40;

const same = (a: string, b: string) => a.trim() === b.trim();

/** The choice the AI made: the version whose sentence the text holds, else its own wording. */
export function proposedChoice(conflict: LinkConflict): Choice {
  if (conflict.taken.trim() === "") {
    return "weg";
  }
  const version = conflict.versions.find((item) =>
    same(item.text, conflict.taken),
  );
  return version === undefined ? "ki" : (`v${String(version.index)}` as Choice);
}

/** Whether the AI's own wording differs from every version, so it is an option of its own. */
export function hasOwnWording(conflict: LinkConflict): boolean {
  return (
    conflict.taken.trim() !== "" &&
    !conflict.versions.some((item) => same(item.text, conflict.taken))
  );
}

/** The text an option puts into the entry. */
export function textOf(
  conflict: LinkConflict,
  choice: Choice,
  own: string,
): string {
  if (choice === "weg") {
    return "";
  }
  if (choice === "eigen") {
    return own.trim();
  }
  if (choice === "ki") {
    return conflict.taken.trim();
  }
  const index = Number(choice.slice(1));
  return (
    conflict.versions.find((item) => item.index === index)?.text.trim() ?? ""
  );
}

/** Where the passage starts in the text, or `null` if it is no longer there. */
export function locate(
  body: string,
  current: string,
  anchor: string,
): number | null {
  const at = anchor === "" ? 0 : body.indexOf(anchor);
  if (at >= 0) {
    const start = at + anchor.length;
    if (body.startsWith(current, start)) {
      return start;
    }
  }
  if (current === "") {
    return null;
  }
  const found = body.indexOf(current);
  return found < 0 ? null : found;
}

/**
 * The state of a contradiction right after merging, `null` if the text lacks its sentence. Where
 * the AI took over nothing, a chosen sentence goes to the end of the text.
 */
export function initialState(
  body: string,
  conflict: LinkConflict,
): ConflictState | null {
  const proposed = proposedChoice(conflict);
  const taken = conflict.taken.trim();
  if (taken === "") {
    return {
      choice: proposed,
      proposed,
      own: "",
      current: "",
      anchor: body.slice(Math.max(0, body.length - ANCHOR)),
    };
  }
  const start = body.indexOf(taken);
  if (start < 0) {
    return null;
  }
  return {
    choice: proposed,
    proposed,
    own: "",
    current: taken,
    anchor: body.slice(Math.max(0, start - ANCHOR), start),
  };
}

/**
 * Put `text` in place of the passage. Removing it also removes the space before it; inserting
 * into an empty place adds the spaces it needs. `null` if the passage is no longer found.
 */
export function replacePassage(
  body: string,
  state: ConflictState,
  text: string,
): { body: string; current: string; anchor: string } | null {
  let start = locate(body, state.current, state.anchor);
  if (start === null) {
    return null;
  }
  const end = start + state.current.length;
  if (text === "") {
    if (state.current !== "" && start > 0 && body[start - 1] === " ") {
      start -= 1;
    }
  } else if (state.current === "") {
    const before = start > 0 ? (body[start - 1] ?? "") : "";
    const after = body[end] ?? "";
    const lead = before !== "" && !/\s/u.test(before) ? " " : "";
    const trail = after !== "" && !/\s/u.test(after) ? " " : "";
    const next =
      body.slice(0, start) + `${lead}${text}${trail}` + body.slice(end);
    const at = start + lead.length;
    return {
      body: next,
      current: text,
      anchor: next.slice(Math.max(0, at - ANCHOR), at),
    };
  }
  const next = body.slice(0, start) + text + body.slice(end);
  return {
    body: next,
    current: text,
    anchor: next.slice(Math.max(0, start - ANCHOR), start),
  };
}
