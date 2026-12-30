import { useState, type SyntheticEvent } from "react";
import {
  api,
  describeError,
  type ImportPreview,
  type ImportResult,
  type CharacterCard,
  type TranslatedMaterial,
} from "../api";
import { base64 } from "../files";
import { CardImport } from "./CardImport";
import { ErrorText, Field } from "./Common";
import { ChatImport } from "./ChatImport";
import { ImportReview } from "./ImportReview";

/** Files from SillyTavern: character cards (PNG, JSON) and lorebooks (JSON), step 6.8. */
const SILLYTAVERN = /\.(png|json)$/i;

/**
 * Import Markdown world material: preview, adjust categories and conflicts, take over. A file
 * from SillyTavern is translated into Markdown by the server first (step 6.8, ADR-065); a
 * character card gets its own page and becomes a figure (step 12.3, ADR-137); chats from
 * TypingMind are read by the AI into Markdown (step 11.19, ADR-130).
 */
export function Import({
  world,
  onImported,
}: {
  world: string;
  onImported: () => void;
}) {
  const [markdown, setMarkdown] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  // Counts the previews, so that each starts with fresh choices.
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Where the Markdown came from (a SillyTavern file, TypingMind chats) and what to say about it.
  const [translated, setTranslated] = useState<{
    origin: string;
    notes: string[];
  } | null>(null);
  // A recognised character card with what it needs for its own page (step 12.3).
  const [card, setCard] = useState<{
    card: CharacterCard;
    material: TranslatedMaterial;
    fileName: string;
    portrait: { content: string; file: Blob } | null;
  } | null>(null);
  const [cardDone, setCardDone] = useState<string | null>(null);

  async function loadPreview(text: string) {
    setError(null);
    setResult(null);
    try {
      setPreview(await api.previewImport(world, text));
      setRound((count) => count + 1);
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  async function readFile(file: File | undefined) {
    if (file === undefined) {
      return;
    }
    setTranslated(null);
    setCard(null);
    setCardDone(null);
    if (!SILLYTAVERN.test(file.name)) {
      setMarkdown(await file.text());
      return;
    }
    setError(null);
    let material: TranslatedMaterial;
    let content: string;
    try {
      content = await base64(file);
      material = await api.translateSillyTavern(world, content);
    } catch (reason: unknown) {
      setError(describeError(reason));
      return;
    }
    if (material.card) {
      setPreview(null);
      setResult(null);
      setCard({
        card: material.card,
        material,
        fileName: file.name,
        portrait: /\.png$/i.test(file.name) ? { content, file } : null,
      });
      return;
    }
    await takeAsMaterial(material, file.name);
  }

  /** The translated Markdown into the field and on to the usual preview (ADR-065). */
  async function takeAsMaterial(material: TranslatedMaterial, name: string) {
    setMarkdown(material.markdown);
    setTranslated({
      origin: `Aus „${name}“ übersetzt.`,
      notes: material.not_taken_over,
    });
    await loadPreview(material.markdown);
  }

  if (card !== null) {
    return (
      <section className="card">
        <h2>Figur importieren</h2>
        <CardImport
          world={world}
          card={card.card}
          fileName={card.fileName}
          portrait={card.portrait}
          onApplied={(message) => {
            setCard(null);
            setCardDone(message);
            onImported();
          }}
          onAsMaterial={() => {
            setCard(null);
            void takeAsMaterial(card.material, card.fileName);
          }}
        />
        <button
          type="button"
          className="link"
          onClick={() => {
            setCard(null);
          }}
        >
          Abbrechen
        </button>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Welt-Material importieren</h2>
      <form
        onSubmit={(event: SyntheticEvent) => {
          event.preventDefault();
          void loadPreview(markdown);
        }}
      >
        <Field label="Datei">
          <input
            type="file"
            accept=".md,.markdown,.txt,.json,.png,text/markdown,text/plain,application/json,image/png"
            onChange={(event) => void readFile(event.target.files?.[0])}
          />
        </Field>
        <p className="note">
          Markdown (.md, .txt) oder aus SillyTavern: Figurenkarte (.png, .json)
          oder Lorebook (.json)
        </p>
        <Field label="oder Text einfügen">
          <textarea
            rows={8}
            value={markdown}
            onChange={(event) => {
              setMarkdown(event.target.value);
            }}
          />
        </Field>
        {translated !== null && (
          <div className="import-note" role="status">
            <strong>{translated.origin}</strong>
            {translated.notes.length > 0 && (
              <ul>
                {translated.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <button
          type="submit"
          className="primary"
          disabled={markdown.trim() === ""}
        >
          Vorschau
        </button>
      </form>
      <ErrorText message={error} />
      {cardDone !== null && (
        <p className="ok" role="status">
          {cardDone}
        </p>
      )}
      <ChatImport
        world={world}
        onResult={(text, note) => {
          setMarkdown(text);
          setTranslated({ origin: note, notes: [] });
          void loadPreview(text);
        }}
      />
      {preview !== null && (
        <ImportReview
          key={round}
          world={world}
          markdown={markdown}
          preview={preview}
          onApplied={(applied) => {
            setResult(applied);
            setPreview(null);
            onImported();
          }}
        />
      )}
      {result !== null && (
        <p className="ok">
          Übernommen: {result.created.length} neu, {result.overwritten.length}{" "}
          überschrieben, {result.skipped.length} übersprungen.
        </p>
      )}
    </section>
  );
}
