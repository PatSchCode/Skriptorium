import { api, CATEGORIES, type CanonEntry } from "../api";
import { useState } from "react";
import { appearanceOf, imageDescriptionOf } from "../imagePrompts";
import { MoreMenu } from "./Common";
import { LinkBox } from "./LinkBox";
import { AppearanceExtract } from "./AppearanceExtract";
import { FigureLooks } from "./FigureLooks";
import { EntryImages } from "./EntryImages";
import { EntryText } from "./EntryText";
import { IncomingLinks } from "./IncomingLinks";
import { timelineEvents } from "../timeline";
import { TimelineView } from "./TimelineView";

/**
 * A canon entry to read. Guests (entries of another world) cannot be changed here; the
 * character card download is offered outside the compact bar (step 6.9). A timeline entry
 * holding a list of dated events reads as a time line, with "+ Ereignis" outside the compact
 * bar (step 7.2); a timeline entry for a single event reads as text. The entry's images stand
 * above the text; they are changed outside the compact bar (step 7.6). Below the text stand the
 * entries of the world that refer to this one (step 9.4, ADR-093).
 */
export function EntryArticle({
  world,
  current,
  compact,
  entries,
  onOpen,
  onEdit,
  onSaved,
}: {
  world: string;
  current: CanonEntry;
  compact: boolean;
  /** The entries shown with the world; an `@Name` of the text that names one is a link. */
  entries?: readonly CanonEntry[];
  /** Opens the entry a link names (step 8.11, ADR-088). */
  onOpen?: (entry: string) => void;
  onEdit: () => void;
  /** Called after the entry was changed here (an event added to a timeline, an image). */
  onSaved: () => void;
}) {
  const guest = current.world !== world;
  const links =
    guest || entries === undefined || onOpen === undefined
      ? undefined
      : { entries: entries.filter((entry) => entry.world === world), onOpen };
  return (
    <article>
      <div className="row entry-head">
        <h2>{current.name}</h2>
        {!guest && (
          <button
            type="button"
            onClick={() => {
              onEdit();
            }}
          >
            Bearbeiten
          </button>
        )}
        {!compact && !guest && current.category === "figur" && (
          <MoreMenu name={current.name}>
            <a
              className="button"
              href={api.cardPath(world, current.id)}
              download={`${current.id}.card.json`}
            >
              ⇩ Figurenkarte
            </a>
          </MoreMenu>
        )}
      </div>
      {guest && (
        <p className="note">
          Gast aus einer anderen Welt – nur in deren Kanon zu ändern.
        </p>
      )}
      <p className="note">
        {CATEGORIES.find((c) => c.id === current.category)?.label}
        {current.aliases.length > 0 && ` · Auch: ${current.aliases.join(", ")}`}
        {current.status !== null && ` · ${current.status}`}
      </p>
      <EntryImages
        entry={current}
        editable={!compact && !guest}
        onChanged={() => {
          onSaved();
        }}
        onEdit={onEdit}
      />
      {!compact && !guest && current.category === "figur" && (
        <FigureLooksButton
          entry={current}
          onChanged={() => {
            onSaved();
          }}
        />
      )}
      {!compact && !guest && extractable(current) && (
        <AppearanceButton
          entry={current}
          onChanged={() => {
            onSaved();
          }}
        />
      )}
      {current.category === "zeitlinie" &&
      timelineEvents(current.body).some((event) => event.date !== null) ? (
        <TimelineView
          entry={current}
          editable={!compact && !guest}
          onSaved={onSaved}
        />
      ) : (
        <EntryText text={current.body} name={current.name} links={links} />
      )}
      {links !== undefined && <IncomingLinks current={current} links={links} />}
      {!compact && !guest && (
        <LinkBox
          // A change of the entry can change its state against the other worlds.
          key={`${current.name}\u0000${current.aliases.join(",")}\u0000${current.body}`}
          entry={current}
          onChanged={onSaved}
        />
      )}
    </article>
  );
}

/**
 * Entries whose looks can be taken out: places and items (10.3, ADR-108). Figures had it from
 * 7.16 on; since 11.5 the figure assistant takes its place (ADR-123).
 */
function extractable(entry: CanonEntry): boolean {
  return entry.category === "ort" || entry.category === "gegenstand";
}

/**
 * "✨ Aussehen festlegen" for a figure (step 11.5, ADR-123); shown always, to set the looks
 * anew too – the hint says whether a section "Aussehen" or an image description is missing.
 */
function FigureLooksButton({
  entry,
  onChanged,
}: {
  entry: CanonEntry;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <FigureLooks
        entry={entry}
        onChanged={onChanged}
        onClose={() => {
          setOpen(false);
        }}
      />
    );
  }
  const missing =
    appearanceOf(entry.body) === null
      ? "noch kein Abschnitt „Aussehen“"
      : imageDescriptionOf(entry.body) === null
        ? "noch keine Bildbeschreibung"
        : null;
  return (
    <p className="row appearance-hint">
      <button
        type="button"
        className="ghost"
        onClick={() => {
          setOpen(true);
        }}
      >
        ✨ Aussehen festlegen
      </button>
      {missing !== null && <span className="note">– {missing}</span>}
    </p>
  );
}

/**
 * "✨ Aussehen herauslösen" for a figure, a place or an item without a section "Aussehen"
 * (step 7.16, ADR-078; step 10.3, ADR-108); hidden once the entry names its looks.
 */
function AppearanceButton({
  entry,
  onChanged,
}: {
  entry: CanonEntry;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!open && appearanceOf(entry.body) !== null) {
    return null;
  }
  return open ? (
    <AppearanceExtract
      entry={entry}
      onChanged={onChanged}
      onClose={() => {
        setOpen(false);
      }}
    />
  ) : (
    <p className="row appearance-hint">
      <button
        type="button"
        className="ghost"
        onClick={() => {
          setOpen(true);
        }}
      >
        ✨ Aussehen herauslösen
      </button>
      <span className="note">– noch kein Abschnitt „Aussehen“</span>
    </p>
  );
}
