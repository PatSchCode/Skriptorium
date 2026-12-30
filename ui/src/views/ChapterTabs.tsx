import type { Chapter } from "../api";

/**
 * Manuscript, the history of instructions over the text (step 5.13), the kept requests of the
 * story (step 10.9, ADR-116) or the short summary.
 */
export type ChapterView = "manuskript" | "verlauf" | "anfragen" | "kurzfassung";

/**
 * The tabs over a chapter; "Kurzfassung" exists once the chapter has one (steps 3.6, 6.2).
 */
export function ChapterTabs({
  chapter,
  view,
  hasSummary,
  onView,
}: {
  chapter: Chapter;
  view: ChapterView;
  hasSummary: boolean;
  onView: (view: ChapterView) => void;
}) {
  return (
    <nav className="tabs view-tabs" aria-label="Ansicht des Kapitels">
      <button
        type="button"
        aria-current={view === "manuskript"}
        onClick={() => {
          onView("manuskript");
        }}
      >
        Manuskript
      </button>
      <button
        type="button"
        aria-current={view === "verlauf"}
        onClick={() => {
          onView("verlauf");
        }}
      >
        Verlauf
      </button>
      <button
        type="button"
        aria-current={view === "anfragen"}
        onClick={() => {
          onView("anfragen");
        }}
      >
        Anfragen
      </button>
      {hasSummary && (
        <button
          type="button"
          aria-current={view === "kurzfassung"}
          onClick={() => {
            onView("kurzfassung");
          }}
        >
          Kurzfassung
          {chapter.summary_status === "veraltet" ? (
            <span className="unchecked" title="veraltet – neu erzeugen">
              <span className="sr-only"> – veraltet</span>
            </span>
          ) : (
            chapter.summary_status !== "geprüft" && (
              <span className="unchecked" title="noch nicht geprüft">
                <span className="sr-only"> – noch nicht geprüft</span>
              </span>
            )
          )}
        </button>
      )}
    </nav>
  );
}
