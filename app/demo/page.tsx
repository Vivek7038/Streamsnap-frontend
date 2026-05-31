"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Zap, ArrowRight } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";

import { VideoMetaBar } from "@/components/VideoMetaBar";
import { SummaryCard } from "@/components/SummaryCard";
import { TitlesCard } from "@/components/TitlesCard";
import { ChaptersCard } from "@/components/ChaptersCard";
import { DescriptionCard } from "@/components/DescriptionCard";
import { PinnedCommentCard } from "@/components/PinnedCommentCard";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { ClipsCard } from "@/components/ClipsCard";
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
    <>
      {/* Fixed page background */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          background: "#080808",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        aria-hidden="true"
      />
      {/* Top violet glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 pointer-events-none -z-10"
        aria-hidden="true"
        style={{
          width: 900,
          height: 400,
          background:
            "radial-gradient(ellipse at center, rgba(139,92,246,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />

      <main className="min-h-screen px-6 py-8 max-w-5xl mx-auto">
        {/* Header bar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3 card-slide-in">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#71717a] hover:text-white/70 transition-colors duration-200"
            >
              <ArrowLeft size={13} />
              Back
            </Link>
            <div
              className="w-px h-4"
              style={{ background: "rgba(255,255,255,0.1)" }}
            />
            <div
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
              style={{
                borderColor: "rgba(139,92,246,0.3)",
                background: "rgba(139,92,246,0.1)",
                color: "#c4b5fd",
              }}
            >
              <Zap size={11} />
              Demo — sample output
            </div>
          </div>

          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
              boxShadow: "0 0 20px rgba(139,92,246,0.3)",
            }}
          >
            Try with your stream
            <ArrowRight size={13} />
          </Link>
        </div>

        <VideoMetaBar
          title={DEMO_VIDEO_METADATA.title}
          duration={DEMO_VIDEO_METADATA.duration}
          channel={DEMO_VIDEO_METADATA.channel}
        />

        {/* Cards — same grid as /app with staggered entrance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SummaryCard data={DEMO_SUMMARY} animDelay={0} />
          <TitlesCard data={DEMO_TITLES} animDelay={80} />
          <ChaptersCard data={DEMO_CHAPTERS} animDelay={160} />
          <DescriptionCard data={DEMO_DESCRIPTION} animDelay={240} />
          <PinnedCommentCard data={DEMO_PINNED_COMMENT} animDelay={320} />
          <ThumbnailCard data={DEMO_THUMBNAIL} animDelay={400} />
          <ClipsCard data={DEMO_CLIPS} animDelay={480} />
          <SocialCard data={DEMO_SOCIAL} animDelay={560} />
        </div>

        {/* Bottom CTA */}
        <div
          className="mt-8 rounded-2xl border p-8 text-center card-slide-in"
          style={{
            borderColor: "rgba(139,92,246,0.2)",
            background:
              "radial-gradient(ellipse at center top, rgba(139,92,246,0.08) 0%, transparent 60%)",
            animationDelay: "640ms",
          }}
        >
          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium mb-4"
            style={{
              borderColor: "rgba(139,92,246,0.3)",
              background: "rgba(139,92,246,0.1)",
              color: "#c4b5fd",
            }}
          >
            <Zap size={10} />
            Free to try · No login required
          </div>
          <p className="text-sm font-semibold text-white/90 mb-1">
            This is what Streamsnap generates for your stream in ~30 seconds.
          </p>
          <p className="text-xs text-[#a1a1aa] mb-6 max-w-sm mx-auto leading-relaxed">
            Paste any public YouTube VOD or recently ended live stream URL to get your own
            content pack.
          </p>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
              boxShadow: "0 0 30px rgba(139,92,246,0.35)",
            }}
          >
            Generate my content pack
            <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    </>
  );
}
