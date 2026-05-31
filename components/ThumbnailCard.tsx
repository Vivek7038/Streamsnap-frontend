"use client";

import { ImageIcon, ExternalLink } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import { useStreamsnap } from "@/store/useStreamsnap";
import type { ThumbnailOutput } from "@/types";

function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1).split("?")[0];
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      if (parsed.pathname.startsWith("/live/")) {
        return parsed.pathname.split("/live/")[1]?.split("?")[0] ?? null;
      }
    }
  } catch {
    // invalid url
  }
  return null;
}

/** Convert "1:04:22" or "04:32" to total seconds */
function timestampToSeconds(ts: string): number {
  const parts = ts.split(":").map(Number).reverse();
  return parts.reduce((acc, part, i) => acc + part * Math.pow(60, i), 0);
}

interface ThumbnailCardProps {
  data: ThumbnailOutput;
  error?: string | null;
  animDelay?: number;
}

export function ThumbnailCard({ data, error, animDelay }: ThumbnailCardProps) {
  const streamUrl = useStreamsnap((s) => s.streamUrl);
  const videoId = getYouTubeVideoId(streamUrl);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;

  const timestampSeconds = data.timestamp ? timestampToSeconds(data.timestamp) : null;
  const timestampLink =
    videoId && timestampSeconds !== null
      ? `https://www.youtube.com/watch?v=${videoId}&t=${timestampSeconds}s`
      : streamUrl || null;

  const copyText = [
    `Timestamp: ${data.timestamp}`,
    `Reason: ${data.reason}`,
    `Text options:`,
    ...data.text_options.map((opt, i) => `  ${i + 1}. ${opt}`),
  ].join("\n");

  return (
    <ResultCard
      title="Thumbnail Moment"
      icon={<ImageIcon size={14} />}
      accent="#FBB024"
      copyText={copyText}
      error={error}
      animDelay={animDelay}
    >
      <div className="space-y-3">
        {/* Live stream thumbnail preview */}
        {thumbnailUrl ? (
          <div
            className="relative rounded-xl overflow-hidden"
            style={{ aspectRatio: "16/9", border: "1px solid rgba(251,176,36,0.25)" }}
          >
            <img
              src={thumbnailUrl}
              alt="Stream thumbnail"
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            {/* Timestamp badge */}
            {timestampLink ? (
              <a
                href={timestampLink}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 cursor-pointer group/ts"
                aria-label={`Jump to ${data.timestamp}`}
              >
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-mono font-bold group-hover/ts:opacity-90 transition-opacity"
                  style={{
                    background: "rgba(0,0,0,0.8)",
                    color: "#FBB024",
                    border: "1px solid rgba(251,176,36,0.4)",
                  }}
                >
                  {data.timestamp}
                  <ExternalLink size={10} />
                </div>
              </a>
            ) : (
              <div
                className="absolute bottom-2 right-2 inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-mono font-bold"
                style={{
                  background: "rgba(0,0,0,0.8)",
                  color: "#FBB024",
                  border: "1px solid rgba(251,176,36,0.35)",
                }}
              >
                {data.timestamp}
              </div>
            )}
          </div>
        ) : (
          /* Fallback: big timestamp block */
          <div
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2"
            style={{
              background: "rgba(251,176,36,0.08)",
              border: "1px solid rgba(251,176,36,0.2)",
            }}
          >
            <span className="font-mono text-2xl font-bold leading-none" style={{ color: "#FBB024" }}>
              {data.timestamp}
            </span>
          </div>
        )}

        <p className="text-sm text-[#a1a1aa] leading-relaxed">{data.reason}</p>

        {data.text_options.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#71717a] mb-2">
              Text Options
            </p>
            <ol className="space-y-1.5">
              {data.text_options.map((opt, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span
                    className="flex-shrink-0 w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold mt-0.5"
                    style={{ background: "rgba(251,176,36,0.12)", color: "#FBB024" }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-[#e4e4e7]">{opt}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </ResultCard>
  );
}
