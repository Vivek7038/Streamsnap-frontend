"use client";

import { useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import { CopyButton } from "@/components/CopyButton";
import { useStreamsnap } from "@/store/useStreamsnap";
import type { SocialOutput } from "@/types";

interface SocialCardProps {
  data: SocialOutput;
  error?: string | null;
}

// Converts any YouTube URL to the short youtu.be/VIDEO_ID form.
function toShortYouTubeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    let videoId: string | null = null;
    if (parsed.hostname === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("?")[0];
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v");
      if (!videoId && parsed.pathname.startsWith("/live/")) {
        videoId = parsed.pathname.split("/live/")[1]?.split("?")[0] ?? null;
      }
    }
    if (videoId) return `https://youtu.be/${videoId}`;
  } catch {
    // fall through to original
  }
  return url;
}

// Twitter counts any URL as 23 chars (t.co). Leave room for "\n\n" + URL.
const MAX_TWEET_TEXT = 280 - 23 - 2;

export function SocialCard({ data, error }: SocialCardProps) {
  const streamUrl = useStreamsnap((s) => s.streamUrl);
  const [ytTooltip, setYtTooltip] = useState(false);
  const [liTooltip, setLiTooltip] = useState(false);
  const ytTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shortUrl = toShortYouTubeUrl(streamUrl);

  const allDrafts = [
    `Twitter:\n${data.twitter}`,
    `LinkedIn:\n${data.linkedin}`,
    `YouTube Community:\n${data.youtube_community}`,
  ].join("\n\n---\n\n");

  function handleTwitter() {
    const tweetText =
      data.twitter.length > MAX_TWEET_TEXT
        ? data.twitter.slice(0, MAX_TWEET_TEXT - 1) + "…"
        : data.twitter;
    const text = encodeURIComponent(`${tweetText}\n\n${shortUrl}`);
    window.open(`https://x.com/intent/tweet?text=${text}`, "_blank");
  }

  function handleLinkedIn() {
    // Open the window first — clipboard.writeText is async and calling window.open
    // after an await causes popup blockers to fire in most browsers.
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shortUrl)}`,
      "_blank"
    );
    // LinkedIn's share URL cannot prefill post text; copy it so the user can paste.
    navigator.clipboard.writeText(data.linkedin).catch(() => {});
    setLiTooltip(true);
    if (liTimerRef.current) clearTimeout(liTimerRef.current);
    liTimerRef.current = setTimeout(() => setLiTooltip(false), 3500);
  }

  function handleYouTube() {
    // Open window first, then copy — same popup-blocker reason as LinkedIn.
    window.open("https://www.youtube.com/", "_blank");
    navigator.clipboard.writeText(data.youtube_community).catch(() => {});
    setYtTooltip(true);
    if (ytTimerRef.current) clearTimeout(ytTimerRef.current);
    ytTimerRef.current = setTimeout(() => setYtTooltip(false), 3000);
  }

  const actions = (
    <div className="flex flex-wrap gap-2 mt-1">
      <button
        type="button"
        data-element-id="post-twitter"
        onClick={handleTwitter}
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
      >
        Post to X / Twitter
      </button>
      <div className="relative">
        <button
          type="button"
          data-element-id="post-linkedin"
          onClick={handleLinkedIn}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
        >
          Share on LinkedIn
        </button>
        {liTooltip && (
          <span className="absolute bottom-full left-0 mb-1 whitespace-nowrap rounded bg-[#2a2a2a] border border-border px-2 py-1 text-xs text-foreground">
            Text copied — paste it in your LinkedIn post
          </span>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          data-element-id="post-youtube"
          onClick={handleYouTube}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
        >
          Post to YouTube Community
        </button>
        {ytTooltip && (
          <span className="absolute bottom-full left-0 mb-1 whitespace-nowrap rounded bg-[#2a2a2a] border border-border px-2 py-1 text-xs text-foreground">
            Text copied — paste it in your Community tab
          </span>
        )}
      </div>
    </div>
  );

  return (
    <ResultCard
      title="Social Posts"
      icon={<Share2 className="h-4 w-4" />}
      copyText={allDrafts}
      error={error}
      full
      actions={actions}
    >
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-medium text-foreground">X / Twitter</p>
            <CopyButton text={data.twitter} />
          </div>
          <p className="whitespace-pre-wrap">{data.twitter}</p>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-medium text-foreground">LinkedIn</p>
            <CopyButton text={data.linkedin} />
          </div>
          <p className="whitespace-pre-wrap">{data.linkedin}</p>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-medium text-foreground">YouTube Community</p>
            <CopyButton text={data.youtube_community} />
          </div>
          <p className="whitespace-pre-wrap">{data.youtube_community}</p>
        </div>
      </div>
    </ResultCard>
  );
}
