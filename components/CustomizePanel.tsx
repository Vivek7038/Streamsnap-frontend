"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Customize Output
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="mt-3 rounded-lg border border-border bg-[#141414] p-4 space-y-5">
          {/* Tone */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Tone
            </p>
            <div className="flex flex-wrap gap-2">
              {TONE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreferences({ tone: value })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    preferences.tone === value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-transparent text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Audience */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Audience
            </p>
            <div className="flex flex-wrap gap-2">
              {AUDIENCE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreferences({ audience: value })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    preferences.audience === value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-transparent text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Outputs */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Outputs
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {FEATURE_OPTIONS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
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
                    className="accent-foreground"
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
            className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
          >
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}
