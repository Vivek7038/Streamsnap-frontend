"use client";

import { useEffect, useRef } from "react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { postTranscript } from "@/lib/api";
import { URLInput } from "@/components/URLInput";
import { CustomizePanel } from "@/components/CustomizePanel";
import { AgentProgress } from "@/components/AgentProgress";
import { ResultCard } from "@/components/ResultCard";
import { ChaptersCard } from "@/components/ChaptersCard";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { SocialCard } from "@/components/SocialCard";
import { runGenerate } from "@/lib/sseClient";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";
import type { SummaryOutput, TitleOutput, DescriptionOutput, PinnedCommentOutput, ClipOutput, UserPreferences } from "@/types";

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
  // Guard for the auto-submit so it fires only once per landing-page navigation.
  const autoSubmittedRef = useRef(false);

  // ── Preset preferences from query params (must run before autoRun) ───────
  // Landing page serializes tone/audience/features into the URL when redirecting.
  // Zustand setPreferences is synchronous, so by the time autoRun fires the
  // store already reflects the chosen settings.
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

  // ── Auto-submit when arriving from the landing page ───────────────────────
  // The landing page stores the URL and navigates here. We detect a pending URL
  // (streamUrl set, runStatus still idle) and kick off the full transcript flow.
  useEffect(() => {
    if (autoSubmittedRef.current) return;
    if (runStatus !== "idle") return;
    if (!streamUrl) return;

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
        data.transcript_chunks
      );
      startGenerating();
    }

    autoRun();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (runStatus === "idle") {
      hasRunRef.current = false;
    }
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
          if (evt.status === "complete") {
            recordAgentComplete(evt.agent, evt.data);
          } else if (evt.status === "error") {
            recordAgentError(evt.agent, evt.message);
          }
        },
        onDone() {
          markDone();
        },
        onError(message) {
          failRun(message);
        },
      }
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runStatus]);

  const isPreGenerationError =
    runStatus === "error" && !videoMetadata && transcriptChunks.length === 0;

  if (runStatus === "idle" || isPreGenerationError) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center min-h-screen">
        <div className="w-full max-w-[720px] mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Paste your stream URL.{" "}
            <span className="text-muted-foreground">Get everything to publish.</span>
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            Chapters, description, titles, thumbnail moment, pinned comment, clips &amp; social —
            in ~30s.
          </p>

          <div className="mt-8">
            <URLInput />
            <CustomizePanel />
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="rounded-lg border border-border bg-[#141414] p-4">
              <p className="text-sm text-foreground">
                ⏱ Timestamped chapters &amp; SEO description, ready to paste.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-[#141414] p-4">
              <p className="text-sm text-foreground">
                🖼 Best thumbnail moment + clip suggestions, no scrubbing.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-[#141414] p-4">
              <p className="text-sm text-foreground">
                🚀 One-click social posts for X, LinkedIn &amp; YouTube.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const { enabledFeatures } = preferences;

  function renderCard(key: string) {
    const meta = CANONICAL_AGENTS.find((a) => a.key === key);
    if (!meta) return null;
    if (!enabledFeatures[meta.prefKey]) return null;

    const status = agentStatus[meta.key as keyof typeof agentStatus];
    const err = agentErrors[meta.key as keyof typeof agentErrors] ?? null;

    if (status === "error") {
      switch (key) {
        case "chapters":
          return <ChaptersCard key={key} data={{ chapters: [] }} error={err} />;
        case "thumbnail":
          return <ThumbnailCard key={key} data={{ timestamp: "", reason: "", text_options: [] }} error={err} />;
        case "social":
          return <SocialCard key={key} data={{ twitter: "", linkedin: "", youtube_community: "" }} error={err} />;
        default:
          return (
            <ResultCard key={key} title={meta.label} error={err} full={meta.full}>
              {null}
            </ResultCard>
          );
      }
    }

    if (status !== "complete") return null;

    const data = agentResults[meta.key as keyof typeof agentResults];
    if (!data) return null;

    switch (key) {
      case "summary": {
        const d = data as SummaryOutput;
        return (
          <ResultCard key={key} title="Stream Summary" full copyText={d.summary}>
            <p className="whitespace-pre-wrap">{d.summary}</p>
          </ResultCard>
        );
      }
      case "titles": {
        const d = data as TitleOutput;
        const joined = d.titles.join("\n");
        return (
          <ResultCard key={key} title="Title Suggestions" copyText={joined}>
            <ol className="space-y-1 list-decimal list-inside">
              {d.titles.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>
          </ResultCard>
        );
      }
      case "chapters":
        return <ChaptersCard key={key} data={data as import("@/types").ChapterOutput} />;
      case "description": {
        const d = data as DescriptionOutput;
        return (
          <ResultCard key={key} title="SEO Description" full copyText={d.description}>
            <p className="whitespace-pre-wrap">{d.description}</p>
          </ResultCard>
        );
      }
      case "pinned_comment": {
        const d = data as PinnedCommentOutput;
        return (
          <ResultCard key={key} title="Pinned Comment" copyText={d.comment}>
            <p className="whitespace-pre-wrap">{d.comment}</p>
          </ResultCard>
        );
      }
      case "thumbnail":
        return <ThumbnailCard key={key} data={data as import("@/types").ThumbnailOutput} />;
      case "clips": {
        const d = data as ClipOutput;
        const copyText = d.clips
          .map((c) => `${c.start}–${c.end} · ${c.title} · ${c.reason}`)
          .join("\n");
        return (
          <ResultCard key={key} title="Clip Suggestions" full copyText={copyText}>
            <ul className="space-y-2">
              {d.clips.map((c, i) => (
                <li key={i} className="border-b border-border/40 pb-2 last:border-0 last:pb-0">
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
        );
      }
      case "social":
        return <SocialCard key={key} data={data as import("@/types").SocialOutput} />;
      default:
        return null;
    }
  }

  return (
    <main className="min-h-screen px-6 py-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="text-sm text-muted-foreground">
          {videoMetadata && (
            <span>
              {[videoMetadata.title, videoMetadata.duration, videoMetadata.channel]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </div>
        <div className="flex gap-2" data-element-id="actions">
          {(runStatus === "done" || runStatus === "error") && (
            <button
              type="button"
              data-element-id="run-again"
              onClick={() => {
                hasRunRef.current = false;
                runAgain();
              }}
              className="inline-flex items-center rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
            >
              Run again
            </button>
          )}
          {(runStatus === "done" || runStatus === "error") && (
            <button
              type="button"
              data-element-id="new-url"
              onClick={reset}
              className="inline-flex items-center rounded-md border border-border bg-[#1a1a1a] px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
            >
              New URL
            </button>
          )}
        </div>
      </div>

      {runStatus === "error" && runError && (
        <div className="mb-6 rounded-xl border border-destructive/40 bg-[#0f0f0f] p-4 text-sm text-destructive">
          ⚠️ Run failed: {runError.message}
        </div>
      )}

      <div className="mb-6">
        <AgentProgress />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CANONICAL_AGENTS.map((agent) => renderCard(agent.key))}
      </div>
    </main>
  );
}
