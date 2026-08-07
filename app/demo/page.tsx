"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Zap, ArrowRight } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";

import { VideoMetaBar } from "@/components/VideoMetaBar";
import { AgentProgress } from "@/components/AgentProgress";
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
import type { AgentKey, AgentPayloadMap } from "@/types";

// How long each card "takes" to generate, staggered one after another.
const TRANSCRIPT_DELAY_MS = 900;
const FIRST_AGENT_DELAY_MS = 500;
const AGENT_STEP_MS = 750;
const DONE_DELAY_MS = 400;

const DEMO_AGENT_DATA: AgentPayloadMap = {
  summary: DEMO_SUMMARY,
  titles: DEMO_TITLES,
  chapters: DEMO_CHAPTERS,
  description: DEMO_DESCRIPTION,
  pinned_comment: DEMO_PINNED_COMMENT,
  thumbnail: DEMO_THUMBNAIL,
  clips: DEMO_CLIPS,
  social: DEMO_SOCIAL,
};

export default function DemoPage() {
  const runStatus = useStreamsnap((s) => s.runStatus);
  const videoMetadata = useStreamsnap((s) => s.videoMetadata);
  const agentStatus = useStreamsnap((s) => s.agentStatus);
  const agentResults = useStreamsnap((s) => s.agentResults);

  const reset = useStreamsnap((s) => s.reset);
  const setPreferences = useStreamsnap((s) => s.setPreferences);
  const setStreamUrl = useStreamsnap((s) => s.setStreamUrl);
  const startTranscript = useStreamsnap((s) => s.startTranscript);
  const setTranscript = useStreamsnap((s) => s.setTranscript);
  const startGenerating = useStreamsnap((s) => s.startGenerating);
  const recordAgentComplete = useStreamsnap((s) => s.recordAgentComplete);
  const markDone = useStreamsnap((s) => s.markDone);

  // Simulate a generation run: fetch transcript, then complete each
  // agent card one by one — no backend calls, just staged store updates
  // so the status tab (AgentProgress) and card grid animate like a real run.
  // Cleanup cancels any pending timers, so this stays correct even if the
  // effect re-fires (e.g. React StrictMode's dev double-invoke).
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    reset();
    setPreferences({
      enabledFeatures: {
        summary: true,
        titles: true,
        chapters: true,
        description: true,
        pinnedComment: true,
        thumbnail: true,
        clips: true,
        social: true,
      },
    });
    setStreamUrl(DEMO_STREAM_URL);
    startTranscript();

    timers.push(
      setTimeout(() => {
        setTranscript(DEMO_VIDEO_METADATA, []);
        startGenerating();

        CANONICAL_AGENTS.forEach((agent, i) => {
          timers.push(
            setTimeout(() => {
              const key = agent.key as AgentKey;
              recordAgentComplete(key, DEMO_AGENT_DATA[key]);

              if (i === CANONICAL_AGENTS.length - 1) {
                timers.push(setTimeout(() => markDone(), DONE_DELAY_MS));
              }
            }, FIRST_AGENT_DELAY_MS + i * AGENT_STEP_MS)
          );
        });
      }, TRANSCRIPT_DELAY_MS)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function renderCard(key: string, animDelay = 0) {
    const status = agentStatus[key as AgentKey];
    if (status !== "complete") return null;

    const data = agentResults[key as AgentKey];
    if (!data) return null;

    switch (key) {
      case "summary": return <SummaryCard key={key} data={data as AgentPayloadMap["summary"]} animDelay={animDelay} />;
      case "titles": return <TitlesCard key={key} data={data as AgentPayloadMap["titles"]} animDelay={animDelay} />;
      case "chapters": return <ChaptersCard key={key} data={data as AgentPayloadMap["chapters"]} animDelay={animDelay} />;
      case "description": return <DescriptionCard key={key} data={data as AgentPayloadMap["description"]} animDelay={animDelay} />;
      case "pinned_comment": return <PinnedCommentCard key={key} data={data as AgentPayloadMap["pinned_comment"]} animDelay={animDelay} />;
      case "thumbnail": return <ThumbnailCard key={key} data={data as AgentPayloadMap["thumbnail"]} animDelay={animDelay} />;
      case "clips": return <ClipsCard key={key} data={data as AgentPayloadMap["clips"]} animDelay={animDelay} />;
      case "social": return <SocialCard key={key} data={data as AgentPayloadMap["social"]} animDelay={animDelay} />;
      default: return null;
    }
  }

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

        {videoMetadata && (
          <VideoMetaBar
            title={videoMetadata.title}
            duration={videoMetadata.duration}
            channel={videoMetadata.channel}
          />
        )}

        {/* Live status tab — mirrors the real /app generation flow */}
        <div className="mb-6">
          <AgentProgress />
        </div>

        {/* Cards — appear one by one as each simulated agent completes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CANONICAL_AGENTS.map((agent) => renderCard(agent.key))}
        </div>

        {/* Bottom CTA — only once the simulated run is done */}
        {runStatus === "done" && (
          <div
            className="mt-8 rounded-2xl border p-8 text-center card-slide-in"
            style={{
              borderColor: "rgba(139,92,246,0.2)",
              background:
                "radial-gradient(ellipse at center top, rgba(139,92,246,0.08) 0%, transparent 60%)",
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
        )}
      </main>
    </>
  );
}
