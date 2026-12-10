import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { LinkConflict } from "../api";
import {
  ConflictChoice,
  MarkedText,
  choose,
  resetAll,
  type Decisions,
} from "./ConflictChoice";
import { initialState } from "./conflicts";

const BODY = "Der Turm. Das Licht war grün, ist rot. Er ist alt.";
const CONFLICTS: LinkConflict[] = [
  {
    topic: "Licht",
    taken: "Das Licht war grün, ist rot.",
    versions: [
      { index: 0, text: "Das Licht ist rot." },
      { index: 1, text: "Das Licht ist grün." },
    ],
  },
  {
    topic: "Hüter",
    taken: "",
    versions: [{ index: 1, text: "Hale hütet ihn." }],
  },
  {
    topic: "Alter",
    taken: "Er ist alt.",
    versions: [{ index: 0, text: "Er ist alt." }],
  },
];

function decisions(body = BODY): Decisions {
  return {
    body,
    conflicts: CONFLICTS,
    states: CONFLICTS.map((conflict) => initialState(body, conflict)),
  };
}

function Harness({ start }: { start: Decisions }) {
  const [current, setCurrent] = useState(start);
  return (
    <>
      <MarkedText
        decisions={current}
        onChange={(body) => {
          setCurrent({ ...current, body });
        }}
      />
      <ConflictChoice
        decisions={current}
        names={["Die Salzmark", "Glimmergrund"]}
        basis={0}
        onChange={setCurrent}
      />
    </>
  );
}

describe("choosing per contradiction (step 11.30)", () => {
  it("offers the AI's own wording, adds a left-out sentence and marks lost places", async () => {
    const user = userEvent.setup();
    render(<Harness start={decisions()} />);
    const text = screen.getByLabelText<HTMLTextAreaElement>("Text");
    expect(
      screen.getByText("3 Widersprüche · 0 von dir entschieden"),
    ).toBeTruthy();

    const light = screen.getByRole("group", { name: /Licht/ });
    expect(
      within(light).getByRole<HTMLInputElement>("radio", { name: /KI-Fassung/ })
        .checked,
    ).toBe(true);
    expect(within(light).getByText("Grundlage")).toBeTruthy();

    const keeper = screen.getByRole("group", { name: /Hüter/ });
    expect(within(keeper).getByText("Nichts dazu in den Text.")).toBeTruthy();
    await user.click(
      within(keeper).getByRole("radio", { name: /Glimmergrund/ }),
    );
    expect(text.value).toBe(`${BODY} Hale hütet ihn.`);

    const age = screen.getByRole("group", { name: /Alter/ });
    expect(within(age).queryByText(/von Hand geändert/)).toBeNull();
    await user.clear(text);
    await user.type(text, "Neu.");
    expect(within(age).getByText(/im Text von Hand geändert/)).toBeTruthy();
  });

  it("names a sentence the AI did not write into the text", () => {
    render(<Harness start={decisions("Ganz anders.")} />);
    const light = screen.getByRole("group", { name: /Licht/ });
    expect(
      within(light).getByText(/nicht wörtlich in den Text geschrieben/),
    ).toBeTruthy();
  });

  it("leaves the text alone where the place is lost and resets all", () => {
    const start = decisions();
    expect(choose(start, 5, "weg")).toBe(start);
    const lost = { ...start, body: "Anders." };
    expect(choose(lost, 0, "weg")).toBe(lost);
    const changed = choose(choose(start, 0, "v1"), 2, "weg");
    expect(changed.body).toBe("Der Turm. Das Licht ist grün.");
    expect(resetAll(changed).body).toBe(BODY);
  });
});
