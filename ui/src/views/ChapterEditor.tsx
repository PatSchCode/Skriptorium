import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  api,
  describeError,
  type CanonEntry,
  type Chapter,
  type Story,
} from "../api";
import { CanonFact } from "./CanonFact";
import { ChapterBar } from "./ChapterBar";
import { ChapterLength } from "./ChapterLength";
import { ChapterSummary } from "./ChapterSummary";
import { ChapterTabs, type ChapterView } from "./ChapterTabs";
import { ErrorText } from "./Common";
import { InstructionHistory } from "./InstructionHistory";
import {
  StoryPictureButton,
  StoryPictureDialog,
  type PictureWay,
} from "./StoryPictureButton";
import { useCanonTake } from "./useCanonTake";
import { useChapterCompletion } from "./useChapterCompletion";
import { useChapterDraft } from "./useChapterDraft";
import { WritingPanel } from "./WritingPanel";
import { WritingRequests } from "./WritingRequests";

// The editor with its Markdown grammar is large; it is loaded when a chapter is opened.
const ManuscriptEditor = lazy(() =>
  import("./ManuscriptEditor").then((module) => ({
    default: module.ManuscriptEditor,
  })),
);

/**
 * One chapter (step 5.11): a top line with the story, the chapter title and saving; below it the
 * text in the editor, which scrolls like a chat with the AI's proposal at its end, and the
 * instruction at the bottom with completing the chapter and taking a marked passage into the
 * canon.
 */
