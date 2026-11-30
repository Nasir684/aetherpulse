export interface Particle {
  id: string;
  title: string;
  content: string;
  mass: number;        // 1 – 10
  charge: number;      // -1 to +1
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAt: number;
  parentIds: string[]; // empty = original idea
  noveltyScore?: number;
}

export interface SynthesisResult {
  title: string;
  content: string;
  noveltyScore: number;
}

export interface SimulationState {
  particles: Particle[];
  isRunning: boolean;
  selectedId: string | null;
  width: number;
  height: number;
  lastCollisionAt: number;
}
