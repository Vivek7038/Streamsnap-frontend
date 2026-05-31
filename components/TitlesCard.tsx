import { Type } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { TitleOutput } from "@/types";

interface TitlesCardProps {
  data: TitleOutput;
  error?: string | null;
  animDelay?: number;
}

export function TitlesCard({ data, error, animDelay }: TitlesCardProps) {
  const copyText = data.titles.join("\n");

  return (
    <ResultCard
      title="Title Suggestions"
      icon={<Type size={14} />}
      accent="#FCD34D"
      copyText={copyText}
      error={error}
      animDelay={animDelay}
    >
      <ol className="space-y-2">
        {data.titles.map((t, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              className="flex-shrink-0 w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold mt-0.5"
              style={{ background: "rgba(252,211,77,0.12)", color: "#FCD34D" }}
            >
              {i + 1}
            </span>
            <span className="text-[#e4e4e7] leading-snug">{t}</span>
          </li>
        ))}
      </ol>
    </ResultCard>
  );
}
