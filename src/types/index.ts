export type Role = "user" | "assistant";

export type Galaxy = {
  id: string;
  name: string;
  icon: string;
  color: string;
  summary: string; // 2-line context: what you're working on here
  createdAt: number;
  lastActive?: number;
  archived?: boolean;
};

export type Message = {
  id: string;
  galaxyId: string;
  role: Role;
  text: string;
  createdAt: number;
  pinned?: boolean;
  // Black Hole structured output, only for assistant in Black Hole mode
  blackHole?: BlackHoleResult | null;
  source?: "ai" | "local" | "error";
};

export type BlackHoleResult = {
  answer: string;
  claims: { claim: string; evidence: "Strong" | "Weak" | "None"; sourceNote: string }[];
  confidence: number; // 0-100
  counterView: string;
  unknown: string;
  nextStep: string;
  usedMemory?: string[];
};

export type MemoryCategory = "goal" | "project" | "preference" | "decision" | "personal" | "instruction";

export type MemoryItem = {
  id: string;
  category: MemoryCategory;
  text: string;
  sourceGalaxyId?: string;
  createdAt: number;
  active: boolean;
};

export type Mission = {
  id: string;
  title: string;
  galaxyId: string;
  status: "open" | "done";
  dueAt?: number;
  sourceMessageId?: string;
  createdAt: number;
};

export type AetherState = {
  galaxies: Galaxy[];
  messages: Message[];
  memories: MemoryItem[];
  missions: Mission[];
};
// --- Backwards-compat for old v1.8 files still importing this ---
// In v2, BlackHoleResult IS the synthesis result.
export type SynthesisResult = BlackHoleResult;
export type SynthesizeResult = BlackHoleResult;
