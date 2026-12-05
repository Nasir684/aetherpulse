import { Galaxy, Mission, Particle, UserAction } from "@/types";

// v1.8: New key — old data under "aetherpulse-simulation-v1" will NOT load.
// This is intentional: old data has charge / no visibility / no galaxies.
const STORAGE_KEY = "aetherpulse-mvp-v1";

export interface StoredState {
  particles: Particle[];
  galaxies: Galaxy[];
  missions: Mission[];
  actions: UserAction[];
  rejectedDirections: string[];
  savedAt: number;
}

export function saveState(state: Omit<StoredState, "savedAt">): void {
  try {
    // FIX: Old code crashed on SSR / private mode where localStorage is undefined.
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, savedAt: Date.now() })
    );
  } catch (error) {
    // QuotaExceededError: storage full — old code silently lost ALL data on next load.
    // Best we can do: warn, keep in-memory state alive. Don't clear.
    console.warn("Failed to save AetherPulse state", error);
  }
}

export function loadState(): StoredState | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as StoredState;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.particles)) {
      return null;
    }
    // FIX: Old code trusted saved particles blindly.
    // A corrupt save (x: null, radius: undefined) crashed canvas draw on load.
    // Now filters to valid particles only.
    const particles = parsed.particles.filter(
      (p: any) =>
        p && typeof p.id === "string" && Number.isFinite(p.x) && Number.isFinite(p.y)
    ) as Particle[];

    return {
      particles,
      galaxies: Array.isArray(parsed.galaxies) ? parsed.galaxies : [],
      missions: Array.isArray(parsed.missions) ? parsed.missions : [],
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      rejectedDirections: Array.isArray(parsed.rejectedDirections) ? parsed.rejectedDirections : [],
      savedAt: parsed.savedAt ?? Date.now(),
    };
  } catch (error) {
    console.warn("Failed to load AetherPulse state", error);
    return null;
  }
}

export function clearState(): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Failed to clear AetherPulse state", error);
  }
}
