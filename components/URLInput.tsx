"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { postTranscript } from "@/lib/api";
import { Button } from "@/components/ui/button";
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

    // FE-3 will trigger the SSE /generate run; startGenerating() only flips runStatus → generating
    startGenerating();
  }

  const displayError = validationError ?? (runStatus === "error" ? runError?.message : null);

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <input
            data-element-id="url-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your YouTube stream URL here…"
            className={cn(
              "flex-1 rounded-lg border border-border bg-[#141414] px-4 py-3",
              "text-sm text-foreground placeholder:text-muted-foreground",
              "outline-none focus:border-ring focus:ring-2 focus:ring-ring/30",
              "transition-colors"
            )}
          />
          <Button
            data-element-id="extract-btn"
            type="submit"
            disabled={isFetching}
            className="shrink-0 h-auto px-5 py-3 text-sm"
          >
            {isFetching ? (
              <>
                <Loader2 className="animate-spin" />
                Extracting…
              </>
            ) : (
              "Extract"
            )}
          </Button>
        </div>
      </form>
      {displayError && (
        <p className="mt-2 text-xs text-destructive">{displayError}</p>
      )}
    </div>
  );
}
