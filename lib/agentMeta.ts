import type { AgentKey, UserPreferences } from "@/types";

export interface AgentMeta {
  key: AgentKey;
  prefKey: keyof UserPreferences["enabledFeatures"];
  label: string;
  full: boolean;
}

export const CANONICAL_AGENTS: AgentMeta[] = [
  { key: "summary", prefKey: "summary", label: "Stream Summary", full: true },
  { key: "titles", prefKey: "titles", label: "Title Suggestions", full: false },
  { key: "chapters", prefKey: "chapters", label: "Chapters", full: false },
  { key: "description", prefKey: "description", label: "SEO Description", full: true },
  { key: "pinned_comment", prefKey: "pinnedComment", label: "Pinned Comment", full: false },
  { key: "thumbnail", prefKey: "thumbnail", label: "Thumbnail Moment", full: false },
  { key: "clips", prefKey: "clips", label: "Clip Suggestions", full: true },
  { key: "social", prefKey: "social", label: "Social Posts", full: true },
];
