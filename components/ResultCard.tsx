"use client";

import { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ResultCardProps {
  title: string;
  icon?: React.ReactNode;
  /** Hex accent color (e.g. "#8B5CF6"). Controls icon bg, hover border, glow. */
  accent?: string;
  copyText?: string;
  error?: string | null;
  full?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
  /** Staggered entrance delay in ms */
  animDelay?: number;
}

export function ResultCard({
  title,
  icon,
  accent = "#8B5CF6",
  copyText,
  error,
  full,
  actions,
  children,
  animDelay = 0,
}: ResultCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  // Mouse-tracking radial glow (same technique as landing page feature cards)
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    };
    card.addEventListener("mousemove", onMove);
    return () => card.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        animationDelay: `${animDelay}ms`,
        borderColor: error
          ? "rgba(239,68,68,0.3)"
          : hovered
          ? `${accent}40`
          : "rgba(255,255,255,0.08)",
      }}
      className={cn(
        "group relative rounded-2xl border bg-[rgba(255,255,255,0.025)] p-5 overflow-hidden",
        "card-slide-in transition-[border-color] duration-300",
        full && "col-span-full"
      )}
    >
      {/* Mouse-tracking radial glow overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(500px circle at var(--mx, 50%) var(--my, 50%), ${accent}10, transparent 40%)`,
        }}
      />

      {/* Top accent shimmer line on hover */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-[15%] right-[15%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}70, transparent)`,
        }}
      />

      {/* Content */}
      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <div
                className="flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0"
                style={{ background: `${accent}1a` }}
              >
                <span style={{ color: accent, display: "flex" }}>{icon}</span>
              </div>
            )}
            <h3 className="text-sm font-semibold text-white/90 tracking-tight">
              {title}
            </h3>
          </div>
          {copyText && !error && <CopyButton text={copyText} accent={accent} />}
        </div>

        {/* Body */}
        {error ? (
          <div className="flex items-start gap-2 rounded-xl bg-red-500/5 border border-red-500/20 p-3">
            <span className="text-red-400 text-xs mt-0.5 flex-shrink-0">⚠</span>
            <p className="text-xs text-red-400 leading-relaxed">
              {title} failed: {error}
            </p>
          </div>
        ) : (
          <div className="text-sm text-[#a1a1aa] leading-relaxed">{children}</div>
        )}

        {/* Footer actions */}
        {actions && !error && (
          <div className="mt-4 pt-4 border-t border-white/[0.06]">{actions}</div>
        )}
      </div>
    </div>
  );
}
