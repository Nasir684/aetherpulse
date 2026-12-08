import type { Particle } from "./types";

export function applyForces(particles: Particle[], dt: number): Particle[] {
  return particles.map((p) => ({
    ...p,
    x: p.x + p.vx * dt * 60,
    y: p.y + p.vy * dt * 60,
    vx: p.vx * 0.99,
    vy: p.vy * 0.99,
  }));
}

export function keepInsideBounds(p: Particle, width: number, height: number): Particle {
  let { x, y, vx, vy } = p;
  const r = p.radius || 18;
  if (x < r) { x = r; vx = Math.abs(vx); }
  if (x > width - r) { x = width - r; vx = -Math.abs(vx); }
  if (y < r) { y = r; vy = Math.abs(vy); }
  if (y > height - r) { y = height - r; vy = -Math.abs(vy); }
  return { ...p, x, y, vx, vy };
}
