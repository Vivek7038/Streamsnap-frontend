import type { UserPreferences } from "@/types";

const STORAGE_KEY = "streamsnap_preferences";

export const DEFAULT_PREFERENCES: UserPreferences = {
  tone: "casual",
  audience: "general",
  enabledFeatures: {
    chapters: true,
    titles: true,
    description: true,
    summary: true,
    thumbnail: true,
    pinnedComment: true,
    clips: true,
    social: true,
  },
};

export function loadPreferences(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    // Shallow merge so added/removed keys are tolerated
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      enabledFeatures: {
        ...DEFAULT_PREFERENCES.enabledFeatures,
        ...parsed.enabledFeatures,
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

export function clearPreferences(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
