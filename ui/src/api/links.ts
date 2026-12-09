/**
 * Canon entries linked across worlds (step 11.20, ADR-131). Each world keeps its entry; a group
 * remembers how each entry stood when the group was last brought in line and shows a change.
 * Rating and merging ask the AI and store nothing; only saving writes into the worlds.
 */

import { request } from "./core";
import { enc } from "./paths";
import type { Category } from "./canon";

/**
 * `gleich`: unchanged since the last alignment; `geaendert`: changed since; `offen`: linked
 * but never aligned; `fehlt`: the entry or its world is gone.
 */
export type LinkState = "gleich" | "geaendert" | "offen" | "fehlt";

export interface EntryRef {
  world: string;
  entry: string;
}

export interface LinkedEntry {
  world: string;
  world_name: string;
  entry: string;
  name: string;
  category: Category | null;
  state: LinkState;
  archived: boolean;
}

export interface LinkGroup {
  id: string;
  name: string;
  category: Category | null;
  entries: LinkedEntry[];
  /** One of the entries is not `gleich`. */
  differs: boolean;
}

export interface CandidateEntry {
  world: string;
  world_name: string;
  entry: string;
  name: string;
  aliases: string[];
  category: Category;
}

/** Entries of different worlds with a common name or alias; `group` is the group to join. */
export interface LinkCandidate {
  name: string;
  category: Category;
  entries: CandidateEntry[];
  group: string | null;
}

export interface LinkOverview {
  groups: LinkGroup[];
  candidates: LinkCandidate[];
  differing: number;
}

/** What the requests cost; `failure` names the kind of a failed request. */
export interface LinkCost {
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number | null;
  failure: string | null;
}

/** The proposed basis (index into the chosen entries), why, and a note per entry. */
export interface LinkRating {
  basis: number | null;
  reason: string;
  notes: string[];
  cost: LinkCost;
}

/** The merged entry (empty name if the answer held none) and the contradictions. */
export interface LinkMerged {
  name: string;
  aliases: string[];
  category: Category | null;
  body: string;
  contradictions: string[];
  cost: LinkCost;
}

export interface LinkEstimate {
  model: string;
  estimate: { input_tokens: number; usd: number | null };
}

/** The entry as it is saved into each chosen world. */
export interface AlignedEntry {
  name: string;
  aliases: string[];
  category: Category;
  body: string;
}

const BASE = "/api/canon-links";

export const linksApi = {
  linkOverview: () => request("GET", BASE) as Promise<LinkOverview>,
  linkGroupOf: (world: string, entry: string) =>
    request("GET", `${BASE}/entry/${enc(world)}/${enc(entry)}`) as Promise<{
      group: LinkGroup | null;
    }>,
  linkEntries: (entries: EntryRef[]) =>
    request("POST", BASE, { entries }) as Promise<LinkGroup>,
  markApart: (entries: EntryRef[]) =>
    request("POST", `${BASE}/apart`, { entries }) as Promise<undefined>,
  linkGroup: (group: string) =>
    request("GET", `${BASE}/${enc(group)}`) as Promise<LinkGroup>,
  unlinkEntry: (group: string, ref: EntryRef) =>
    request("POST", `${BASE}/${enc(group)}/unlink`, ref) as Promise<{
      group: LinkGroup | null;
    }>,
  acceptEntry: (group: string, ref: EntryRef) =>
    request("POST", `${BASE}/${enc(group)}/accept`, ref) as Promise<LinkGroup>,
  rateLinked: (group: string, entries: EntryRef[], model: string) =>
    request("POST", `${BASE}/${enc(group)}/rate`, {
      entries,
      model,
    }) as Promise<LinkRating>,
  estimateLinked: (group: string, entries: EntryRef[], model: string) =>
    request("POST", `${BASE}/${enc(group)}/estimate`, {
      entries,
      model,
    }) as Promise<LinkEstimate>,
  mergeLinked: (
    group: string,
    entries: EntryRef[],
    basis: number,
    model: string,
  ) =>
    request("POST", `${BASE}/${enc(group)}/merge`, {
      entries,
      basis,
      model,
    }) as Promise<LinkMerged>,
  alignLinked: (group: string, entries: EntryRef[], entry: AlignedEntry) =>
    request("PUT", `${BASE}/${enc(group)}`, {
      entries,
      ...entry,
    }) as Promise<LinkGroup>,
};
