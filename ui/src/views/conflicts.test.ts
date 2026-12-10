import { describe, expect, it } from "vitest";
import {
  hasOwnWording,
  initialState,
  locate,
  proposedChoice,
  replacePassage,
  textOf,
  type ConflictState,
} from "./conflicts";

const CONFLICT = {
  topic: "Licht",
  taken: "Das Licht ist rot.",
  versions: [
    { index: 0, text: "Das Licht ist rot." },
    { index: 1, text: "Das Licht ist grün." },
  ],
};
const BODY = "Der Turm steht am Kap. Das Licht ist rot. Schiffer grüßen ihn.";

function apply(body: string, state: ConflictState, text: string) {
  const done = replacePassage(body, state, text);
  if (done === null) {
    throw new Error("Stelle nicht gefunden");
  }
  return {
    body: done.body,
    state: { ...state, current: done.current, anchor: done.anchor },
  };
}

describe("choosing per contradiction (step 11.30)", () => {
  it("preselects the version the AI took over", () => {
    expect(proposedChoice(CONFLICT)).toBe("v0");
    expect(hasOwnWording(CONFLICT)).toBe(false);
    const joined = { ...CONFLICT, taken: "Das Licht war grün, ist rot." };
    expect(proposedChoice(joined)).toBe("ki");
    expect(hasOwnWording(joined)).toBe(true);
    expect(proposedChoice({ ...CONFLICT, taken: "" })).toBe("weg");
  });

  it("names the text of each option", () => {
    expect(textOf(CONFLICT, "v1", "")).toBe("Das Licht ist grün.");
    expect(textOf(CONFLICT, "ki", "")).toBe("Das Licht ist rot.");
    expect(textOf(CONFLICT, "eigen", " Es ist aus. ")).toBe("Es ist aus.");
    expect(textOf(CONFLICT, "weg", "")).toBe("");
  });

  it("replaces, removes and puts the passage back in its place", () => {
    const start = initialState(BODY, CONFLICT);
    expect(start).not.toBeNull();
    let { body, state } = apply(BODY, start as ConflictState, "Es ist grün.");
    expect(body).toBe(
      "Der Turm steht am Kap. Es ist grün. Schiffer grüßen ihn.",
    );
    ({ body, state } = apply(body, state, ""));
    expect(body).toBe("Der Turm steht am Kap. Schiffer grüßen ihn.");
    expect(apply(body, state, "Das Licht ist rot.").body).toBe(BODY);
  });

  it("finds the place again after edits elsewhere, not after edits in it", () => {
    const state = initialState(BODY, CONFLICT) as ConflictState;
    const edited = `Vorwort.\n\n${BODY}`;
    expect(locate(edited, state.current, state.anchor)).toBe(
      edited.indexOf("Das Licht"),
    );
    const changed = BODY.replace("rot", "blau");
    expect(locate(changed, state.current, state.anchor)).toBeNull();
    expect(initialState(BODY, { ...CONFLICT, taken: "Fehlt." })).toBeNull();
  });

  it("adds a sentence the AI left out at the end", () => {
    const state = initialState(BODY, {
      ...CONFLICT,
      taken: "",
    }) as ConflictState;
    const { body } = apply(BODY, state, "Es ist grün.");
    expect(body).toBe(`${BODY} Es ist grün.`);
  });
});
