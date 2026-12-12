import { api, ApiError, describeError, type CharacterCard } from "../api";
import { base64, shrinkImage } from "../files";

/**
 * Pictures a card names only by address (step 12.6, ADR-139, mockup 11.32). Nothing is fetched
 * before the owner clicks "Vorschau laden"; the server fetches each picture on its own and
 * checks it, a refused one shows its reason and the others go on. Only the ticked ones become
 * pictures of the figure, each shrunk and encoded anew in the browser before the upload.
 */
export interface CardPicture {
  url: string;
  kind: CharacterCard["images"][number]["kind"];
  label: string;
  hint: string;
  state:
    | { kind: "offen" }
    | { kind: "laedt" }
    | { kind: "da"; content: string; media_type: string }
    | { kind: "abgelehnt"; message: string };
  chosen: boolean;
}

/** As many fetches at once as the server allows (ADR-139 rule 5). */
const AT_ONCE = 3;
const HINT_WORDS = 6;

function hintOf(text: string): string {
  const words = text
    .trim()
    .replace(/^[*_]+|[*_]+$/g, "")
    .split(/\s+/);
  const head = words.slice(0, HINT_WORDS).join(" ");
  return words.length > HINT_WORDS ? `„${head} …“` : `„${head}“`;
}

/** The pictures of a card with labels; nothing loaded, nothing chosen. */
export function cardPictures(card: CharacterCard): CardPicture[] {
  let notes = 0;
  return card.images.map((image) => {
    let label = "Kartenbild (Porträt)";
    let hint = "Bild der Figur";
    if (image.kind === "scene") {
      const at = card.scenes.findIndex((scene) => scene.image === image.url);
      label = at < 0 ? "Szenenbild" : `Szene ${String(at + 1)}`;
      hint = at < 0 ? "Szene" : hintOf(card.scenes[at]?.text ?? "");
    } else if (image.kind === "notes") {
      notes += 1;
      label = `Notizen, Bild ${String(notes)}`;
      hint = "Notizen des Erstellers";
    }
    return {
      url: image.url,
      kind: image.kind,
      label,
      hint,
      state: { kind: "offen" },
      chosen: false,
    };
  });
}

/** The hosts of the pictures, for the button: at most two, then "u. a.". */
export function hostsOf(pictures: CardPicture[]): string {
  const hosts = [
    ...new Set(
      pictures.map((picture) => {
        try {
          return new URL(picture.url).hostname;
        } catch {
          return "";
        }
      }),
    ),
  ].filter((host) => host !== "");
  return hosts.length > 2
    ? `${hosts.slice(0, 2).join(", ")} u. a.`
    : hosts.join(", ");
}

/**
 * Fetches every picture not yet there, at most three at once; `update` gets each new state.
 * After loading, the portrait is ticked when the card brings no PNG portrait of its own. Once the
 * server's limit per minute is used up (429), no further picture is asked for; they stay open.
 */
