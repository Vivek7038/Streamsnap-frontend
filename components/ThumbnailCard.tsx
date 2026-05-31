import { ImageIcon } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { ThumbnailOutput } from "@/types";

interface ThumbnailCardProps {
  data: ThumbnailOutput;
  error?: string | null;
}

export function ThumbnailCard({ data, error }: ThumbnailCardProps) {
  const copyText = [
    `Timestamp: ${data.timestamp}`,
    `Reason: ${data.reason}`,
    `Text options:`,
    ...data.text_options.map((opt, i) => `  ${i + 1}. ${opt}`),
  ].join("\n");

  return (
    <ResultCard
      title="Thumbnail Moment"
      icon={<ImageIcon className="h-4 w-4" />}
      copyText={copyText}
      error={error}
    >
      <div className="space-y-2">
        <p>
          <span className="font-mono text-xs text-foreground">{data.timestamp}</span>
          <span className="mx-2 text-border">·</span>
          {data.reason}
        </p>
        <p className="text-xs text-foreground font-medium mt-2">Text options:</p>
        <ol className="space-y-1 list-decimal list-inside">
          {data.text_options.map((opt, i) => (
            <li key={i}>{opt}</li>
          ))}
        </ol>
      </div>
    </ResultCard>
  );
}
