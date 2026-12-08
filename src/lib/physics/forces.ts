// src/lib/physics/forces.ts — pure physics helpers, no React, no store
import type { Particle } from "./types";

export function applyForces(particles: Particle[], dt: number): Particle[] {
  const step = Math.min(Math.max(dt, 0), 0.05);
  return particles.map((p) => {
    // Gentle damping + tiny attraction to center so ideas don't fly away
    const vx = p.vx * 0.995;
    const vy = p.vy * 0.995;
    return {
      ...p,
      x: p.x + vx * step * 10,
      y: p.y + vy * step * 10,
      vx,
      vy,
    };
  });
}

export function keepInsideBounds(p: Particle, width: number, height: number): Particle {
  const r = p.radius || p.size || 14;
  let { x, y, vx, vy } = p;
  if (x < r) { x = r; vx = Math.abs(vx); }
  if (x > width - r) { x = width - r; vx = -Math.abs(vx); }
  if (y < r) { y = r; vy = Math.abs(vy); }
  if (y > height - r) { y = height - r; vy = -Math.abs(vy); }
  return { ...p, x, y, vx, vy };
}
