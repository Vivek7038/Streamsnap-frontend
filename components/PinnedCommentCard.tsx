import { Pin } from "lucide-react";
import { ResultCard } from "@/components/ResultCard";
import type { PinnedCommentOutput } from "@/types";

interface PinnedCommentCardProps {
  data: PinnedCommentOutput;
  error?: string | null;
  animDelay?: number;
}

export function PinnedCommentCard({ data, error, animDelay }: PinnedCommentCardProps) {
  return (
    <ResultCard
      title="Pinned Comment"
      icon={<Pin size={14} />}
      accent="#C4B5FD"
      copyText={data.comment}
      error={error}
      animDelay={animDelay}
    >
      {/* Chat-bubble style */}
      <div
        className="rounded-xl p-3 text-[13px] leading-relaxed"
        style={{
          background: "rgba(196,181,253,0.06)",
          border: "1px solid rgba(196,181,253,0.12)",
        }}
      >
        <p className="whitespace-pre-wrap text-[#e4e4e7]">{data.comment}</p>
      </div>
    </ResultCard>
  );
}
