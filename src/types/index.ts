// v1.8 — Private-First MVP Types
// Old fields kept, new v1.8 fields added, removed fields marked

export type Visibility = "Private" | "Public" | "Hidden";
export type GalaxyStatus = "Private" | "Public" | "Sleeping" | "Hidden";
export type GalaxyLabel = "Stub" | "Proto" | "Active";

export interface BorderLink {
  otherGalaxyId: string;
  similarity: number;
}

export interface Particle {
  id: string;
  title: string;
  content: string;
  text: string; // v1.8: content alias, used for search + display. Set text = content on create
  keywords: string[]; // NEW v1.8: from extractKeywords()
  language: string; // NEW v1.8: e.g. "en" / "ur" / "ps"
  authorId: string; // NEW v1.8
  parentIds: string[]; // empty = original idea — kept from old
  parentAuthors: string[]; // NEW v1.8: credit only, not authors
  galaxyId: string; // NEW v1.8
  borderLinks: BorderLink[]; // NEW v1.8: replaces dual-galaxy ownership
  mass: number; // v1.8: starts at 1, +1 per KEEP. Old comment 1-10 removed
  energy: number; // NEW v1.8: high if interacted last 30 days
  position: { x: number; y: number }; // NEW v1.8: for 2D canvas
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAt: number;
  createdAt: number; // NEW v1.8: same as bornAt, for sorting
  visibility: Visibility; // NEW v1.8: Private by default
  version: number; // NEW v1.8: starts at 1
  history: string[]; // NEW v1.8: old versions / improvements
  noveltyScore?: number; // kept from old
  // REMOVED v1.8: charge: number — charge controls removed in Manual-6
}

export interface Galaxy {
  id: string;
  name: string;
  topKeywords: string[];
  particleCount: number;
  mass: number;
  position: { x: number; y: number };
  brightness: number;
  status: GalaxyStatus; // Private / Public / Sleeping / Hidden — NOT Proto/Stub
  label: GalaxyLabel; // Stub if 1, Proto if <3, Active if >=3
  founderId: string;
  // FIX: Old type was `isService: false` (literal type).
  // That meant `galaxy.isService = true` was a TS error, and any JSON-loaded galaxy
  // with isService: true failed type-check. Now boolean, always false in MVP.
  isService: boolean;
}

export interface Mission {
  id: string;
  particleId: string;
  title: string;
  steps: string[];
  checklist: boolean[];
  deadline: string | null;
  createdAt: number;
}

export interface UserAction {
  userId: string;
  particleId: string;
  action: "NEXT" | "KEEP" | "DO_IT" | "FORK" | "PUBLISH" | "IMPROVE";
  timestamp: number;
}

// Kept from old — for AI child generation
export interface SynthesisResult {
  title: string;
  content: string;
  noveltyScore: number;
  // FIX: Old type had only 3 fields, but synthesize.ts returns source / text / description too.
  // That made every AI return a TS error. Now optional, so both local + AI shapes fit.
  source?: string;
  text?: string;
  description?: string;
}

// Updated SimulationState — old fields kept + v1.8 fields
export interface SimulationState {
  particles: Particle[];
  galaxies: Galaxy[];
  missions: Mission[];
  actions: UserAction[];
  rejectedDirections: string[];
  nextCount: number;
  isRunning: boolean;
  selectedId: string | null;
  width: number;
  height: number;
  lastCollisionAt: number; // kept for compat, not used in MVP — no auto collision
}
