import type { EditorView } from "@codemirror/view";
import { useCallback, useEffect, useRef, type RefObject } from "react";

/**
 * Keeps a CodeMirror editor and the `value` of its parent in step (step D.38). The editor is
 * always ahead: what it reports comes back as `value` only after React has rendered. A keyboard
 * that replaces a word in several quick edits (Gboard on the iPhone: delete the started word,
 * insert the suggestion) changes the text again before that. Writing such a late echo into the
 * editor would undo the newer edit, so only a `value` the editor did not report itself – a
 * taken-over proposal, a cleared field – replaces the text.
 *
 * Returns `report`, to be called with the text after every change in the editor. `replace` puts
 * a text from outside into the editor.
 */
export function useEditorText(
  view: RefObject<EditorView | null>,
  value: string,
  onChange: (text: string) => void,
  replace: (editor: EditorView, text: string) => void,
): (text: string) => void {
  const onChangeRef = useRef(onChange);
  const replaceRef = useRef(replace);
  // Texts reported to the parent that have not come back as `value` yet, oldest first.
  const reported = useRef<string[]>([]);
  const replacing = useRef(false);

  useEffect(() => {
    onChangeRef.current = onChange;
    replaceRef.current = replace;
  }, [onChange, replace]);

  useEffect(() => {
    const echo = reported.current.indexOf(value);
    if (echo >= 0) {
      // React may skip states in between; those before this one never come back.
      reported.current.splice(0, echo + 1);
      return;
    }
    reported.current = [];
    const editor = view.current;
    if (editor !== null && editor.state.doc.toString() !== value) {
      replacing.current = true;
      try {
        replaceRef.current(editor, value);
      } finally {
        replacing.current = false;
      }
    }
  }, [view, value]);

  return useCallback((text: string) => {
    if (!replacing.current) {
      reported.current.push(text);
    }
    onChangeRef.current(text);
  }, []);
}
