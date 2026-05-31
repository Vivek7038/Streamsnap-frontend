import type {
  AgentCompleteEvent,
  AgentErrorEvent,
  SSEEvent,
  TranscriptChunk,
  UserPreferences,
} from "@/types";

const _raw = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const BASE_URL = _raw.startsWith("http") ? _raw : `https://${_raw}`;

// Canonical feature order for the /generate request body.
// camelCase enabledFeatures keys map to snake_case feature strings.
const FEATURE_MAP: Array<{ prefKey: keyof UserPreferences["enabledFeatures"]; sseKey: string }> = [
  { prefKey: "chapters", sseKey: "chapters" },
  { prefKey: "titles", sseKey: "titles" },
  { prefKey: "description", sseKey: "description" },
  { prefKey: "summary", sseKey: "summary" },
  { prefKey: "thumbnail", sseKey: "thumbnail" },
  { prefKey: "pinnedComment", sseKey: "pinned_comment" },
  { prefKey: "clips", sseKey: "clips" },
  { prefKey: "social", sseKey: "social" },
];

interface GeneratePayload {
  transcriptChunks: TranscriptChunk[];
  videoMetadata: { title: string; duration: string; channel: string };
  preferences: UserPreferences;
}

interface GenerateCallbacks {
  onAgentEvent: (evt: AgentCompleteEvent | AgentErrorEvent) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function runGenerate(
  payload: GeneratePayload,
  callbacks: GenerateCallbacks,
): Promise<void> {
  const { transcriptChunks, videoMetadata, preferences } = payload;
  const { onAgentEvent, onDone, onError } = callbacks;

  const features = FEATURE_MAP.filter((f) => preferences.enabledFeatures[f.prefKey]).map(
    (f) => f.sseKey,
  );

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript_chunks: transcriptChunks,
        video_metadata: {
          title: videoMetadata.title,
          channel: videoMetadata.channel,
          duration: videoMetadata.duration,
        },
        preferences: {
          tone: preferences.tone,
          audience: preferences.audience,
          features,
        },
      }),
    });
  } catch (err) {
    onError(err instanceof Error ? err.message : "Network request to /generate failed.");
    return;
  }

  if (!response.ok) {
    let detail = `Server error: ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body?.message === "string") detail = body.message;
      else if (typeof body?.detail === "string") detail = body.detail;
    } catch {
      // ignore parse error
    }
    onError(detail);
    return;
  }

  if (!response.body) {
    onError("Response body is null — cannot read SSE stream.");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let buffer = "";
  let receivedDone = false;

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (value) {
        buffer += decoder.decode(value, { stream: true });
      }

      // Split on SSE event delimiter; keep trailing partial in buffer.
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        if (!part.trim()) continue;
        // Extract data line(s); SSE can have multiple data: lines per event block.
        const dataLines = part
          .split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice("data:".length).trimStart());

        const rawJson = dataLines.join("");
        if (!rawJson) continue;

        let evt: SSEEvent;
        try {
          evt = JSON.parse(rawJson) as SSEEvent;
        } catch {
          onError(`Failed to parse SSE event: ${rawJson.slice(0, 120)}`);
          return;
        }

        if (evt.status === "done") {
          receivedDone = true;
          onDone();
          return;
        }

        if (evt.status === "error") {
          if ("agent" in evt) {
            onAgentEvent(evt as AgentErrorEvent);
          } else {
            onError(evt.message);
            return;
          }
        } else if (evt.status === "complete") {
          onAgentEvent(evt as AgentCompleteEvent);
        }
      }

      if (done) break;
    }

    // Flush remaining buffer after stream end.
    const flushed = decoder.decode();
    if (flushed) buffer += flushed;

    const remainingParts = buffer.split("\n\n").filter((p) => p.trim());
    for (const part of remainingParts) {
      const dataLines = part
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice("data:".length).trimStart());
      const rawJson = dataLines.join("");
      if (!rawJson) continue;
      try {
        const evt = JSON.parse(rawJson) as SSEEvent;
        if (evt.status === "done") {
          receivedDone = true;
          onDone();
          return;
        }
        if (evt.status === "error") {
          if ("agent" in evt) {
            onAgentEvent(evt as AgentErrorEvent);
          } else {
            onError(evt.message);
            return;
          }
        } else if (evt.status === "complete") {
          onAgentEvent(evt as AgentCompleteEvent);
        }
      } catch {
        // best-effort flush parse — ignore malformed trailing data
      }
    }

    if (!receivedDone) {
      onError("SSE stream ended without a done event.");
    }
  } catch (err) {
    onError(err instanceof Error ? err.message : "SSE stream read error.");
  }
}
