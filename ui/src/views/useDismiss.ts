import { useEffect, type CSSProperties, type RefObject } from "react";

/** Close an open panel on Escape or on a pointer press outside `box` (step 11.30). */
export function useDismiss(
  open: boolean,
  close: () => void,
  box: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    if (!open) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }
    function onDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        box.current?.contains(event.target) !== true
      ) {
        close();
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, close, box]);
}

/**
 * Place of a panel opened above `button` (step 11.30): fixed to the window, so the scrolling
 * area of the instruction does not cut it off; at the left edge of the surrounding `.controls`
 * line, else of the button, and never higher than the space above.
 */
export function placeAbove(button: HTMLElement): CSSProperties {
  const line = (button.closest(".controls") ?? button).getBoundingClientRect();
  const top = button.getBoundingClientRect().top;
  return {
    position: "fixed",
    left: Math.max(8, line.left),
    bottom: window.innerHeight - top + 6,
    maxHeight: Math.max(160, top - 16),
    overflowY: "auto",
  };
}
