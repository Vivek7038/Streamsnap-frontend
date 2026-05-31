"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
  /** Hex accent color shown in hover state */
  accent?: string;
  onCopied?: () => void;
}

export function CopyButton({
  text,
  label = "Copy",
  className,
  accent = "#8B5CF6",
  onCopied,
}: CopyButtonProps) {
  const accentBorder = accent.length === 7 ? `${accent}33` : accent;
  const accentBg = accent.length === 7 ? `${accent}14` : accent;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.();
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard access denied — silently fail
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      style={
        copied
          ? {
              background: "rgba(74, 222, 128, 0.12)",
              borderColor: "rgba(74, 222, 128, 0.35)",
              color: "#4ADE80",
            }
          : {
              background: accentBg,
              borderColor: accentBorder,
              color: "#71717a",
            }
      }
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border",
        "px-2.5 py-1.5 text-[11px] font-medium flex-shrink-0",
        "transition-all duration-300",
        !copied && "hover:bg-white/[0.07] hover:text-white/80 hover:border-white/20",
        className
      )}
      aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
    >
      <span
        className={cn("transition-all duration-200", copied && "scale-110")}
        style={{ display: "flex" }}
      >
        {copied ? (
          <Check size={11} strokeWidth={2.5} />
        ) : (
          <Copy size={11} />
        )}
      </span>
      <span>{copied ? "Copied!" : label}</span>
    </button>
  );
}