export function ChapterEditor({
  chapter,
  story,
  onSaved,
  onStory,
  mode,
  onCanonChanged,
  lead,
  tools,
  canonVersion = 0,
  onLookUp,
  onDeleted,
}: {
  chapter: Chapter;
  /** The story; its guests are offered in the writing panel and in "In den Kanon". */
  story: Story;
  onSaved: () => void;
  /** The story after its overall summary changed. */
  onStory: (story: Story) => void;
  /** Short line of the Figuren-Schreibweise, right above the instruction (step 5.11). */
  mode?: ReactNode;
  /** Called after a passage went into the canon, so canon views load again. */
  onCanonChanged?: () => void;
  /** At the start of the top line (the menu button on small screens). */
  lead?: ReactNode;
  /** At the end of the top line (the button for the bar on the right). */
  tools?: ReactNode;
  /** Counts canon changes made elsewhere on the page, so the `@` menu loads again. */
  canonVersion?: number;
  /** Show an entry named under "Herangezogen" in the bar on the right (step 5.16). */
  onLookUp?: (entry: CanonEntry) => void;
  /** After the chapter was deleted, with the chapters that remain (step 9.9). */
  onDeleted?: (remaining: Chapter[]) => void;
}) {
  const draft = useChapterDraft(chapter, onSaved);
  const { text, state, save } = draft;
  const { factForm, ...canon } = useCanonTake(onCanonChanged);
  const [view, setView] = useState<ChapterView>("manuskript");
  const [noted, setNoted] = useState(0);
  // The kept request open on the tab "Anfragen" (step 10.9, ADR-116).
  const [shownRequest, setShownRequest] = useState<string | null>(null);
  // The tab "Kurzfassung" exists once the chapter is completed or has one (steps 3.6, 6.2).
  const hasSummary =
    chapter.status === "abgeschlossen" || chapter.summary !== "";
  // Counts the moments the end of the text should come into view (steps 5.9, 5.11).
  const [ends, setEnds] = useState(0);
  // A picture line to put in after the line of the cursor (step 10.6, ADR-110).
  const [insertion, setInsertion] = useState<{
    id: number;
    line: string;
  } | null>(null);
  // The open dialog of "＋ Bild" (step 10.6).
  const [pictureWay, setPictureWay] = useState<PictureWay | null>(null);
  const pictureDialog = useRef<HTMLDivElement>(null);

  // The dialog opens above the text; in a long chapter the marked passage lies far below it, so
  // bring its top into view (Befund 10.6, as the form of "In den Kanon", step 5.2).
  useEffect(() => {
    if (pictureWay !== null) {
      pictureDialog.current?.scrollIntoView({ block: "start" });
    }
  }, [pictureWay]);

  function insertPicture(line: string) {
    setView("manuskript");
    setInsertion((before) => ({ id: (before?.id ?? 0) + 1, line }));
  }

  async function remove() {
    if (
      !window.confirm(
        `Kapitel ${String(chapter.number)} „${chapter.title}“ löschen?\n\n` +
          "Die folgenden Kapitel rücken nach; ihre Kurzfassungen werden als " +
          "veraltet markiert. Die Gesamtzusammenfassung " +
          "enthält dieses Kapitel noch – danach neu erzeugen. Rückweg nur " +
          "über die tägliche Sicherung (05:00 Uhr).",
      )
    ) {
      return;
    }
    draft.setError(null);
    try {
      onDeleted?.(
        await api.deleteChapter(chapter.world, chapter.story, chapter.number),
      );
    } catch (reason: unknown) {
      draft.setError(describeError(reason));
    }
  }
  const { summarizing, summaryNote, summarize, complete } =
    useChapterCompletion({
      chapter,
      dirty: state === "dirty",
      save,
      setError: draft.setError,
      onStory,
      onSaved,
      // The new short summary is to be checked (step 6.2).
      onSummarized: () => {
        setView("kurzfassung");
      },
    });

  // A marked passage brings the button right above the instruction; without one it waits, locked,
  // behind "＋" (step 12.16).
  const canTake = canon.marked.trim() !== "" && canon.taking === null;
  const takeButton = (
    <button
      type="button"
      className="ghost"
      disabled={!canTake}
      title="Markierte Stelle in den Kanon oder nur in diese Geschichte"
      onClick={canon.start}
    >
      In den Kanon
    </button>
  );

  return (
    <section
      className="chapter"
      aria-label={`Kapitel ${String(chapter.number)}`}
    >
      <ChapterBar
        storyTitle={story.title}
        title={draft.title}
        onTitle={draft.editTitle}
        saved={state === "saved"}
        canSave={state === "dirty"}
        onSave={() => void save()}
        lead={lead}
        tools={tools}
      />
      <WritingPanel
        world={chapter.world}
        story={chapter.story}
        chapter={chapter.number}
        chapterEmpty={text.trim() === ""}
        guests={story.guest_links}
        canonRevision={canon.canonRevision + canonVersion}
        storyModel={story.model}
        onModelChange={async (model) => {
          onStory(await api.updateStory(story.world, story.id, { model }));
        }}
        prepare={() => (state === "dirty" ? save() : Promise.resolve(true))}
        onAccept={draft.append}
        endSignal={ends}
        mode={mode}
        onLookUp={onLookUp}
        onNoted={() => {
          setNoted((value) => value + 1);
        }}
        context={canTake && takeButton}
        tools={
          <>
            {!canTake && takeButton}
            <StoryPictureButton
              world={chapter.world}
              story={chapter.story}
              onWay={setPictureWay}
              onInsert={insertPicture}
            />
            {chapter.status === "abgeschlossen" ? (
              <span className="note">Kapitel abgeschlossen</span>
            ) : (
              <button
                type="button"
                className="ghost"
                disabled={summarizing}
                onClick={() => void complete()}
              >
                Kapitel abschließen
              </button>
            )}
            {onDeleted !== undefined && (
              <button
                type="button"
                className="ghost chapter-delete"
                onClick={() => void remove()}
              >
                Kapitel löschen …
              </button>
            )}
          </>
        }
      >
        <ChapterTabs
          chapter={chapter}
          view={view}
          hasSummary={hasSummary}
          onView={setView}
        />
        {view === "kurzfassung" && hasSummary && (
          <section className="card chapter-summary">
            <h3>Kurzfassung von Kapitel {chapter.number}</h3>
            <p className="note">
              Die KI liest beim Weiterschreiben diese Kurzfassung statt des
              vollen Kapitels. Sie ist keine Anweisung.
            </p>
            <ChapterSummary
              key={`${chapter.summary_status}:${chapter.summary}`}
              chapter={chapter}
              busy={summarizing}
              onSummarize={() => void summarize()}
              onSaved={onSaved}
            />
          </section>
        )}
        {view === "verlauf" && (
          <InstructionHistory
            world={chapter.world}
            story={chapter.story}
            chapter={chapter.number}
            round={noted}
            onRequest={(id) => {
              setShownRequest(id);
              setView("anfragen");
            }}
          />
        )}
        {view === "anfragen" && (
          <WritingRequests
            world={chapter.world}
            story={chapter.story}
            shown={shownRequest}
            onShow={setShownRequest}
            round={noted}
          />
        )}
        {pictureWay !== null && (
          <div ref={pictureDialog}>
            <StoryPictureDialog
              world={chapter.world}
              story={chapter.story}
              way={pictureWay}
              marked={canon.marked}
              onInsert={insertPicture}
              onClose={() => {
                setPictureWay(null);
              }}
            />
          </div>
        )}
        <Suspense fallback={<p>Editor lädt …</p>}>
          <div hidden={view !== "manuskript"}>
            <ManuscriptEditor
              label="Manuskript"
              value={text}
              onChange={draft.editText}
              onSelect={canon.setMarked}
              onEnd={() => {
                setEnds((value) => value + 1);
              }}
              pictureSrc={(file) =>
                api.storyPicturePath(chapter.world, chapter.story, file)
              }
              insertion={insertion}
            />
            <ChapterLength
              world={chapter.world}
              story={chapter.story}
              chapter={chapter.number}
              text={text}
              summary={story.summary}
            />
          </div>
        </Suspense>
        <ErrorText message={draft.error} />
        {summarizing && (
          <p className="note" role="status">
            Kurzfassung wird erstellt …
          </p>
        )}
        {canon.canonNote !== null && (
          <p className="ok" role="status">
            {canon.canonNote}
          </p>
        )}
        {canon.taking !== null && (
          <div ref={factForm}>
            <CanonFact
              story={story}
              marked={canon.taking}
              onStory={onStory}
              onDone={canon.done}
              onCancel={canon.cancel}
            />
          </div>
        )}
        {summaryNote !== null && (
          <p className="error" role="alert">
            {summaryNote}
          </p>
        )}
      </WritingPanel>
    </section>
  );
}
