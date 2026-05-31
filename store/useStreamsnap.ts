import { create } from "zustand";
import {
  loadPreferences,
  savePreferences,
  clearPreferences,
  DEFAULT_PREFERENCES,
} from "@/lib/localStorage";
import type {
  AgentKey,
  AgentPayload,
  AgentPayloadMap,
  TranscriptChunk,
  UserPreferences,
} from "@/types";

// ─── Run lifecycle states ────────────────────────────────────────────────────

export type RunStatus = "idle" | "fetching_transcript" | "generating" | "done" | "error";
export type AgentStatus = "idle" | "pending" | "complete" | "error";

// ─── State shape ─────────────────────────────────────────────────────────────

interface VideoMetadata {
  title: string;
  duration: string;
  channel: string;
}

interface StreamsnapState {
  preferences: UserPreferences;
  runStatus: RunStatus;
  streamUrl: string;
  videoMetadata: VideoMetadata | null;
  transcriptChunks: TranscriptChunk[];
  agentResults: Partial<AgentPayloadMap>;
  agentStatus: Record<AgentKey, AgentStatus>;
  agentErrors: Partial<Record<AgentKey, string>>;
  runError: { message: string } | null;
}

// ─── Actions shape ───────────────────────────────────────────────────────────

interface StreamsnapActions {
  setPreferences: (partial: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  setStreamUrl: (url: string) => void;
  startTranscript: () => void;
  setTranscript: (metadata: VideoMetadata, chunks: TranscriptChunk[]) => void;
  startGenerating: () => void;
  recordAgentComplete: <K extends AgentKey>(agent: K, data: AgentPayloadMap[K]) => void;
  recordAgentError: (agent: AgentKey, message: string) => void;
  markDone: () => void;
  failRun: (message: string) => void;
  runAgain: () => void;
  reset: () => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const ALL_AGENTS: AgentKey[] = [
  "summary",
  "titles",
  "chapters",
  "description",
  "pinned_comment",
  "thumbnail",
  "clips",
  "social",
];

function initialAgentStatus(): Record<AgentKey, AgentStatus> {
  return Object.fromEntries(ALL_AGENTS.map((k) => [k, "idle"])) as Record<AgentKey, AgentStatus>;
}

function enabledAgentKeys(prefs: UserPreferences): AgentKey[] {
  const { enabledFeatures: f } = prefs;
  const map: Record<AgentKey, boolean> = {
    summary: f.summary,
    titles: f.titles,
    chapters: f.chapters,
    description: f.description,
    pinned_comment: f.pinnedComment, // camelCase → snake_case
    thumbnail: f.thumbnail,
    clips: f.clips,
    social: f.social,
  };
  return ALL_AGENTS.filter((k) => map[k]);
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useStreamsnap = create<StreamsnapState & StreamsnapActions>((set, get) => ({
  // Initial state
  preferences: loadPreferences(),
  runStatus: "idle",
  streamUrl: "",
  videoMetadata: null,
  transcriptChunks: [],
  agentResults: {},
  agentStatus: initialAgentStatus(),
  agentErrors: {},
  runError: null,

  // ── Preference actions ────────────────────────────────────────────────────

  setPreferences(partial) {
    const next: UserPreferences = {
      ...get().preferences,
      ...partial,
      enabledFeatures: {
        ...get().preferences.enabledFeatures,
        ...(partial.enabledFeatures ?? {}),
      },
    };
    savePreferences(next);
    set({ preferences: next });
  },

  resetPreferences() {
    clearPreferences();
    set({ preferences: DEFAULT_PREFERENCES });
  },

  // ── Run lifecycle actions ─────────────────────────────────────────────────

  setStreamUrl(url) {
    set({ streamUrl: url });
  },

  startTranscript() {
    set({
      runStatus: "fetching_transcript",
      videoMetadata: null,
      transcriptChunks: [],
      agentResults: {},
      agentStatus: initialAgentStatus(),
      agentErrors: {},
      runError: null,
    });
  },

  setTranscript(metadata, chunks) {
    const enabled = enabledAgentKeys(get().preferences);
    const agentStatus = initialAgentStatus();
    for (const key of enabled) {
      agentStatus[key] = "pending";
    }
    set({ videoMetadata: metadata, transcriptChunks: chunks, agentStatus });
  },

  startGenerating() {
    set({ runStatus: "generating" });
  },

  recordAgentComplete(agent, data) {
    set((s) => ({
      agentResults: { ...s.agentResults, [agent]: data as AgentPayload },
      agentStatus: { ...s.agentStatus, [agent]: "complete" },
    }));
  },

  recordAgentError(agent, message) {
    set((s) => ({
      agentStatus: { ...s.agentStatus, [agent]: "error" },
      agentErrors: { ...s.agentErrors, [agent]: message },
    }));
  },

  markDone() {
    set({ runStatus: "done" });
  },

  failRun(message) {
    set({ runStatus: "error", runError: { message } });
  },

  // Keep transcript/metadata, clear results, re-enter generating (caller triggers SSE)
  runAgain() {
    const enabled = enabledAgentKeys(get().preferences);
    const agentStatus = initialAgentStatus();
    for (const key of enabled) {
      agentStatus[key] = "pending";
    }
    set({
      runStatus: "generating",
      agentResults: {},
      agentStatus,
      agentErrors: {},
      runError: null,
    });
  },

  // Keep preferences, clear everything else, back to idle
  reset() {
    set({
      runStatus: "idle",
      streamUrl: "",
      videoMetadata: null,
      transcriptChunks: [],
      agentResults: {},
      agentStatus: initialAgentStatus(),
      agentErrors: {},
      runError: null,
    });
  },
}));
