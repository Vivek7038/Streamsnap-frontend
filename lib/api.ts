import type { TranscriptErrorCode, TranscriptSuccess } from "@/types";

const _raw = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const BASE_URL = _raw.startsWith("http") ? _raw : `https://${_raw}`;

type TranscriptResult =
  | { ok: true; data: TranscriptSuccess }
  | { ok: false; error: TranscriptErrorCode | "network_error"; message: string };

export async function postTranscript(url: string): Promise<TranscriptResult> {
  try {
    const res = await fetch(`${BASE_URL}/transcript`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      return {
        ok: false,
        error: "network_error",
        message:
          "The server returned an unexpected response. The backend may be starting up or temporarily unavailable — please try again in a moment.",
      };
    }

    if (!res.ok) {
      const err = json as { error?: TranscriptErrorCode; message?: string };
      return {
        ok: false,
        error: err.error ?? "network_error",
        message: err.message ?? `Server error: ${res.status}`,
      };
    }

    return { ok: true, data: json as TranscriptSuccess };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network request failed.";
    return { ok: false, error: "network_error", message };
  }
}
