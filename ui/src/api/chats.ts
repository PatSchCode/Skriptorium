/**
 * Reading TypingMind chats as a source of world material (step 11.19, ADR-130). The interface
 * leads the run: upload, estimate, one request per section, grouping, one request per group to
 * merge. Nothing is stored; the result goes into the import preview.
 */

import { request } from "./core";
import { worldPath } from "./paths";
import type { Category } from "./canon";

/** One chat of the export, cut into sections. */
export interface ChatSections {
  id: string;
  title: string;
  created: string;
  messages: number;
  tokens: number;
  sections: string[];
  /** The system messages of the chat as sections of their own, read along on request. */
  system_sections: string[];
  system_tokens: number;
}

export interface ChatList {
  chats: ChatSections[];
  not_taken_over: string[];
}

/** Requests and cost of a run; `null` costs if the model's prices are unknown. */
export interface ChatEstimate {
  model: string;
  estimate: {
    read_requests: number;
    merge_requests: number;
    low_usd: number | null;
    high_usd: number | null;
  };
}

/** Proposals in the import format and what the requests cost; `failure` names a failed one. */
export interface ChatAnswer {
  proposals: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number | null;
  failure: string | null;
}

/** Versions of one entry to merge; `existing` names the stored entry, which comes first. */
export interface ProposalGroup {
  name: string;
  category: Category | null;
  existing: string | null;
  versions: string[];
}

export interface GroupedProposals {
  ready: string;
  groups: ProposalGroup[];
}

export interface SectionOrder {
  section: string;
  number: number;
  total: number;
  title: string;
  found: string[];
  model: string;
}

export const chatsApi = {
  readTypingMind: (world: string, content: string) =>
    request("POST", `${worldPath(world)}/import/typingmind`, {
      content,
    }) as Promise<ChatList>,
  estimateChats: (world: string, sections: string[], model: string) =>
    request("POST", `${worldPath(world)}/chats/estimate`, {
      sections,
      model,
    }) as Promise<ChatEstimate>,
  readChatSection: (world: string, order: SectionOrder) =>
    request(
      "POST",
      `${worldPath(world)}/chats/read`,
      order,
    ) as Promise<ChatAnswer>,
  groupChatProposals: (world: string, proposals: string[]) =>
    request("POST", `${worldPath(world)}/chats/group`, {
      proposals,
    }) as Promise<GroupedProposals>,
  mergeChatEntry: (world: string, group: ProposalGroup, model: string) =>
    request("POST", `${worldPath(world)}/chats/merge`, {
      name: group.name,
      category: group.category,
      existing: group.existing,
      versions: group.versions,
      model,
    }) as Promise<ChatAnswer>,
};
