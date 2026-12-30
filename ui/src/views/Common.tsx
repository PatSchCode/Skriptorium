import { useCallback, useRef, type ReactNode } from "react";
import { Icon } from "./Icons";
import { useDismiss } from "./useDismiss";

/** An error message for the user; renders nothing without a message. */
export function ErrorText({ message }: { message: string | null }) {
  if (message === null) {
    return null;
  }
  return (
    <p className="error" role="alert">
      {message}
    </p>
  );
}

/** A labelled form field. */
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

/**
 * "⋯" with the rarer actions in a small panel (step 12.17): one main action stays in sight, the
 * rest is one tap away. Closes on Escape and on a press outside.
 */
export function MoreMenu({
  name,
  children,
}: {
  /** What the actions belong to, for the label "Weitere Aktionen für …". */
  name: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDetailsElement>(null);
  const close = useCallback(() => {
    box.current?.removeAttribute("open");
  }, []);
  useDismiss(true, close, box);
  return (
    <details className="more-actions" ref={box}>
      <summary aria-label={`Weitere Aktionen für ${name}`}>⋯</summary>
      <div className="more-panel">{children}</div>
    </details>
  );
}

/** The heading of a list with "＋ …", which opens the form for a new item (step 12.17). */
export function ListHead({
  title,
  add,
  open,
  onOpen,
}: {
  title: string;
  /** Label of the button, e.g. "Neue Welt". */
  add: string;
  /** The form is open; the button then has nothing to do. */
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="list-head">
      <h2>{title}</h2>
      {!open && (
        <button type="button" className="primary" onClick={onOpen}>
          <Icon name="plus" /> {add}
        </button>
      )}
    </div>
  );
}
