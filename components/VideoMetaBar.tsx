"use client";

import { Play, Clock, User, ExternalLink } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";

interface VideoMetaBarProps {
  title: string;
  duration: string;
  channel: string;
  /** Optional slot rendered to the right (e.g. action buttons). */
  actions?: React.ReactNode;
  /** Optional override for the stream URL — defaults to store value. */
  streamUrl?: string;
}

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
    // invalid URL
  }
  return null;
}

export function VideoMetaBar({ title, duration, channel, actions, streamUrl: streamUrlProp }: VideoMetaBarProps) {
  const storeUrl = useStreamsnap((s) => s.streamUrl);
  const streamUrl = streamUrlProp || storeUrl;
  const videoId = getYouTubeVideoId(streamUrl);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;

  return (
    <div className="mb-6 rounded-2xl border border-white/[0.08] bg-[rgba(255,255,255,0.025)] p-4 card-slide-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          {/* Thumbnail or fallback */}
          {thumbnailUrl ? (
            <a
              href={streamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 group/thumb cursor-pointer"
              aria-label="Open live stream"
            >
              <div
                className="relative overflow-hidden rounded-xl border border-white/10 group-hover/thumb:border-violet-500/40 transition-colors duration-200"
                style={{ width: 80, height: 52 }}
              >
                <img
                  src={thumbnailUrl}
                  alt={title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200">
                  <Play size={14} className="text-white" fill="currentColor" />
                </div>
              </div>
            </a>
          ) : (
            <div className="w-12 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center flex-shrink-0">
              <Play size={14} className="text-violet-400" fill="currentColor" />
            </div>
          )}

          <div className="min-w-0">
            {streamUrl ? (
              <a
                href={streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 group/link cursor-pointer max-w-[420px]"
              >
                <h2
                  className="text-sm font-semibold truncate group-hover/link:opacity-80 transition-opacity"
                  style={{
                    background: "linear-gradient(135deg, #e4e4e7 0%, #c4b5fd 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {title}
                </h2>
                <ExternalLink size={11} className="text-[#71717a] group-hover/link:text-violet-400 transition-colors flex-shrink-0" />
              </a>
            ) : (
              <h2
                className="text-sm font-semibold truncate"
                style={{
                  background: "linear-gradient(135deg, #e4e4e7 0%, #c4b5fd 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {title}
              </h2>
            )}
            <div className="flex items-center gap-3 mt-0.5 flex-wrap">
              {channel && (
                <span className="flex items-center gap-1 text-xs text-[#71717a]">
                  <User size={10} />
                  {channel}
                </span>
              )}
              {duration && (
                <span className="flex items-center gap-1.5 text-xs text-[#71717a]">
                  <Clock size={10} />
                  {duration}
                </span>
              )}
              {streamUrl && (
                <a
                  href={streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-[#71717a] hover:text-violet-400 transition-colors cursor-pointer"
                >
                  <ExternalLink size={9} />
                  View live stream
                </a>
              )}
            </div>
          </div>
        </div>

        {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
