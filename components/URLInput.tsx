"use client";

import { useState } from "react";
import { Link2, Loader2 } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { postTranscript } from "@/lib/api";
import { cn } from "@/lib/utils";

function isValidYouTubeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  const { hostname, pathname, searchParams } = parsed;
  if (hostname === "youtu.be") {
    return pathname.length > 1;
  }
  if (
    hostname === "youtube.com" ||
    hostname === "www.youtube.com" ||
    hostname === "m.youtube.com"
  ) {
    if (searchParams.get("v")) return true;
    if (pathname.startsWith("/live/") && pathname.length > "/live/".length) return true;
  }
  return false;
}

export function URLInput() {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const startTranscript = useStreamsnap((s) => s.startTranscript);
  const setTranscript = useStreamsnap((s) => s.setTranscript);
  const startGenerating = useStreamsnap((s) => s.startGenerating);
  const failRun = useStreamsnap((s) => s.failRun);
  const setStreamUrl = useStreamsnap((s) => s.setStreamUrl);
  const runStatus = useStreamsnap((s) => s.runStatus);
  const runError = useStreamsnap((s) => s.runError);

  const isFetching = runStatus === "fetching_transcript";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isFetching) return;

    setValidationError(null);

    if (!isValidYouTubeUrl(url)) {
      setValidationError(
        "Please enter a valid YouTube URL (youtu.be, youtube.com/watch, or youtube.com/live)."
      );
      return;
    }

    setStreamUrl(url.trim());
    startTranscript();

    const result = await postTranscript(url.trim());

    if (!result.ok) {
      failRun(result.message);
      setValidationError(result.message);
      return;
    }

    const { data } = result;
    setTranscript(
      {
        title: data.video_title,
        duration: data.video_duration,
        channel: data.channel_name,
      },
      data.transcript_chunks
    );
    startGenerating();
  }

  const displayError = validationError ?? (runStatus === "error" ? runError?.message : null);

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div
          className="flex items-center rounded-xl border px-4 pr-2 py-2 transition-all duration-200"
          style={{
            background: "rgba(255,255,255,0.04)",
            borderColor: focused
              ? "rgba(139,92,246,0.45)"
              : "rgba(255,255,255,0.12)",
            boxShadow: focused
              ? "0 0 0 3px rgba(139,92,246,0.1)"
              : "none",
          }}
        >
          <Link2 size={14} color="#71717a" className="mr-3 flex-shrink-0" />
          <input
            data-element-id="url-input"
            type="text"
            value={url}
            onChange={(e) => { setUrl(e.target.value); setValidationError(null); }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Paste your YouTube stream URL here…"
            className={cn(
              "flex-1 bg-transparent text-sm text-white/90",
              "placeholder:text-[#71717a] outline-none border-0 min-w-0"
            )}
          />
          <button
            data-element-id="extract-btn"
            type="submit"
            disabled={isFetching}
            className="ml-2 flex-shrink-0 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            style={{
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
            }}
          >
            {isFetching ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                Extracting…
              </>
            ) : (
              "Generate pack →"
            )}
          </button>
        </div>
      </form>
      {displayError && (
        <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
          <span>⚠</span>
          {displayError}
        </p>
      )}
    </div>
  );
}
