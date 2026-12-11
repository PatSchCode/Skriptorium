import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CharacterCard } from "../api";
import { fail, fakeApi, ok } from "../../fake-api";
import {
  addPictures,
  cardPictures,
  hostsOf,
  loadPictures,
  PictureChoice,
  type CardPicture,
} from "./CardPictures";

vi.mock("../files", () => ({
  shrinkImage: vi.fn((blob: Blob) => Promise.resolve(blob)),
  base64: vi.fn(() => Promise.resolve("TkVV")),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

const CARD: CharacterCard = {
  name: "Mira",
  aliases: [],
  creator: "",
  traits: [],
  lore: [],
  scenes: [
    { text: "Ohne Bild.", image: null },
    {
      text: "Mira lehnt an der Wand und wartet auf den Regen.",
      image: "https://cdn.example/szene.webp",
    },
  ],
  dialogs: [],
  images: [
    { url: "https://avatars.example/mira.png", kind: "portrait" },
    { url: "https://cdn.example/szene.webp", kind: "scene" },
    { url: "https://cdn.example/fremd.png", kind: "scene" },
    { url: "https://bilder.example/n1.jpg", kind: "notes" },
    { url: "https://bilder.example/n2.jpg", kind: "notes" },
  ],
};

const IMAGE = { content: "QklMRA==", media_type: "image/png" };

function routes(refused: Record<string, [number, string]> = {}) {
  return {
    "POST /api/import/image": (body: unknown) => {
      const url = (body as { url: string }).url;
      const failure = refused[url];
      return failure === undefined
        ? ok(IMAGE)()
        : fail(failure[0], failure[1])();
    },
  };
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function loaded(pictures: CardPicture[]): CardPicture[] {
  return pictures.map((picture) => ({
    ...picture,
    state: { kind: "da" as const, ...IMAGE },
  }));
}

function nth(pictures: CardPicture[], at: number): CardPicture {
  const found = pictures[at];
  if (found === undefined) {
    throw new Error(`kein Bild ${String(at)}`);
  }
  return found;
}

describe("Pictures of a card by address (step 12.6)", () => {
  it("labels portrait, scenes and notes, nothing loaded or chosen", () => {
    const pictures = cardPictures(CARD);
    expect(pictures.map((picture) => [picture.label, picture.hint])).toEqual([
      ["Kartenbild (Porträt)", "Bild der Figur"],
      ["Szene 2", "„Mira lehnt an der Wand und …“"],
      ["Szenenbild", "Szene"],
      ["Notizen, Bild 1", "Notizen des Erstellers"],
      ["Notizen, Bild 2", "Notizen des Erstellers"],
    ]);
    expect(pictures.every((picture) => picture.state.kind === "offen")).toBe(
      true,
    );
    expect(pictures.some((picture) => picture.chosen)).toBe(false);
    const short = cardPictures({
      ...CARD,
      scenes: [{ text: "Kurz.", image: "https://a.example/x.png" }],
      images: [{ url: "https://a.example/x.png", kind: "scene" }],
    });
    expect(short[0]?.hint).toBe("„Kurz.“");
  });

  it("names at most two hosts", () => {
    const pictures = cardPictures(CARD);
    expect(hostsOf(pictures.slice(0, 1))).toBe("avatars.example");
    expect(hostsOf(pictures.slice(0, 2))).toBe("avatars.example, cdn.example");
    expect(hostsOf(pictures)).toBe("avatars.example, cdn.example u. a.");
    expect(hostsOf([{ ...nth(pictures, 0), url: "kaputt" }])).toBe("");
  });

  it("loads each picture on its own, three at once; a refusal keeps its reason", async () => {
    let running = 0;
    let most = 0;
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_: string, init?: RequestInit) => {
        const url = (JSON.parse(init?.body as string) as { url: string }).url;
        calls.push(url);
        running += 1;
        most = Math.max(most, running);
        await new Promise((resolve) => setTimeout(resolve, 5));
        running -= 1;
        return url === "https://cdn.example/fremd.png"
          ? json(422, {
              detail:
                "Zeigt auf eine Adresse im eigenen Netz, aus Sicherheitsgründen gesperrt.",
            })
          : json(200, IMAGE);
      }),
    );
    let pictures = cardPictures(CARD);
    const seen: string[] = [];
    await loadPictures(pictures, false, (at, change) => {
      pictures = pictures.map((each, index) =>
        index === at ? { ...each, ...change } : each,
      );
      seen.push(`${String(at)}:${change.state?.kind ?? ""}`);
    });
    expect(calls).toHaveLength(5);
    expect(most).toBe(3);
    expect(seen.filter((entry) => entry.endsWith(":laedt"))).toHaveLength(5);
    expect(pictures.map((picture) => picture.state.kind)).toEqual([
      "da",
      "da",
      "abgelehnt",
      "da",
      "da",
    ]);
    expect(pictures[2]?.state).toEqual({
      kind: "abgelehnt",
      message:
        "Zeigt auf eine Adresse im eigenen Netz, aus Sicherheitsgründen gesperrt.",
    });
    // Without a PNG portrait the portrait of the address is ticked, nothing else.
    expect(pictures.map((picture) => picture.chosen)).toEqual([
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it("loads only what is missing and leaves the portrait to the PNG card", async () => {
    const { calls } = fakeApi(routes());
    let pictures = cardPictures(CARD);
    pictures = [
      { ...nth(pictures, 0), state: { kind: "da" as const, ...IMAGE } },
      nth(pictures, 1),
    ];
    const portraitAddress = cardPictures(CARD).slice(0, 1);
    await loadPictures(pictures, true, (at, change) => {
      pictures = pictures.map((each, index) =>
        index === at ? { ...each, ...change } : each,
      );
    });
    expect(calls.map((call) => call.body)).toEqual([
      { url: "https://cdn.example/szene.webp" },
    ]);
    let again = portraitAddress;
    await loadPictures(again, true, (at, change) => {
      again = again.map((each, index) =>
        index === at ? { ...each, ...change } : each,
      );
    });
    expect(again[0]?.chosen).toBe(false);
  });

  it("adds the ticked pictures, shrunk anew, and names what failed", async () => {
    const { calls } = fakeApi({
      "POST /api/worlds/w/entries/mira/images": (body: unknown) =>
        (body as { content: string }).content === "TkVV" &&
        calls.filter((call) => call.path.endsWith("/images")).length === 2
          ? fail(413, "Zu groß")()
          : ok({})(),
    });
    const pictures = loaded(cardPictures(CARD)).map((picture, at) => ({
      ...picture,
      chosen: at !== 4,
    }));
    pictures[3] = {
      ...nth(pictures, 3),
      state: { kind: "abgelehnt", message: "x" },
    };
    const message = await addPictures(pictures, "w", "mira");
    expect(calls.filter((call) => call.path.endsWith("/images"))).toHaveLength(
      3,
    );
    expect(message).toBe(
      "2 Bilder der Karte sind dabei. Es fehlt Szene 2: Zu groß.",
    );
    expect(await addPictures([], "w", "mira")).toBe("");
    const one = loaded(cardPictures(CARD))
      .slice(0, 1)
      .map((picture) => ({ ...picture, chosen: true }));
    fakeApi({ "POST /api/worlds/w/entries/mira/images": ok({}) });
    expect(await addPictures(one, "w", "mira")).toBe(
      "1 Bild der Karte ist dabei.",
    );
  });
});

describe("The limit per minute", () => {
  it("stops asking once the server says 429 and leaves the rest open", async () => {
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        calls += 1;
        return Promise.resolve(
          json(429, {
            detail: "Zu viele Abrufe in kurzer Zeit, bitte gleich noch einmal.",
          }),
        );
      }),
    );
    let pictures = cardPictures(CARD);
    await loadPictures(pictures, true, (at, change) => {
      pictures = pictures.map((each, index) =>
        index === at ? { ...each, ...change } : each,
      );
    });
    expect(calls).toBe(3);
    expect(pictures.map((picture) => picture.state.kind)).toEqual([
      "abgelehnt",
      "abgelehnt",
      "abgelehnt",
      "offen",
      "offen",
    ]);
  });
});

function Harness({ start }: { start: CardPicture[] }) {
  const [pictures, setPictures] = useState(start);
  const [loading, setLoading] = useState(false);
  return (
    <PictureChoice
      pictures={pictures}
      loading={loading}
      onLoad={() => {
        setLoading(true);
        void loadPictures(pictures, true, (at, change) => {
          setPictures((current) =>
            current.map((each, index) =>
              index === at ? { ...each, ...change } : each,
            ),
          );
        }).finally(() => {
          setLoading(false);
        });
      }}
      onChange={setPictures}
    />
  );
}

describe("The section Bilder", () => {
  it("loads on click, shows reasons, ticks all or none", async () => {
    fakeApi(
      routes({
        "https://bilder.example/n1.jpg": [422, "Größer als 12 MB."],
        "https://bilder.example/n2.jpg": [
          422,
          "Keine Bilddatei (erlaubt sind PNG, JPEG und WebP).",
        ],
      }),
    );
    const user = userEvent.setup();
    render(<Harness start={cardPictures(CARD)} />);
    expect(screen.getByRole("checkbox", { name: "Szene 2" })).toHaveProperty(
      "disabled",
      true,
    );
    expect(screen.queryByRole("button", { name: "Alle" })).toBeNull();
    await user.click(
      screen.getByRole("button", {
        name: "Vorschau laden (5 Bilder von avatars.example, cdn.example u. a.)",
      }),
    );
    expect(await screen.findByText("Größer als 12 MB.")).toBeDefined();
    expect(
      await screen.findByText(
        "2 Bilder wurden nicht geholt, der Grund steht jeweils dabei.",
      ),
    ).toBeDefined();
    expect(screen.getByRole("img", { name: "Szene 2" })).toHaveProperty(
      "src",
      "data:image/png;base64,QklMRA==",
    );
    await user.click(screen.getByRole("button", { name: "Alle" }));
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes.map((box) => (box as HTMLInputElement).checked)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
    await user.click(screen.getByRole("checkbox", { name: "Szene 2" }));
    expect(screen.getByRole("checkbox", { name: "Szene 2" })).toHaveProperty(
      "checked",
      false,
    );
    await user.click(screen.getByRole("button", { name: "Keine" }));
    expect(
      screen
        .getAllByRole("checkbox")
        .some((box) => (box as HTMLInputElement).checked),
    ).toBe(false);
    // The refused ones can be asked again.
    fakeApi(routes({ "https://bilder.example/n2.jpg": [429, "Zu viele"] }));
    await user.click(
      screen.getByRole("button", { name: "Fehlende noch einmal laden (2)" }),
    );
    expect(
      await screen.findByText(
        "1 Bild wurde nicht geholt, der Grund steht dabei.",
      ),
    ).toBeDefined();
  });

  it("names a single picture and shows the wait while loading", async () => {
    let release: () => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            release = () => {
              resolve(json(200, IMAGE));
            };
          }),
      ),
    );
    const user = userEvent.setup();
    render(<Harness start={cardPictures(CARD).slice(0, 1)} />);
    await user.click(
      screen.getByRole("button", {
        name: "Vorschau laden (1 Bild von avatars.example)",
      }),
    );
    expect(
      await screen.findByRole("button", { name: "Bilder werden geladen …" }),
    ).toHaveProperty("disabled", true);
    expect(screen.getByText("lädt …")).toBeDefined();
    release();
    expect(
      await screen.findByRole("img", { name: "Kartenbild (Porträt)" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: /laden/ })).toBeNull();
  });
});
