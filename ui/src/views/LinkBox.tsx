import { useCallback, useState } from "react";
import {
  api,
  describeError,
  type CanonEntry,
  type CopyTarget,
  type EntryRef,
  type LinkGroup,
  type LinkedEntry,
} from "../api";
import { linkPath } from "../paths";
import { useLoad } from "../useLoad";
import { ErrorText } from "./Common";
import { StateBadge } from "./CanonLinks";

/**
 * Box "In anderen Welten" on an entry page (steps 11.20 and 11.22, ADR-131, ADR-132): copy the
 * entry into other worlds, see where the copies stand and take a change over with one click,
 * without the AI. Rows keep fixed columns: world, state, action.
 */
export function LinkBox({
  entry,
  onChanged,
}: {
  entry: CanonEntry;
  /** Called after this entry itself was changed (a change taken over from elsewhere). */
  onChanged?: () => void;
}) {
  const [round, setRound] = useState(0);
  const load = useCallback(
    () => api.linkGroupOf(entry.world, entry.id),
    [entry.world, entry.id],
  );
  const { data, error } = useLoad(load, round);
  const [actionError, setActionError] = useState<string | null>(null);
  const [mode, setMode] = useState<"copy" | "link" | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const group = data?.group ?? null;

  async function act(
    action: () => Promise<unknown>,
    message: string | null = null,
    changesThis = false,
  ) {
    setActionError(null);
    setDone(null);
    try {
      await action();
      setRound((value) => value + 1);
      setDone(message);
      if (changesThis) {
        onChanged?.();
      }
    } catch (reason: unknown) {
      setActionError(describeError(reason));
    }
  }

  if (data === undefined) {
    return <ErrorText message={error} />;
  }
  const self: EntryRef = { world: entry.world, entry: entry.id };
  const own = group?.entries.find(
    (member) => member.world === entry.world && member.entry === entry.id,
  );
  const others = (group?.entries ?? []).filter((member) => member !== own);
  const ref = (member: LinkedEntry): EntryRef => ({
    world: member.world,
    entry: member.entry,
  });
  const behind = others.filter((member) => member.state === "alt");
  const different = others.filter(
    (member) => member.state === "verschieden" || member.state === "offen",
  );

  function action(member: LinkedEntry) {
    if (group === null || own === undefined) {
      return null;
    }
    if (member.state === "alt" && own.state === "neu") {
      return (
        <button
          type="button"
          onClick={() =>
            void act(
              () => api.takeOver(group.id, self, [ref(member)]),
              `Übernommen in ${member.world_name}.`,
            )
          }
        >
          Änderung übernehmen
        </button>
      );
    }
    if (member.state === "neu" && own.state !== "neu") {
      return (
        <button
          type="button"
          onClick={() =>
            void act(
              () => api.takeOver(group.id, ref(member), [self]),
              `Von ${member.world_name} übernommen.`,
              true,
            )
          }
        >
          Von dort übernehmen
        </button>
      );
    }
    if (member.state === "eigen") {
      return (
        <button
          type="button"
          onClick={() =>
            void act(
              () => api.takeOver(group.id, self, [ref(member)]),
              `${member.world_name} wieder angeglichen.`,
            )
          }
        >
          Diesen Stand übernehmen
        </button>
      );
    }
    if (member.state === "verschieden" || member.state === "offen") {
      return (
        <button
          type="button"
          onClick={() => {
            openLink(group.id);
          }}
        >
          Unterschied ansehen
        </button>
      );
    }
    return null;
  }

  return (
    <section className="link-box" aria-label="In anderen Welten">
      <h3>In anderen Welten</h3>
      {group === null && mode === null && (
        <p className="note">Noch in keiner anderen Welt.</p>
      )}
      {others.map((member) => (
        <div key={`${member.world}/${member.entry}`} className="link-row box">
          <span className="link-world">{member.world_name}</span>
          <span>
            <StateBadge state={member.state} />
          </span>
          <span className="row">{action(member)}</span>
        </div>
      ))}
      {own !== undefined && own.state === "eigen" && (
        <p className="note">
          Dieser Eintrag bleibt hier bewusst anders. „Von dort übernehmen“
          gleicht ihn wieder an.
        </p>
      )}
      {own !== undefined && own.state === "neu" && behind.length > 0 && (
        <p className="note">
          „Änderung übernehmen“ ersetzt den Eintrag dort durch diesen. Keine KI,
          keine Kosten.
        </p>
      )}
      {own !== undefined && different.length > 0 && (
        <p className="note">
          {own.state === "verschieden"
            ? "Auch hier wurde seit der letzten Kopie geändert. Wähle eine Fassung, oder die KI führt sie zusammen."
            : "Die Fassungen unterscheiden sich."}
        </p>
      )}
      {mode === "copy" && (
        <CopyDialog
          entry={entry}
          onCopied={(worlds) => {
            setMode(null);
            setDone(`Kopiert nach ${worlds}.`);
            setRound((value) => value + 1);
          }}
          onCancel={() => {
            setMode(null);
          }}
        />
      )}
      {mode === "link" && (
        <LinkPicker
          entry={entry}
          onLinked={(linked) => {
            openLink(linked.id);
          }}
          onCancel={() => {
            setMode(null);
          }}
        />
      )}
      {mode === null && (
        <div className="row">
          {group !== null && own?.state === "neu" && behind.length > 0 && (
            <button
              type="button"
              className="primary"
              onClick={() =>
                void act(
                  () => api.takeOver(group.id, self),
                  "In alle übernommen.",
                )
              }
            >
              In alle übernehmen
            </button>
          )}
          {group !== null &&
            own !== undefined &&
            (own.state === "verschieden" || own.state === "offen") && (
              <button
                type="button"
                onClick={() =>
                  void act(
                    () => api.takeOver(group.id, self),
                    "Diese Fassung gilt jetzt überall.",
                  )
                }
              >
                Diese Fassung überall
              </button>
            )}
          <button
            type="button"
            className={group === null ? "primary" : undefined}
            onClick={() => {
              setDone(null);
              setMode("copy");
            }}
          >
            {group === null
              ? "In andere Welten kopieren …"
              : "In weitere Welten kopieren …"}
          </button>
          {group !== null &&
            own !== undefined &&
            own.state !== "gleich" &&
            own.state !== "eigen" &&
            own.state !== "neu" && (
              <button
                type="button"
                onClick={() =>
                  void act(
                    () => api.keepOwn(group.id, self),
                    "Bleibt hier bewusst anders.",
                  )
                }
              >
                Hier bewusst anders lassen
              </button>
            )}
          {group === null ? (
            <button
              type="button"
              className="link"
              onClick={() => {
                setMode("link");
              }}
            >
              Mit vorhandenem Eintrag verknüpfen …
            </button>
          ) : (
            <button
              type="button"
              className="link"
              onClick={() =>
                void act(
                  () => api.unlinkEntry(group.id, self),
                  "Aus der Gruppe gelöst.",
                )
              }
            >
              Aus Gruppe lösen
            </button>
          )}
        </div>
      )}
      {done !== null && <p className="ok">{done}</p>}
      <ErrorText message={actionError} />
    </section>
  );
}

