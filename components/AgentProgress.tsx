"use client";

import { useStreamsnap } from "@/store/useStreamsnap";
import { CANONICAL_AGENTS } from "@/lib/agentMeta";

const STATUS_ICON: Record<string, string> = {
  idle: "⏳",
  pending: "⏳",
  complete: "✅",
  error: "⚠️",
};

export function AgentProgress() {
  const videoMetadata = useStreamsnap((s) => s.videoMetadata);
  const transcriptChunks = useStreamsnap((s) => s.transcriptChunks);
  const agentStatus = useStreamsnap((s) => s.agentStatus);
  const runStatus = useStreamsnap((s) => s.runStatus);
  const preferences = useStreamsnap((s) => s.preferences);

  const { enabledFeatures } = preferences;
  const enabledAgents = CANONICAL_AGENTS.filter((a) => enabledFeatures[a.prefKey]);
  const wordCount = transcriptChunks.reduce((acc, c) => acc + c.text.split(/\s+/).length, 0);

  return (
    <div className="rounded-xl border border-border bg-[#0f0f0f] p-4 space-y-3">
      {/* Transcript status */}
      <div className="space-y-1">
        {runStatus === "fetching_transcript" ? (
          <p className="text-sm text-muted-foreground animate-pulse">Fetching transcript…</p>
        ) : videoMetadata ? (
          <div className="text-sm text-muted-foreground space-y-0.5">
            <p>
              <span className="text-foreground font-medium">✅ Transcript ready</span>
              {videoMetadata.title && (
                <span className="ml-2 text-xs">— {videoMetadata.title}</span>
              )}
            </p>
            <p className="text-xs">
              {[
                videoMetadata.duration && `Duration: ${videoMetadata.duration}`,
                videoMetadata.channel && `Channel: ${videoMetadata.channel}`,
                wordCount > 0 && `~${wordCount.toLocaleString()} words`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        ) : null}
      </div>

      {/* Agents running */}
      {runStatus === "generating" && (
        <p className="text-sm text-muted-foreground">
          Running {enabledAgents.length} agent{enabledAgents.length !== 1 ? "s" : ""} in
          parallel…
        </p>
      )}

      {/* Per-agent checklist */}
      {(runStatus === "generating" || runStatus === "done" || runStatus === "error") && (
        <ul className="space-y-1">
          {enabledAgents.map((agent) => {
            const status = agentStatus[agent.key] ?? "idle";
            return (
              <li key={agent.key} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{STATUS_ICON[status]}</span>
                <span>{agent.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
