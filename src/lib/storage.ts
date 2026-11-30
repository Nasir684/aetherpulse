import { Particle } from "@/types";

const STORAGE_KEY = "aetherpulse-simulation-v1";

export interface StoredState {
  particles: Particle[];
  savedAt: number;
}

export function saveState(particles: Particle[]): void {
  try {
    const data: StoredState = {
      particles,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Failed to save state:", e);
  }
}

export function loadState(): Particle[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: StoredState = JSON.parse(raw);
    return data.particles || null;
  } catch (e) {
    console.warn("Failed to load state:", e);
    return null;
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}
