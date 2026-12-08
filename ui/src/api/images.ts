/**
 * Generating images with the AI (steps 7.12, 9.8, 10.5, ADR-077, ADR-097, ADR-109); a preview
 * only, nothing is stored.
 */

import { request } from "./core";

export interface ImageModelList {
  default: string;
  /**
   * `references`: how many images the model takes as a basis (step 9.8); `resolutions` and
   * `qualities`: the levels it offers, empty or missing for none (step 10.5, ADR-109).
   */
  models: {
    id: string;
    name: string;
    references: number;
    resolutions?: string[];
    qualities?: string[];
    /** Whether it takes a start value (step 11.4, ADR-121). */
    seed?: boolean;
  }[];
  available: boolean;
  /** False without a key; generating then answers 503. */
  ready: boolean;
}

/** A LoRA with its weight, kept in older recipes (ADR-115; Runware removed, ADR-129). */
export interface LoraChoice {
  id: string;
  weight: number;
}

/** A LoRA that went along with a taken-over image, with its name (step 11.4, ADR-121). */
export interface OriginLora {
  id: string;
  name: string;
  weight: number;
}

export interface ImagePrice {
  cost_usd: number | null;
  unit: string | null;
  /** What an image given as the basis costs, if the provider names it (step 9.8). */
  input_cost_usd?: number | null;
  input_unit?: string | null;
}

/** A stored image as the basis of a new one: an entry image, a map or a cover (ADR-097). */
export interface ImageReference {
  world: string;
  entry?: string;
  image?: string;
  map_file?: string;
  story?: string;
}

export type AspectRatio = "2:3" | "1:1" | "3:2";

/**
 * How a taken-over image was generated (step 9.6, ADR-095); sent along with the upload and
 * kept by the server next to the image.
 */
export interface ImageOrigin {
  model: string;
  prompt: string;
  aspect_ratio: AspectRatio;
  cost_usd: number | null;
  /** The image it was made from, e.g. "Bild 1 von Kael" (step 9.8, ADR-097). */
  basis?: string;
  /** The levels chosen, if the model offered any (step 10.5, ADR-109). */
  resolution?: string;
  quality?: string;
  /** Start value, LoRAs and the text the server appended (step 11.4, ADR-121). */
  seed?: number;
  loras?: OriginLora[];
  appended?: string;
  /** The name of the recipe it was made with (step 11.6, ADR-126). */
  recipe?: string;
}

/** The levels of one image, `null` where the model offers none (step 10.5, ADR-109). */
export interface ImageLevels {
  resolution: string | null;
  quality: string | null;
}

/** The stored origin with the date it was taken over; `null` for an uploaded image. */
export interface StoredImageOrigin {
  model: string;
  prompt: string;
  aspect_ratio: string;
  cost_usd: number | null;
  date: string;
  basis: string | null;
  /** Missing or `null` for older origins and models without levels (step 10.5). */
  resolution?: string | null;
  quality?: string | null;
  /** Missing or empty for older origins (step 11.4, ADR-121). */
  seed?: number | null;
  loras?: OriginLora[];
  appended?: string | null;
  /** Missing or `null` without a recipe (step 11.6, ADR-126). */
  recipe?: string | null;
}

/**
 * An image recipe (step 11.6, ADR-126): a scene with the place of the figure (`[Figur]`), the
 * model, format, levels and LoRAs with their weights; it holds for figures of every world.
 */
export interface ImageRecipe {
  id: string;
  name: string;
  model: string;
  aspect_ratio: AspectRatio;
  resolution: string | null;
  quality: string | null;
  loras: LoraChoice[];
  scene: string;
}

/** What "Als Rezept speichern" sends; a recipe of the same name is replaced. */
export type RecipeOrder = Omit<ImageRecipe, "id" | "resolution" | "quality"> & {
  resolution?: string;
  quality?: string;
};

export interface GeneratedImage {
  content: string;
  media_type: string;
  cost_usd: number | null;
  model: string;
  /** The start value sent, `null` for a model without one (step 11.4, ADR-121). */
  seed?: number | null;
}

/** Where a generated image goes: a world, and a story for a cover (step 9.11, ADR-100). */
export interface ImageTarget {
  world: string;
  story?: string;
}

export const imagesApi = {
  imageModels: () =>
    request("GET", "/api/images/models") as Promise<ImageModelList>,
  /** The price of one image, at `levels` where given (step 10.5, ADR-109). */
  imagePrice: (model: string, levels?: ImageLevels) => {
    const query = [
      `model=${encodeURIComponent(model)}`,
      ...(levels?.resolution == null
        ? []
        : [`resolution=${encodeURIComponent(levels.resolution)}`]),
      ...(levels?.quality == null
        ? []
        : [`quality=${encodeURIComponent(levels.quality)}`]),
    ];
    return request(
      "GET",
      `/api/images/price?${query.join("&")}`,
    ) as Promise<ImagePrice>;
  },
  generateImage: (
    order: {
      model: string;
      prompt: string;
      aspect_ratio: AspectRatio;
      reference?: ImageReference;
      resolution?: string;
      quality?: string;
      /** A fixed start value; without it the server draws one (step 11.4, ADR-121). */
      seed?: number;
    } & ImageTarget,
  ) =>
    request("POST", "/api/images/generate", order) as Promise<GeneratedImage>,
  /** The saved image recipes (step 11.6, ADR-126). */
  imageRecipes: () =>
    request("GET", "/api/images/recipes") as Promise<{
      recipes: ImageRecipe[];
    }>,
  /** Save a recipe by its name; one of the same name is replaced (ADR-126). */
  saveImageRecipe: (recipe: RecipeOrder) =>
    request("POST", "/api/images/recipes", recipe) as Promise<ImageRecipe>,
  /** Names, scenes and order as edited; a recipe left out is removed (ADR-126). */
  setImageRecipes: (recipes: { id: string; name: string; scene: string }[]) =>
    request("PUT", "/api/images/recipes", { recipes }) as Promise<{
      recipes: ImageRecipe[];
    }>,
};
