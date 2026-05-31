import { BookOpen } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { SummaryOutput } from "@/types";

interface SummaryCardProps {
  data: SummaryOutput;
  error?: string | null;
  animDelay?: number;
}

export function SummaryCard({ data, error, animDelay }: SummaryCardProps) {
  return (
    <ResultCard
      title="Stream Summary"
      icon={<BookOpen size={14} />}
      accent="#6EE7B7"
      full
      copyText={data.summary}
      error={error}
      animDelay={animDelay}
    >
      <p className="whitespace-pre-wrap leading-relaxed">{data.summary}</p>
    </ResultCard>
  );
}
