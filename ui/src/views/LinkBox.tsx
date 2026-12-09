import { useCallback, useState } from "react";
import { api, describeError, type CanonEntry, type LinkGroup } from "../api";
import { linkPath } from "../paths";
import { useLoad } from "../useLoad";
import { ErrorText } from "./Common";
import { StateBadge } from "./CanonLinks";

/**
 * Box on an entry page (step 11.20, ADR-131): the entries of other worlds this entry is linked
 * with and their state, or a way to link it with an entry of another world.
 */
export function LinkBox({ entry }: { entry: CanonEntry }) {
  const [round, setRound] = useState(0);
  const load = useCallback(
    () => api.linkGroupOf(entry.world, entry.id),
    [entry.world, entry.id],
  );
  const { data, error } = useLoad(load, round);
  const [actionError, setActionError] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);
  const group = data?.group ?? null;

  async function act(action: () => Promise<unknown>) {
    setActionError(null);
    try {
      await action();
      setRound((value) => value + 1);
    } catch (reason: unknown) {
      setActionError(describeError(reason));
    }
  }

  if (data === undefined) {
    return <ErrorText message={error} />;
  }
  const self = { world: entry.world, entry: entry.id };
  const own = group?.entries.find(
    (member) => member.world === entry.world && member.entry === entry.id,
  );
  return (
    <section className="link-box" aria-label="Verknüpfte Einträge">
      {group === null ? (
        linking ? (
          <LinkPicker
            entry={entry}
            onLinked={(linked) => {
              openLink(linked.id);
            }}
            onCancel={() => {
              setLinking(false);
            }}
          />
        ) : (
          <button
            type="button"
            className="link"
            onClick={() => {
              setLinking(true);
            }}
          >
            Mit Eintrag einer anderen Welt verknüpfen …
          </button>
        )
      ) : (
        <>
          <h3>Verknüpft mit</h3>
          {group.entries
            .filter((member) => member !== own)
            .map((member) => (
              <div
                key={`${member.world}/${member.entry}`}
                className="link-row plain"
              >
                <span className="link-world">{member.world_name}</span>
                <StateBadge state={member.state} />
                <span className="link-span">{member.name}</span>
              </div>
            ))}
          {own !== undefined && own.state !== "gleich" && (
            <p className="note">
              Dieser Eintrag: <StateBadge state={own.state} />
            </p>
          )}
          <div className="row">
            <button
              type="button"
              onClick={() => {
                openLink(group.id);
              }}
            >
              Angleichen …
            </button>
            {own !== undefined &&
              (own.state === "geaendert" || own.state === "offen") && (
                <button
                  type="button"
                  onClick={() =>
                    void act(() => api.acceptEntry(group.id, self))
                  }
                >
                  Abweichung behalten
                </button>
              )}
            <button
              type="button"
              className="link"
              onClick={() => void act(() => api.unlinkEntry(group.id, self))}
            >
              Aus Gruppe lösen
            </button>
          </div>
        </>
      )}
      <ErrorText message={actionError} />
    </section>
  );
}

/**
 * Opens the alignment page. The box also stands on pages rendered without a router (tests,
 * the compact canon beside the manuscript), so it goes by the hash the router reads.
 */
function openLink(group: string) {
  window.location.hash = linkPath(group);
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
          Verknüpfen und angleichen …
        </button>
        <button type="button" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}