/**
 * Opens the page of the group. The box also stands on pages rendered without a router (tests,
 * the compact canon beside the manuscript), so it goes by the hash the router reads.
 */
function openLink(group: string) {
  window.location.hash = linkPath(group);
}

const TARGET_NOTES: Record<
  CopyTarget["state"],
  (target: CopyTarget) => string
> = {
  neu: () => "gibt es dort noch nicht – wird neu angelegt",
  ersetzt: (target) =>
    `dort gibt es schon „${target.name ?? ""}“ – wird durch die Kopie ersetzt und verknüpft`,
  verknuepft: () => "schon verknüpft – wird auf diesen Stand gebracht",
  andere_gruppe: (target) =>
    `„${target.name ?? ""}“ ist dort schon mit anderen Welten verknüpft`,
};

/** Choose the worlds to copy the entry into (ADR-132); no AI, no cost. */
function CopyDialog({
  entry,
  onCopied,
  onCancel,
}: {
  entry: CanonEntry;
  onCopied: (worlds: string) => void;
  onCancel: () => void;
}) {
  const load = useCallback(
    () => api.copyTargets(entry.world, entry.id),
    [entry.world, entry.id],
  );
  const targets = useLoad(load);
  const [chosen, setChosen] = useState<string[]>([]);
  const [images, setImages] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const list = targets.data?.targets ?? [];
  const count = chosen.length;

  async function copy() {
    setWorking(true);
    setError(null);
    try {
      await api.copyEntry(
        { world: entry.world, entry: entry.id },
        chosen,
        images && entry.images.length > 0,
      );
      onCopied(
        list
          .filter((target) => chosen.includes(target.world))
          .map((target) => target.world_name)
          .join(", "),
      );
    } catch (reason: unknown) {
      setError(describeError(reason));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div
      className="link-dialog"
      role="group"
      aria-label="In andere Welten kopieren"
    >
      <h4>„{entry.name}“ in andere Welten kopieren</h4>
      {targets.data !== undefined && list.length === 0 && (
        <p className="note">Es gibt keine andere offene Welt.</p>
      )}
      {list.map((target) => (
        <label key={target.world} className="link-row pick">
          <input
            type="checkbox"
            disabled={target.state === "andere_gruppe"}
            checked={chosen.includes(target.world)}
            onChange={(event) => {
              setChosen((current) =>
                event.target.checked
                  ? [...current, target.world]
                  : current.filter((world) => world !== target.world),
              );
            }}
          />
          <span>{target.world_name}</span>
          <span className="link-sub note">
            {TARGET_NOTES[target.state](target)}
          </span>
        </label>
      ))}
      {entry.images.length > 0 && (
        <label className="link-row pick">
          <input
            type="checkbox"
            checked={images}
            onChange={(event) => {
              setImages(event.target.checked);
            }}
          />
          <span>Bilder mitkopieren</span>
          <span className="link-sub note">
            {entry.images.length === 1
              ? "1 Bild"
              : `${String(entry.images.length)} Bilder`}
            , nur in neu angelegte Einträge; Kartenpunkte bleiben je Welt
          </span>
        </label>
      )}
      <p className="note">
        Kopiert werden Name, Aliasse, Kategorie und Text. Keine KI-Anfrage,
        keine Kosten.
      </p>
      <ErrorText message={targets.error ?? error} />
      <div className="row">
        <button
          type="button"
          className="primary"
          disabled={count === 0 || working}
          onClick={() => void copy()}
        >
          {count === 1
            ? "In 1 Welt kopieren"
            : `In ${String(count)} Welten kopieren`}
        </button>
        <button type="button" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}

/** Choose the world and the entry to link with. */
function LinkPicker({
  entry,
  onLinked,
  onCancel,
}: {
  entry: CanonEntry;
  onLinked: (group: LinkGroup) => void;
  onCancel: () => void;
}) {
  const loadWorlds = useCallback(() => api.worlds(), []);
  const worlds = useLoad(loadWorlds);
  const others = (worlds.data ?? []).filter(
    (world) => world.id !== entry.world && !world.archived,
  );
  const [world, setWorld] = useState("");
  const loadEntries = useCallback(
    () => (world === "" ? Promise.resolve([]) : api.entries(world)),
    [world],
  );
  const entries = useLoad(loadEntries);
  const [chosen, setChosen] = useState("");
  const [error, setError] = useState<string | null>(null);
  const list = (entries.data ?? []).filter((item) => item.world === world);

  async function link() {
    setError(null);
    try {
      onLinked(
        await api.linkEntries([
          { world: entry.world, entry: entry.id },
          { world, entry: chosen },
        ]),
      );
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  return (
    <div className="stack">
      <div className="link-row pick-row">
        <label htmlFor="link-world">Welt</label>
        <select
          id="link-world"
          value={world}
          onChange={(event) => {
            setWorld(event.target.value);
            setChosen("");
          }}
        >
          <option value="">– wählen –</option>
          {others.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div className="link-row pick-row">
        <label htmlFor="link-entry">Eintrag</label>
        <select
          id="link-entry"
          value={chosen}
          disabled={world === ""}
          onChange={(event) => {
            setChosen(event.target.value);
          }}
        >
          <option value="">– wählen –</option>
          {list.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <ErrorText message={worlds.error ?? entries.error ?? error} />
      <div className="row">
        <button
          type="button"
          className="primary"
          disabled={world === "" || chosen === ""}
          onClick={() => void link()}
        >
          Verknüpfen und Fassungen ansehen …
        </button>
        <button type="button" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}
