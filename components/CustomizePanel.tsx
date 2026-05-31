"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useStreamsnap } from "@/store/useStreamsnap";
import { cn } from "@/lib/utils";
import type { UserPreferences } from "@/types";

const TONE_OPTIONS: { value: UserPreferences["tone"]; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "hype", label: "Hype" },
  { value: "educational", label: "Educational" },
];

const AUDIENCE_OPTIONS: { value: UserPreferences["audience"]; label: string }[] = [
  { value: "developers", label: "Developers" },
  { value: "gamers", label: "Gamers" },
  { value: "creators", label: "Creators" },
  { value: "business", label: "Business" },
  { value: "general", label: "General" },
];

type FeatureKey = keyof UserPreferences["enabledFeatures"];

const FEATURE_OPTIONS: { key: FeatureKey; label: string }[] = [
  { key: "summary", label: "Summary" },
  { key: "titles", label: "Titles" },
  { key: "chapters", label: "Chapters" },
  { key: "description", label: "Description" },
  { key: "pinnedComment", label: "Pinned Comment" },
  { key: "thumbnail", label: "Thumbnail" },
  { key: "clips", label: "Clips" },
  { key: "social", label: "Social" },
];

export function CustomizePanel() {
  const [open, setOpen] = useState(false);

  const preferences = useStreamsnap((s) => s.preferences);
  const setPreferences = useStreamsnap((s) => s.setPreferences);
  const resetPreferences = useStreamsnap((s) => s.resetPreferences);

  return (
    <div data-element-id="customize-panel" className="w-full text-left mt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-xs text-[#71717a] hover:text-white/70 transition-colors duration-200"
      >
        <SlidersHorizontal size={11} />
        Customize Output
        <ChevronDown
          size={11}
          className={cn("transition-transform duration-250", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          className="mt-3 rounded-xl border p-5 space-y-4"
          style={{
            background: "rgba(255,255,255,0.025)",
            borderColor: "rgba(255,255,255,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Tone */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#71717a]">
              Tone
            </p>
            <div className="flex flex-wrap gap-2">
              {TONE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreferences({ tone: value })}
                  style={
                    preferences.tone === value
                      ? {
                          borderColor: "rgba(139,92,246,0.55)",
                          background: "rgba(139,92,246,0.15)",
                          color: "#c4b5fd",
                        }
                      : {
                          borderColor: "rgba(255,255,255,0.1)",
                          background: "transparent",
                          color: "#a1a1aa",
                        }
                  }
                  className="rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150 hover:border-violet-500/40 hover:text-white/80"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Audience */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#71717a]">
              Audience
            </p>
            <div className="flex flex-wrap gap-2">
              {AUDIENCE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreferences({ audience: value })}
                  style={
                    preferences.audience === value
                      ? {
                          borderColor: "rgba(139,92,246,0.55)",
                          background: "rgba(139,92,246,0.15)",
                          color: "#c4b5fd",
                        }
                      : {
                          borderColor: "rgba(255,255,255,0.1)",
                          background: "transparent",
                          color: "#a1a1aa",
                        }
                  }
                  className="rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150 hover:border-violet-500/40 hover:text-white/80"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Outputs */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#71717a]">
              Outputs
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {FEATURE_OPTIONS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#a1a1aa] hover:text-white/80 transition-colors select-none"
                >
                  <input
                    type="checkbox"
                    checked={preferences.enabledFeatures[key]}
                    onChange={(e) =>
                      setPreferences({
                        enabledFeatures: {
                          ...preferences.enabledFeatures,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    style={{ accentColor: "#8B5CF6" }}
                    className="w-3.5 h-3.5 cursor-pointer flex-shrink-0"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Reset */}
          <button
            data-element-id="reset-defaults"
            type="button"
            onClick={resetPreferences}
            className="text-[11px] text-[#71717a] underline underline-offset-2 hover:text-white/70 transition-colors"
          >
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}
