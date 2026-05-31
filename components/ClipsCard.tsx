import { Scissors } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { ClipOutput } from "@/types";

interface ClipsCardProps {
  data: ClipOutput;
  error?: string | null;
  animDelay?: number;
}

export function ClipsCard({ data, error, animDelay }: ClipsCardProps) {
  const copyText = data.clips
    .map((c) => `${c.start}–${c.end} · ${c.title} · ${c.reason}`)
    .join("\n");

  return (
    <ResultCard
      title="Clip Suggestions"
      icon={<Scissors size={14} />}
      accent="#F87171"
      full
      copyText={copyText}
      error={error}
      animDelay={animDelay}
    >
      <ul className="space-y-2">
        {data.clips.map((c, i) => (
          <li
            key={i}
            className="rounded-xl p-3 space-y-1"
            style={{
              background: "rgba(248,113,113,0.05)",
              border: "1px solid rgba(248,113,113,0.12)",
            }}
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="font-mono text-xs font-semibold"
                style={{ color: "#F87171" }}
              >
                {c.start}–{c.end}
              </span>
              <span className="text-xs font-semibold text-white/90">{c.title}</span>
            </div>
            <p className="text-xs text-[#71717a] leading-relaxed">{c.reason}</p>
          </li>
        ))}
      </ul>
    </ResultCard>
  );
}
