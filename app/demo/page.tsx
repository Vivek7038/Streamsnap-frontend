"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { ResultCard } from "@/components/ResultCard";
import { ChaptersCard } from "@/components/ChaptersCard";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { SocialCard } from "@/components/SocialCard";
import {
  DEMO_STREAM_URL,
  DEMO_VIDEO_METADATA,
  DEMO_SUMMARY,
  DEMO_TITLES,
  DEMO_CHAPTERS,
  DEMO_DESCRIPTION,
  DEMO_PINNED_COMMENT,
  DEMO_THUMBNAIL,
  DEMO_CLIPS,
  DEMO_SOCIAL,
} from "@/lib/demoData";

export default function DemoPage() {
  const setStreamUrl = useStreamsnap((s) => s.setStreamUrl);

  // Seed the store so SocialCard share buttons use the demo URL.
  useEffect(() => {
    setStreamUrl(DEMO_STREAM_URL);
  }, [setStreamUrl]);

  return (
    <main className="min-h-screen px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <span className="text-border">|</span>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
            <Zap className="h-3 w-3" />
            Demo — sample output
          </div>
        </div>
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 rounded-md bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
        >
          Try with your stream →
        </Link>
      </div>

      {/* Video metadata strip */}
      <div className="mb-6 rounded-xl border border-border bg-[#0f0f0f] px-4 py-3">
        <p className="text-sm font-medium text-foreground">
          {DEMO_VIDEO_METADATA.title}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {DEMO_VIDEO_METADATA.duration} · {DEMO_VIDEO_METADATA.channel} ·{" "}
          <span className="font-mono">{DEMO_STREAM_URL}</span>
        </p>
      </div>

      {/* Cards — same grid layout as /app */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Summary — full width */}
        <ResultCard title="Stream Summary" full copyText={DEMO_SUMMARY.summary}>
          <p className="whitespace-pre-wrap">{DEMO_SUMMARY.summary}</p>
        </ResultCard>

        {/* Titles */}
        <ResultCard
          title="Title Suggestions"
          copyText={DEMO_TITLES.titles.join("\n")}
        >
          <ol className="space-y-1 list-decimal list-inside">
            {DEMO_TITLES.titles.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </ResultCard>

        {/* Chapters */}
        <ChaptersCard data={DEMO_CHAPTERS} />

        {/* SEO Description — full width */}
        <ResultCard
          title="SEO Description"
          full
          copyText={DEMO_DESCRIPTION.description}
        >
          <p className="whitespace-pre-wrap">{DEMO_DESCRIPTION.description}</p>
        </ResultCard>

        {/* Pinned Comment */}
        <ResultCard
          title="Pinned Comment"
          copyText={DEMO_PINNED_COMMENT.comment}
        >
          <p className="whitespace-pre-wrap">{DEMO_PINNED_COMMENT.comment}</p>
        </ResultCard>

        {/* Thumbnail Moment */}
        <ThumbnailCard data={DEMO_THUMBNAIL} />

        {/* Clip Suggestions — full width */}
        <ResultCard
          title="Clip Suggestions"
          full
          copyText={DEMO_CLIPS.clips
            .map((c) => `${c.start}–${c.end} · ${c.title} · ${c.reason}`)
            .join("\n")}
        >
          <ul className="space-y-2">
            {DEMO_CLIPS.clips.map((c, i) => (
              <li
                key={i}
                className="border-b border-border/40 pb-2 last:border-0 last:pb-0"
              >
                <span className="font-mono text-xs text-foreground">
                  {c.start}–{c.end}
                </span>
                <span className="mx-2 text-border">·</span>
                <span className="font-medium text-foreground">{c.title}</span>
                <p className="mt-0.5 text-xs">{c.reason}</p>
              </li>
            ))}
          </ul>
        </ResultCard>

        {/* Social Posts — full width */}
        <SocialCard data={DEMO_SOCIAL} />

      </div>

      {/* Bottom CTA */}
      <div className="mt-10 rounded-xl border border-violet-500/20 bg-violet-500/5 p-6 text-center">
        <p className="text-sm font-semibold text-foreground mb-1">
          This is what Streamsnap generates for your stream in ~30 seconds.
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Paste any public YouTube VOD or recently ended live stream URL to get your own content pack.
        </p>
        <Link
          href="/app"
          className="inline-flex items-center gap-2 rounded-md bg-violet-600 hover:bg-violet-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          Generate my content pack →
        </Link>
      </div>
    </main>
  );
}
