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

export function SocialCard({ data, error }: SocialCardProps) {
  const streamUrl = useStreamsnap((s) => s.streamUrl);
  const [ytTooltip, setYtTooltip] = useState(false);
  const ytTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allDrafts = [
    `Twitter:\n${data.twitter}`,
    `LinkedIn:\n${data.linkedin}`,
    `YouTube Community:\n${data.youtube_community}`,
  ].join("\n\n---\n\n");

  async function handleTwitter() {
    const text = encodeURIComponent(`${data.twitter}\n\n${streamUrl}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  }

  async function handleLinkedIn() {
    await navigator.clipboard.writeText(data.linkedin).catch(() => {});
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(streamUrl)}`,
      "_blank"
    );
  }

  async function handleYouTube() {
    await navigator.clipboard.writeText(data.youtube_community).catch(() => {});
    window.open("https://www.youtube.com/", "_blank");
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
      <button
        type="button"
        data-element-id="post-linkedin"
        onClick={handleLinkedIn}
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
      >
        Share on LinkedIn
      </button>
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
