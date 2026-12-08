// src/lib/physics/types.ts — CANONICAL types. Store + Canvas + IdeaCard import from here. Do NOT redefine Particle elsewhere.

export type ParticleVisibility = "Private" | "Public" | "Hidden";

export type Particle = {
  id: string;
  text: string;
  title: string;
  content: string;
  description: string;
  visibility: ParticleVisibility;
  galaxyId: string;
  mass: number;
  version: number;
  keywords: string[];
  parentIds: string[];
  parentAuthors: string[];
  authorId: string;
  energy: number;
  noveltyScore: number;
  history: string[];
  // Birth / physics fields
  bornAt: number;
  createdAt: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  size: number;
  color: string;
};

export type Galaxy = {
  id: string;
  name: string;
  label: string;
  category: string;
  emoji: string;
  description: string;
  stars: string[];
  topKeywords: string[];
  brightness: number;
  status: string;
};

export type Mission = {
  id: string;
  title: string;
  done: boolean;
};
