import { FileText } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { DescriptionOutput } from "@/types";

interface DescriptionCardProps {
  data: DescriptionOutput;
  error?: string | null;
  animDelay?: number;
}

export function DescriptionCard({ data, error, animDelay }: DescriptionCardProps) {
  return (
    <ResultCard
      title="SEO Description"
      icon={<FileText size={14} />}
      accent="#818CF8"
      full
      copyText={data.description}
      error={error}
      animDelay={animDelay}
    >
      <p className="whitespace-pre-wrap leading-relaxed">{data.description}</p>
    </ResultCard>
  );
}
