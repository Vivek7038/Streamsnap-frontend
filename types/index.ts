// ─── Agent payload types ────────────────────────────────────────────────────

export interface Chapter {
  timestamp: string;
  label: string;
}

export interface ChapterOutput {
  chapters: Chapter[];
}

export interface TitleOutput {
  titles: string[];
}

export interface SummaryOutput {
  summary: string;
}

export interface DescriptionOutput {
  description: string;
}

export interface PinnedCommentOutput {
  comment: string;
}

export interface ThumbnailOutput {
  timestamp: string;
  reason: string;
  text_options: string[];
}

export interface Clip {
  start: string;
  end: string;
  title: string;
  reason: string;
}

export interface ClipOutput {
  clips: Clip[];
}

export interface SocialOutput {
  twitter: string;
  linkedin: string;
  youtube_community: string;
}

// ─── Agent key union ────────────────────────────────────────────────────────

// Snake_case matches the SSE wire format from the backend.
// Note: `pinned_comment` here vs `pinnedComment` in UserPreferences.enabledFeatures — keep both spellings.
export type AgentKey =
  | "summary"
  | "titles"
  | "chapters"
  | "description"
  | "pinned_comment"
  | "thumbnail"
  | "clips"
  | "social";

// Typed payload per agent key — used for agentResults in the store.
export type AgentPayloadMap = {
  summary: SummaryOutput;
  titles: TitleOutput;
  chapters: ChapterOutput;
  description: DescriptionOutput;
  pinned_comment: PinnedCommentOutput;
  thumbnail: ThumbnailOutput;
  clips: ClipOutput;
  social: SocialOutput;
};

export type AgentPayload = AgentPayloadMap[AgentKey];

// ─── Transcript contract ─────────────────────────────────────────────────────

export interface TranscriptChunk {
  text: string;
  start: number;
  duration: number;
}

export interface TranscriptSuccess {
  transcript_chunks: TranscriptChunk[];
  video_title: string;
  video_duration: string;
  channel_name: string;
}

export type TranscriptErrorCode =
  | "invalid_url"
  | "captions_not_available"
  | "private_video"
  | "transcript_too_short"
  | "llm_config_error"
  | "llm_provider_error";

export interface TranscriptError {
  error: TranscriptErrorCode;
  message: string;
}

// ─── SSE event discriminated union ──────────────────────────────────────────

export type AgentCompleteEvent = {
  [K in AgentKey]: { agent: K; status: "complete"; data: AgentPayloadMap[K] };
}[AgentKey];

export type AgentErrorEvent = {
  agent: AgentKey;
  status: "error";
  message: string;
};

export type StreamErrorEvent = {
  status: "error";
  message: string;
};

export type DoneEvent = {
  status: "done";
};

export type SSEEvent = AgentCompleteEvent | AgentErrorEvent | StreamErrorEvent | DoneEvent;

// ─── User preferences (PRD §13) ─────────────────────────────────────────────

export interface UserPreferences {
  tone: "professional" | "casual" | "hype" | "educational";
  audience: "developers" | "gamers" | "creators" | "business" | "general";
  // camelCase per §13; map to snake_case SSE features array in sseClient.ts
  enabledFeatures: {
    chapters: boolean;
    titles: boolean;
    description: boolean;
    summary: boolean;
    thumbnail: boolean;
    pinnedComment: boolean; // maps to "pinned_comment" in the /generate features array
    clips: boolean;
    social: boolean;
  };
}