export async function loadPictures(
  pictures: CardPicture[],
  withPngPortrait: boolean,
  update: (at: number, change: Partial<CardPicture>) => void,
): Promise<void> {
  const waiting = pictures
    .map((picture, at) => ({ picture, at }))
    .filter(({ picture }) => picture.state.kind !== "da");
  let next = 0;
  let limited = false;
  async function worker(): Promise<void> {
    for (;;) {
      const item = limited ? undefined : waiting[next];
      next += 1;
      if (item === undefined) {
        return;
      }
      update(item.at, { state: { kind: "laedt" } });
      try {
        const image = await api.fetchCardImage(item.picture.url);
        update(item.at, {
          state: { kind: "da", ...image },
          chosen: item.picture.kind === "portrait" && !withPngPortrait,
        });
      } catch (reason: unknown) {
        limited ||= reason instanceof ApiError && reason.status === 429;
        update(item.at, {
          state: { kind: "abgelehnt", message: describeError(reason) },
          chosen: false,
        });
      }
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
}

function blobOf(content: string, type: string): Blob {
  const binary = atob(content);
  const bytes = new Uint8Array(binary.length);
  for (let at = 0; at < binary.length; at++) {
    bytes[at] = binary.charCodeAt(at);
  }
  return new Blob([bytes], { type });
}

/**
 * Adds the ticked pictures to the figure; returns a sentence for the message after the import,
 * empty without ticked pictures.
 */
export async function addPictures(
  pictures: CardPicture[],
  world: string,
  figure: string,
): Promise<string> {
  let added = 0;
  const missing: string[] = [];
  for (const picture of pictures) {
    if (!picture.chosen || picture.state.kind !== "da") {
      continue;
    }
    try {
      const fresh = await shrinkImage(
        blobOf(picture.state.content, picture.state.media_type),
      );
      await api.addImage(world, figure, await base64(fresh));
      added += 1;
    } catch (reason: unknown) {
      missing.push(`${picture.label}: ${describeError(reason)}`);
    }
  }
  const parts: string[] = [];
  if (added > 0) {
    parts.push(
      added === 1
        ? "1 Bild der Karte ist dabei."
        : `${String(added)} Bilder der Karte sind dabei.`,
    );
  }
  if (missing.length > 0) {
    parts.push(`Es fehlt ${missing.join("; ")}.`);
  }
  return parts.join(" ");
}

/** The section "Bilder" of the import page. */
export function PictureChoice({
  pictures,
  loading,
  onLoad,
  onChange,
}: {
  pictures: CardPicture[];
  loading: boolean;
  onLoad: () => void;
  onChange: (pictures: CardPicture[]) => void;
}) {
  const open = pictures.filter((picture) => picture.state.kind !== "da");
  const loaded = pictures.some((picture) => picture.state.kind === "da");
  const refused = pictures.filter(
    (picture) => picture.state.kind === "abgelehnt",
  ).length;
  function choose(take: (picture: CardPicture) => boolean) {
    onChange(
      pictures.map((picture) => ({
        ...picture,
        chosen: picture.state.kind === "da" && take(picture),
      })),
    );
  }
  const button =
    open.length === pictures.length
      ? `Vorschau laden (${String(pictures.length)} ${
          pictures.length === 1 ? "Bild" : "Bilder"
        } von ${hostsOf(pictures)})`
      : `Fehlende noch einmal laden (${String(open.length)})`;
  return (
    <section className="card">
      <h2>
        Bilder <span className="badge">{pictures.length}</span>
      </h2>
      <p className="note">
        Die Karte verweist auf Bilder im Internet. Ohne Klick wird nichts
        geladen. Der Server holt jedes Bild selbst und prüft es: nur sichere
        Adressen (https), keine Adressen im eigenen Netz, nur PNG, JPEG oder
        WebP bis 12 MB. Was nicht passt, wird mit Grund genannt, der Rest läuft
        weiter. Angekreuzte Bilder werden Bilder der Figur.
      </p>
      {open.length > 0 && (
        <div className="row">
          <button type="button" disabled={loading} onClick={onLoad}>
            {loading ? "Bilder werden geladen …" : button}
          </button>
        </div>
      )}
      {refused > 0 && !loading && (
        <p className="note" role="status">
          {refused === 1
            ? "1 Bild wurde nicht geholt, der Grund steht dabei."
            : `${String(refused)} Bilder wurden nicht geholt, der Grund steht jeweils dabei.`}
        </p>
      )}
      <ul className="picture-tiles">
        {pictures.map((picture, at) => (
          <li key={picture.url}>
            <label className="picture-tile">
              <span className="picture-thumb">
                {picture.state.kind === "da" ? (
                  <img
                    src={`data:${picture.state.media_type};base64,${picture.state.content}`}
                    alt={picture.label}
                  />
                ) : picture.state.kind === "laedt" ? (
                  "lädt …"
                ) : (
                  "Bild"
                )}
              </span>
              <span className="picture-name">
                <input
                  type="checkbox"
                  aria-label={picture.label}
                  checked={picture.chosen}
                  disabled={picture.state.kind !== "da"}
                  onChange={(event) => {
                    onChange(
                      pictures.map((each, index) =>
                        index === at
                          ? { ...each, chosen: event.target.checked }
                          : each,
                      ),
                    );
                  }}
                />
                {picture.label}
              </span>
              <small>{picture.hint}</small>
              {picture.state.kind === "abgelehnt" && (
                <small className="picture-refused">
                  {picture.state.message}
                </small>
              )}
            </label>
          </li>
        ))}
      </ul>
      {loaded && (
        <div className="row">
          <button
            type="button"
            onClick={() => {
              choose(() => true);
            }}
          >
            Alle
          </button>
          <button
            type="button"
            onClick={() => {
              choose(() => false);
            }}
          >
            Keine
          </button>
        </div>
      )}
    </section>
  );
}
