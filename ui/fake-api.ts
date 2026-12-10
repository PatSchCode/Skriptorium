/** A fake `fetch` for component tests: routes "METHOD /path" to handlers and records calls. */
import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { vi } from "vitest";
import type {
  CatalogModel,
  ModelList,
  TaskModels,
  WritingStyle,
} from "./src/api";

export interface Call {
  method: string;
  path: string;
  body: unknown;
}

type Handler = (
  body: unknown,
  path: string,
) => { status: number; body?: unknown; stream?: ReadableStream<string> };

export function fakeApi(routes: Record<string, Handler>) {
  const calls: Call[] = [];
  const fetchMock = vi.fn((input: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const path = input;
    const body: unknown =
      typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    calls.push({ method, path, body });
    const key = `${method} ${path.split("?")[0] ?? path}`;
    const handler =
      routes[key] ??
      Object.entries(routes).find(([pattern]) => match(pattern, key))?.[1];
    const result = handler
      ? handler(body, path)
      : { status: 404, body: { detail: `kein Fake für ${key}` } };
    if (result.stream !== undefined) {
      return Promise.resolve(
        new Response(abortable(result.stream, init?.signal), {
          status: result.status,
          headers: { "Content-Type": "text/event-stream" },
        }),
      );
    }
    return Promise.resolve(
      new Response(
        result.status === 204 ? null : JSON.stringify(result.body ?? null),
        {
          status: result.status,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

/** The body as bytes; aborting the request errors it like a real `fetch` does. */
function abortable(
  source: ReadableStream<string>,
  signal: AbortSignal | null | undefined,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const reader = source.getReader();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      signal?.addEventListener("abort", () => {
        controller.error(new DOMException("aborted", "AbortError"));
        void reader.cancel();
      });
    },
    async pull(controller) {
      const { value, done } = await reader.read().catch(() => ({
        value: undefined,
        done: true,
      }));
      if (signal?.aborted === true) {
        return;
      }
      if (done) {
        controller.close();
      } else if (value !== undefined) {
        controller.enqueue(encoder.encode(value));
      }
    },
  });
}

/** A Server-Sent-Events body the test feeds event by event. */
export function sseFeed() {
  let feed: ReadableStreamDefaultController<string> | undefined;
  const stream = new ReadableStream<string>({
    start(controller) {
      feed = controller;
    },
  });
  return {
    stream,
    send(name: string, data: unknown) {
      feed?.enqueue(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`);
    },
    close() {
      feed?.close();
    },
  };
}

/** The calls without loading the origin of an image (step 9.6), which every large view does. */
export function withoutOrigins(calls: readonly Call[]): Call[] {
  return calls.filter((call) => !call.path.endsWith("/origin"));
}

function match(pattern: string, key: string): boolean {
  const regex = new RegExp(
    `^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")}$`,
  );
  return regex.test(key);
}

export const ok = (body?: unknown) => () => ({ status: 200, body });
export const created = (body?: unknown) => () => ({ status: 201, body });
export const noContent = () => () => ({ status: 204 });
export const fail = (status: number, detail: unknown) => () => ({
  status,
  body: { detail },
});

export const WORLD = {
  id: "salzmark",
  name: "Die Salzmark",
  description: "Salz",
  maps: [] as {
    name: string;
    file: string;
    markers: { entry: string; x: number; y: number }[];
  }[],
  archived: false,
};
export const ENTRY = {
  world: "salzmark",
  id: "kael",
  category: "figur" as const,
  name: "Kael",
  aliases: ["der Fährmann"],
  status: null,
  body: "Fährt über den See.",
  images: [] as string[],
};
export const STORY = {
  world: "salzmark",
  id: "ueberfahrt",
  title: "Die Überfahrt",
  form: "roman" as const,
  perspective: "ich",
  controlled_characters: [],
  guest_links: [],
  facts: [],
  summary: "",
  model: null as string | null,
  genres: [] as string[],
  cover: null as string | null,
  archived: false,
  writing_style: {
    tone: [] as string[],
    atmosphere: [] as string[],
    style: [] as string[],
    tempo: null as string | null,
    explicitness: null as string | null,
    free: "",
  },
};
export const CHAPTER = {
  world: "salzmark",
  story: "ueberfahrt",
  number: 1,
  title: "Aufbruch",
  status: "in-arbeit" as "in-arbeit" | "abgeschlossen",
  summary: "",
  summary_status: "fehlt" as const,
  text: "Es war kalt.",
  writing_style: null as WritingStyle | null,
};

/** Open the bar on the right of the story page at the settings of the story (step 5.11). */
export async function openStorySettings(user: UserEvent): Promise<void> {
  // Wait for the chapter: while it loads, the page shows a simpler top line.
  await screen.findByLabelText("Kapiteltitel");
  await user.click(screen.getByRole("button", { name: "Kanon & Geschichte" }));
  await user.click(screen.getByRole("button", { name: "Geschichte" }));
}

/** No task has a model of its own (step 9.7). */
export const NO_TASK_MODELS: TaskModels = {
  schreiben: null,
  weltenbau: null,
  kurzfassung: null,
  gesamtzusammenfassung: null,
  bildbeschreibung: null,
  aussehen: null,
  figurenassistent: null,
  bilderzeugung: null,
  chatauslese: null,
  chatauslese_ausweich: null,
  abgleich: null,
  kartenuebertragung: null,
  kartenuebertragung_ausweich: null,
};

/**
 * Answer of `GET /api/models` (steps 5.12, 9.7): favorites, the first as preset, a catalog and
 * the model per task (`tasks` replace single tasks).
 */
export function modelList(
  favorites: string[],
  catalog: CatalogModel[] = [],
  tasks: Partial<TaskModels> = {},
): ModelList {
  return {
    models: favorites,
    default: favorites[0] ?? "",
    favorites,
    tasks: { ...NO_TASK_MODELS, ...tasks },
    catalog,
    catalog_available: catalog.length > 0,
  };
}

/** A catalog model; `changes` replace single fields. */
export function catalogModel(
  id: string,
  changes: Partial<CatalogModel> = {},
): CatalogModel {
  return {
    id,
    name: `Anbieter: ${id.split("/")[1] ?? id}`,
    provider: id.split("/")[0] ?? id,
    input_price: 2,
    output_price: 6,
    estimated_cost: 0.063,
    context_length: 500_000,
    moderated: false,
    thinking: null,
    checked: false,
    reads_images: false,
    thinking_levels: [],
    thinking_level: null,
    thinking_preset: null,
    ...changes,
  };
}
