"use client";

import { useEffect, useRef } from "react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { URLInput } from "@/components/URLInput";
import { CustomizePanel } from "@/components/CustomizePanel";
import { AgentProgress } from "@/components/AgentProgress";
import { ResultCard } from "@/components/ResultCard";
import { ChaptersCard } from "@/components/ChaptersCard";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { SocialCard } from "@/components/SocialCard";
import { runGenerate } from "@/lib/sseClient";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";
import type { SummaryOutput, TitleOutput, DescriptionOutput, PinnedCommentOutput, ClipOutput } from "@/types";

export default function Home() {
  const runStatus = useStreamsnap((s) => s.runStatus);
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
  const runAgain = useStreamsnap((s) => s.runAgain);
  const reset = useStreamsnap((s) => s.reset);

  // Guard so runGenerate fires exactly once per run cycle.
  const hasRunRef = useRef(false);

  // Reset the guard when returning to idle so the next run can fire.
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

  // ── Homepage / idle ──────────────────────────────────────────────────────────

  // Pre-generation error: failure before any transcript metadata/chunks existed.
  // URLInput already surfaces runError.message via displayError in this branch.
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

  // ── Results layout (fetching_transcript | generating | done | error) ─────────

  const { enabledFeatures } = preferences;

  function renderCard(key: string) {
    const meta = CANONICAL_AGENTS.find((a) => a.key === key);
    if (!meta) return null;
    if (!enabledFeatures[meta.prefKey]) return null;

    const status = agentStatus[meta.key as keyof typeof agentStatus];
    const err = agentErrors[meta.key as keyof typeof agentErrors] ?? null;

    if (status === "error") {
      // Render an error card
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
      {/* Top bar */}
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

      {/* Whole-run error banner */}
      {runStatus === "error" && runError && (
        <div className="mb-6 rounded-xl border border-destructive/40 bg-[#0f0f0f] p-4 text-sm text-destructive">
          ⚠️ Run failed: {runError.message}
        </div>
      )}

      {/* Progress panel */}
      <div className="mb-6">
        <AgentProgress />
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CANONICAL_AGENTS.map((agent) => renderCard(agent.key))}
      </div>
    </main>
  );
}
