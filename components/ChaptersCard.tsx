import { Clock } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { ChapterOutput } from "@/types";

interface ChaptersCardProps {
  data: ChapterOutput;
  error?: string | null;
}

export function ChaptersCard({ data, error }: ChaptersCardProps) {
  const lines = data.chapters.map((c) => `${c.timestamp} ${c.label}`);
  const copyText = lines.join("\n");

  return (
    <ResultCard
      title="Chapters"
      icon={<Clock className="h-4 w-4" />}
      copyText={copyText}
      error={error}
    >
      <ol className="space-y-1">
        {lines.map((line, i) => (
          <li key={i} className="font-mono text-xs">
            {line}
          </li>
        ))}
      </ol>
    </ResultCard>
  );
}
