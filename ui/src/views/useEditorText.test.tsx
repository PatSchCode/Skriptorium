import { EditorView } from "@codemirror/view";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InstructionEditor } from "./InstructionEditor";
import { ManuscriptEditor } from "./ManuscriptEditor";

const EDITORS = {
  Anweisung: (value: string, onChange: (text: string) => void) => (
    <InstructionEditor
      value={value}
      onChange={onChange}
      entries={[]}
      labelledBy="anweisung"
      disabled={false}
    />
  ),
  Manuskript: (value: string, onChange: (text: string) => void) => (
    <ManuscriptEditor value={value} onChange={onChange} label="Manuskript" />
  ),
};

describe.each(Object.entries(EDITORS))("%s", (_name, editor) => {
  function open(value: string) {
    const onChange = vi.fn();
    const { container, rerender } = render(editor(value, onChange));
    const view = EditorView.findFromDOM(
      container.querySelector(".cm-content") as HTMLElement,
    );
    if (view === null) {
      throw new Error("kein Editor");
    }
    return {
      onChange,
      view,
      text: () => view.state.doc.toString(),
      show: (next: string) => {
        rerender(editor(next, onChange));
      },
    };
  }

  it("keeps the inserted suggestion when an older state comes back late (D.38)", () => {
    const { onChange, view, text, show } = open("Der Hafenm");
    view.dispatch({ changes: { from: 4, to: 10 } });
    view.dispatch({ changes: { from: 4, insert: "Hafenmeister " } });
    show("Der ");
    expect(text()).toBe("Der Hafenmeister ");
    show("Der Hafenmeister ");
    expect(text()).toBe("Der Hafenmeister ");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith("Der Hafenmeister ");
  });

  it("takes texts from outside, also one the editor reported before (D.38)", () => {
    const { view, text, show } = open("");
    view.dispatch({ changes: { from: 0, insert: "a" } });
    view.dispatch({ changes: { from: 1, insert: "b" } });
    // React skipped the state "a".
    show("ab");
    show("a");
    expect(text()).toBe("a");
    show("");
    expect(text()).toBe("");
    show("a");
    expect(text()).toBe("a");
  });
});
