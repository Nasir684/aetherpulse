import { Galaxy, Mission, Particle, UserAction } from "@/types";

// v1.8: New key — old data under "aetherpulse-simulation-v1" will NOT load.
// This is intentional: old data has charge / no visibility / no galaxies.
// If you want to keep old ideas, tell me and I will give you a migration.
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
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, savedAt: Date.now() })
    );
  } catch (error) {
    console.warn("Failed to save AetherPulse state", error);
  }
}

export function loadState(): StoredState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as StoredState;
    // Defensive: old / partial saves
    return {
      particles: parsed.particles ?? [],
      galaxies: parsed.galaxies ?? [],
      missions: parsed.missions ?? [],
      actions: parsed.actions ?? [],
      rejectedDirections: parsed.rejectedDirections ?? [],
      savedAt: parsed.savedAt ?? Date.now(),
    };
  } catch (error) {
    console.warn("Failed to load AetherPulse state", error);
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Failed to clear AetherPulse state", error);
  }
}
