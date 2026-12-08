// v1.8 — Private-First MVP Types
// CANONICAL: content is the only text field for new code.
// Optional fields are compat only, so old code passes tsc.

export type Visibility = "Private" | "Public" | "Hidden";
export type ParticleVisibility = Visibility;
export type GalaxyStatus = "Private" | "Public" | "Sleeping" | "Hidden";
export type GalaxyLabel = "Stub" | "Proto" | "Active";

export interface BorderLink {
  otherGalaxyId: string;
  similarity: number;
}

export interface Particle {
  id: string;
  content: string;
  title?: string;
  text?: string;
  description?: string;
  size?: number;
  keywords: string[];
  language?: string;
  authorId: string;
  parentIds: string[];
  parentAuthors: string[];
  galaxyId: string;
  borderLinks?: BorderLink[];
  mass: number;
  energy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAt: number;
  createdAt: number;
  visibility: Visibility;
  version: number;
  history: string[];
  noveltyScore?: number;
}

export interface Galaxy {
  id: string;
  name: string;
  label?: string;
  topKeywords?: string[];
  particleCount?: number;
  mass?: number;
  position?: { x: number; y: number };
  brightness: number;
  status: GalaxyStatus;
  founderId?: string;
  isService?: boolean;
}

export interface Mission {
  id: string;
  particleId?: string;
  title: string;
  steps?: string[];
  checklist?: boolean[];
  done?: boolean;
  deadline?: number | null;
  createdAt?: number;
}

export interface UserAction {
  userId: string;
  particleId: string;
  action: "NEXT" | "KEEP" | "DO_IT" | "FORK" | "PUBLISH" | "IMPROVE";
  timestamp: number;
}

export interface SynthesisResult {
  title?: string;
  content: string;
  noveltyScore: number;
  source?: string;
  text?: string;
  description?: string;
}

export interface ForceConfig {
  gravityStrength: number;
  damping: number;
  minDistance: number;
  maxForce: number;
  maxVelocity: number;
  maxActiveParticles: number;
}

export const DEFAULT_FORCE_CONFIG: ForceConfig = {
  gravityStrength: 120,
  damping: 0.92,
  minDistance: 10,
  maxForce: 100,
  maxVelocity: 120,
  maxActiveParticles: 80,
};

export interface Vec2 {
  x: number;
  y: number;
}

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
  lastCollisionAt: number;
  lastMessage: string | null;
}
