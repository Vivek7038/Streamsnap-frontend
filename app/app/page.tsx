"use client";

import { useEffect, useRef } from "react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { postTranscript } from "@/lib/api";
import { runGenerate } from "@/lib/sseClient";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";
import { RotateCcw, Plus } from "lucide-react";

import { AppIdleView } from "@/components/AppIdleView";
import { VideoMetaBar } from "@/components/VideoMetaBar";
import { AgentProgress } from "@/components/AgentProgress";
import { ResultCard } from "@/components/ResultCard";

import { SummaryCard } from "@/components/SummaryCard";
import { TitlesCard } from "@/components/TitlesCard";
import { ChaptersCard } from "@/components/ChaptersCard";
import { DescriptionCard } from "@/components/DescriptionCard";
import { PinnedCommentCard } from "@/components/PinnedCommentCard";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { ClipsCard } from "@/components/ClipsCard";
import { SocialCard } from "@/components/SocialCard";

import type {
  SummaryOutput,
  TitleOutput,
  DescriptionOutput,
  PinnedCommentOutput,
  ClipOutput,
  UserPreferences,
} from "@/types";

export default function AppPage() {
  const runStatus = useStreamsnap((s) => s.runStatus);
  const streamUrl = useStreamsnap((s) => s.streamUrl);
  const videoMetadata = useStreamsnap((s) => s.videoMetadata);
  const transcriptChunks = useStreamsnap((s) => s.transcriptChunks);
  const preferences = useStreamsnap((s) => s.preferences);
  const agentStatus = useStreamsnap((s) => s.agentStatus);
  const agentResults = useStreamsnap((s) => s.agentResults);
  const agentErrors = useStreamsnap((s) => s.agentErrors);
  const runError = useStreamsnap((s) => s.runError);

  const recordAgentComplete = useStreamsnap((s) => s.recordAgentComplete);
  const recordAgentError = useStreamsnap((s) => s.recordAgentError);
  const markDone = useStreamsnap((s) => s.markDone);
  const failRun = useStreamsnap((s) => s.failRun);
  const startTranscript = useStreamsnap((s) => s.startTranscript);
  const setTranscript = useStreamsnap((s) => s.setTranscript);
  const startGenerating = useStreamsnap((s) => s.startGenerating);
  const runAgain = useStreamsnap((s) => s.runAgain);
  const reset = useStreamsnap((s) => s.reset);
  const setPreferences = useStreamsnap((s) => s.setPreferences);

  const hasRunRef = useRef(false);
  const autoSubmittedRef = useRef(false);

  // Preset preferences from landing-page query params
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tone = params.get("tone");
    const audience = params.get("audience");
    const featuresRaw = params.get("features");

    if (!tone && !audience && !featuresRaw) return;

    const update: Parameters<typeof setPreferences>[0] = {};

    const validTones: UserPreferences["tone"][] = ["professional", "casual", "hype", "educational"];
    if (tone && (validTones as string[]).includes(tone)) {
      update.tone = tone as UserPreferences["tone"];
    }

    const validAudiences: UserPreferences["audience"][] = ["developers", "gamers", "creators", "business", "general"];
    if (audience && (validAudiences as string[]).includes(audience)) {
      update.audience = audience as UserPreferences["audience"];
    }

    if (featuresRaw) {
      const enabled = new Set(featuresRaw.split(","));
      update.enabledFeatures = {
        summary: enabled.has("summary"),
        titles: enabled.has("titles"),
        chapters: enabled.has("chapters"),
        description: enabled.has("description"),
        pinnedComment: enabled.has("pinnedComment"),
        thumbnail: enabled.has("thumbnail"),
        clips: enabled.has("clips"),
        social: enabled.has("social"),
      };
    }

    setPreferences(update);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-submit ONLY when arriving from the landing page (it always injects tone+audience params).
  // Without this guard, navigating to /app after the demo page would auto-fire the API
  // because the demo page seeds streamUrl into the store.
  useEffect(() => {
    if (autoSubmittedRef.current) return;
    if (runStatus !== "idle") return;
    if (!streamUrl) return;

    // Require landing-page query params — direct navigation / demo → /app should never auto-run
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (!params.get("tone") && !params.get("audience")) return;
    }

    autoSubmittedRef.current = true;

    async function autoRun() {
      startTranscript();
      const result = await postTranscript(streamUrl);
      if (!result.ok) {
        failRun(result.message);
        return;
      }
      const { data } = result;
      setTranscript(
        { title: data.video_title, duration: data.video_duration, channel: data.channel_name },
        data.transcript_chunks,
      );
      startGenerating();
    }

    autoRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (runStatus === "idle") hasRunRef.current = false;
  }, [runStatus]);

  useEffect(() => {
    if (runStatus !== "generating") return;
    if (hasRunRef.current) return;
    if (!videoMetadata) return;

    hasRunRef.current = true;

    runGenerate(
      { transcriptChunks, videoMetadata, preferences },
      {
        onAgentEvent(evt) {
          if (evt.status === "complete") recordAgentComplete(evt.agent, evt.data);
          else if (evt.status === "error") recordAgentError(evt.agent, evt.message);
        },
        onDone() { markDone(); },
        onError(message) { failRun(message); },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runStatus]);

  // ── Idle / pre-generation error ────────────────────────────────────────────
  const isPreGenerationError =
    runStatus === "error" && !videoMetadata && transcriptChunks.length === 0;

  if (runStatus === "idle" || isPreGenerationError) {
    return <AppIdleView />;
  }

  // ── Results view ───────────────────────────────────────────────────────────
  const { enabledFeatures } = preferences;

  const actionButtons = (runStatus === "done" || runStatus === "error") && (
    <>
      <button
        type="button"
        data-element-id="run-again"
        onClick={() => { hasRunRef.current = false; runAgain(); }}
        style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)", color: "#a1a1aa" }}
        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-white/[0.07] hover:text-white/80 hover:border-white/20 transition-all duration-200"
      >
        <RotateCcw size={11} />
        Run again
      </button>
      <button
        type="button"
        data-element-id="new-url"
        onClick={reset}
        style={{ background: "rgba(139,92,246,0.1)", borderColor: "rgba(139,92,246,0.25)", color: "#c4b5fd" }}
        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-violet-500/20 transition-all duration-200"
      >
        <Plus size={11} />
        New URL
      </button>
    </>
  );

  function renderCard(key: string, animDelay = 0) {
    const meta = CANONICAL_AGENTS.find((a) => a.key === key);
    if (!meta) return null;
    if (!enabledFeatures[meta.prefKey]) return null;

    const status = agentStatus[meta.key as keyof typeof agentStatus];
    const err = agentErrors[meta.key as keyof typeof agentErrors] ?? null;

    if (status === "error") {
      switch (key) {
        case "summary":    return <SummaryCard key={key} data={{ summary: "" }} error={err} animDelay={animDelay} />;
        case "titles":     return <TitlesCard key={key} data={{ titles: [] }} error={err} animDelay={animDelay} />;
        case "chapters":   return <ChaptersCard key={key} data={{ chapters: [] }} error={err} animDelay={animDelay} />;
        case "description":return <DescriptionCard key={key} data={{ description: "" }} error={err} animDelay={animDelay} />;
        case "pinned_comment": return <PinnedCommentCard key={key} data={{ comment: "" }} error={err} animDelay={animDelay} />;
        case "thumbnail":  return <ThumbnailCard key={key} data={{ timestamp: "", reason: "", text_options: [] }} error={err} animDelay={animDelay} />;
        case "clips":      return <ClipsCard key={key} data={{ clips: [] }} error={err} animDelay={animDelay} />;
        case "social":     return <SocialCard key={key} data={{ twitter: "", linkedin: "", youtube_community: "" }} error={err} animDelay={animDelay} />;
        default: return (
          <ResultCard key={key} title={meta.label} error={err} full={meta.full} animDelay={animDelay}>{null}</ResultCard>
        );
      }
    }

    if (status !== "complete") return null;

    const data = agentResults[meta.key as keyof typeof agentResults];
    if (!data) return null;

    switch (key) {
      case "summary":     return <SummaryCard key={key} data={data as SummaryOutput} animDelay={animDelay} />;
      case "titles":      return <TitlesCard key={key} data={data as TitleOutput} animDelay={animDelay} />;
      case "chapters":    return <ChaptersCard key={key} data={data as import("@/types").ChapterOutput} animDelay={animDelay} />;
      case "description": return <DescriptionCard key={key} data={data as DescriptionOutput} animDelay={animDelay} />;
      case "pinned_comment": return <PinnedCommentCard key={key} data={data as PinnedCommentOutput} animDelay={animDelay} />;
      case "thumbnail":   return <ThumbnailCard key={key} data={data as import("@/types").ThumbnailOutput} animDelay={animDelay} />;
      case "clips":       return <ClipsCard key={key} data={data as ClipOutput} animDelay={animDelay} />;
      case "social":      return <SocialCard key={key} data={data as import("@/types").SocialOutput} animDelay={animDelay} />;
      default:            return null;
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
        {videoMetadata && (
          <VideoMetaBar
            title={videoMetadata.title}
            duration={videoMetadata.duration}
            channel={videoMetadata.channel}
            actions={actionButtons || undefined}
          />
        )}

        {runStatus === "error" && runError && (
          <div
            className="mb-6 rounded-2xl border border-red-500/30 p-4 flex items-start gap-2"
            style={{ background: "rgba(239,68,68,0.06)" }}
          >
            <span className="text-red-400 text-sm flex-shrink-0 mt-0.5">⚠</span>
            <p className="text-sm text-red-400">
              Run failed: {runError.message}
            </p>
          </div>
        )}

        <div className="mb-6">
          <AgentProgress />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CANONICAL_AGENTS.map((agent, i) => renderCard(agent.key, i * 80))}
        </div>
      </main>
    </>
  );
}
