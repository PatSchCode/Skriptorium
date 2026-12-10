/**
 * Canon entries linked across worlds (steps 11.20 and 11.22, ADR-131, ADR-132). Each world keeps
 * its entry; a group remembers how each entry stood when the group was last brought in line and
 * shows a change. An entry is copied into other worlds and a change is taken over without the
 * AI; rating and merging ask the AI and store nothing.
 */

import { request } from "./core";
import { enc } from "./paths";
import type { Category } from "./canon";

/**
 * `gleich`: the same as the others; `neu`: carries the latest change; `alt`: behind a change
 * made elsewhere; `verschieden`: changed differently than another entry; `offen`: linked but
 * never aligned; `eigen`: kept different on purpose; `fehlt`: the entry or its world is gone.
 */
export type LinkState =
  "gleich" | "neu" | "alt" | "verschieden" | "offen" | "eigen" | "fehlt";

/**
 * A world an entry can be copied into: `neu` creates an entry, `ersetzt` replaces the entry of
 * the same name or alias, `verknuepft` is already in the group, `andere_gruppe` cannot be
 * chosen (its entry of the same name is linked elsewhere).
 */
export interface CopyTarget {
  world: string;
  world_name: string;
  state: "neu" | "ersetzt" | "verknuepft" | "andere_gruppe";
  entry: string | null;
  name: string | null;
}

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

/** What one version (index into the chosen entries) says on a contradiction. */
export interface LinkConflictVersion {
  index: number;
  text: string;
}

/**
 * One contradiction the author decides (step 11.30, ADR-135): its topic, the sentence the merged
 * text holds (empty if none) and what the versions say.
 */
export interface LinkConflict {
  topic: string;
  taken: string;
  versions: LinkConflictVersion[];
}

/**
 * The merged entry (empty name if the answer held none) and the contradictions: `conflicts` to
 * decide, `contradictions` the lines the AI wrote in another form.
 */
export interface LinkMerged {
  name: string;
  aliases: string[];
  category: Category | null;
  body: string;
  contradictions: string[];
  conflicts: LinkConflict[];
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
  keepOwn: (group: string, ref: EntryRef) =>
    request("POST", `${BASE}/${enc(group)}/keep`, ref) as Promise<LinkGroup>,
  /** Write `source` into `targets`, or into every entry not kept different. */
  takeOver: (group: string, source: EntryRef, targets?: EntryRef[]) =>
    request("POST", `${BASE}/${enc(group)}/take-over`, {
      source,
      ...(targets === undefined ? {} : { targets }),
    }) as Promise<LinkGroup>,
  copyTargets: (world: string, entry: string) =>
    request("GET", `${BASE}/copy/${enc(world)}/${enc(entry)}`) as Promise<{
      targets: CopyTarget[];
    }>,
  copyEntry: (source: EntryRef, worlds: string[], images: boolean) =>
    request("POST", `${BASE}/copy`, {
      ...source,
      worlds,
      images,
    }) as Promise<LinkGroup>,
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
