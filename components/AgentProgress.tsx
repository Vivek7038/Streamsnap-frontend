"use client";

import { CheckCircle2, XCircle, Loader2, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStreamsnap } from "@/store/useStreamsnap";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";

const AGENT_ACCENT: Record<string, string> = {
  summary: "#6EE7B7",
  titles: "#FCD34D",
  chapters: "#8B5CF6",
  description: "#818CF8",
  pinned_comment: "#C4B5FD",
  thumbnail: "#FBB024",
  clips: "#F87171",
  social: "#60A5FA",
};

export function AgentProgress() {
  const videoMetadata = useStreamsnap((s) => s.videoMetadata);
  const transcriptChunks = useStreamsnap((s) => s.transcriptChunks);
  const agentStatus = useStreamsnap((s) => s.agentStatus);
  const runStatus = useStreamsnap((s) => s.runStatus);
  const preferences = useStreamsnap((s) => s.preferences);

  const { enabledFeatures } = preferences;
  const enabledAgents = CANONICAL_AGENTS.filter((a) => enabledFeatures[a.prefKey]);
  const wordCount = transcriptChunks.reduce(
    (acc, c) => acc + c.text.split(/\s+/).length,
    0
  );
  const completedCount = enabledAgents.filter(
    (a) => agentStatus[a.key] === "complete"
  ).length;
  const progress =
    enabledAgents.length > 0 ? (completedCount / enabledAgents.length) * 100 : 0;

  const isGenerating = runStatus === "generating";
  const isDone = runStatus === "done";
  const isFetching = runStatus === "fetching_transcript";
  const isError = runStatus === "error";

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[rgba(255,255,255,0.025)] p-5 space-y-4 card-slide-in">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center flex-shrink-0">
            {isDone ? (
              <CheckCircle2 size={14} className="text-violet-400" />
            ) : (
              <Zap size={14} className="text-violet-400" />
            )}
          </div>
          <div className="flex items-center gap-2">
            {isFetching && (
              <>
                <span className="text-[13px] font-semibold text-white/90">
                  Fetching transcript
                </span>
                <div className="flex gap-1 ml-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full bg-violet-400 app-pulse"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </>
            )}
            {isGenerating && (
              <>
                <span className="text-[13px] font-semibold text-white/90">
                  Generating content pack
                </span>
                <div className="flex gap-1 ml-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full bg-violet-400 app-pulse"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </>
            )}
            {isDone && (
              <span className="text-[13px] font-semibold text-white/90">
                Content pack ready{" "}
                <span
                  style={{
                    background: "linear-gradient(135deg, #c4b5fd, #818cf8)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  ✦
                </span>
              </span>
            )}
            {isError && (
              <span className="text-[13px] font-semibold text-red-400">
                Generation failed
              </span>
            )}
          </div>
        </div>

        {(isGenerating || isDone) && enabledAgents.length > 0 && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-xs font-bold" style={{ color: "#8B5CF6" }}>
              {completedCount}
            </span>
            <span className="text-xs text-[#71717a]">/ {enabledAgents.length}</span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {(isGenerating || isDone) && (
        <div className="h-[3px] rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #8B5CF6, #6366F1, #818CF8)",
              boxShadow: "0 0 8px rgba(139,92,246,0.5)",
            }}
          />
        </div>
      )}

      {/* Fetching transcript bar */}
      {isFetching && (
        <div className="h-[3px] rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full w-2/5 rounded-full app-pulse"
            style={{
              background: "linear-gradient(90deg, #8B5CF6, #6366F1)",
            }}
          />
        </div>
      )}

      {/* Transcript info chips */}
      {videoMetadata && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-400">
            <CheckCircle2 size={10} />
            Transcript ready
          </span>
          {videoMetadata.channel && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-xs text-[#a1a1aa]">
              {videoMetadata.channel}
            </span>
          )}
          {videoMetadata.duration && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-xs text-[#a1a1aa]">
              <Clock size={10} />
              {videoMetadata.duration}
            </span>
          )}
          {wordCount > 0 && (
            <span className="text-xs text-[#71717a]">
              ~{wordCount.toLocaleString()} words
            </span>
          )}
        </div>
      )}

      {/* Per-agent status grid */}
      {(isGenerating || isDone || isError) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {enabledAgents.map((agent) => {
            const status = agentStatus[agent.key] ?? "idle";
            const accent = AGENT_ACCENT[agent.key] ?? "#8B5CF6";
            return (
              <div
                key={agent.key}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 transition-all duration-500",
                  status === "complete"
                    ? "bg-white/[0.04] border-white/[0.08]"
                    : status === "error"
                    ? "bg-red-500/5 border-red-500/20"
                    : "bg-white/[0.02] border-white/[0.05]"
                )}
              >
                {status === "complete" ? (
                  <CheckCircle2
                    size={12}
                    style={{ color: accent, flexShrink: 0 }}
                  />
                ) : status === "error" ? (
                  <XCircle size={12} className="text-red-400 flex-shrink-0" />
                ) : status === "pending" ? (
                  <Loader2 size={12} className="animate-spin text-violet-400 flex-shrink-0" />
                ) : (
                  <div className="w-3 h-3 rounded-full border border-white/20 flex-shrink-0" />
                )}
                <span
                  className={cn(
                    "text-xs truncate",
                    status === "complete"
                      ? "text-white/80"
                      : status === "error"
                      ? "text-red-400/80"
                      : "text-[#71717a]"
                  )}
                >
                  {agent.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
