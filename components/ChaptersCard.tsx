import { ListOrdered } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { ChapterOutput } from "@/types";

interface ChaptersCardProps {
  data: ChapterOutput;
  error?: string | null;
  animDelay?: number;
}

export function ChaptersCard({ data, error, animDelay }: ChaptersCardProps) {
  const lines = data.chapters.map((c) => `${c.timestamp} ${c.label}`);
  const copyText = lines.join("\n");

  return (
    <ResultCard
      title="Chapters"
      icon={<ListOrdered size={14} />}
      accent="#8B5CF6"
      copyText={copyText}
      error={error}
      animDelay={animDelay}
    >
      <ol className="space-y-0">
        {data.chapters.map((c, i) => (
          <li
            key={i}
            className="flex items-center gap-3 py-1.5 border-b border-white/[0.04] last:border-0"
          >
            <span
              className="font-mono text-xs font-semibold flex-shrink-0 w-[52px]"
              style={{ color: "#8B5CF6" }}
            >
              {c.timestamp}
            </span>
            <span className="text-xs text-[#e4e4e7] leading-snug">{c.label}</span>
          </li>
        ))}
      </ol>
    </ResultCard>
  );
}
