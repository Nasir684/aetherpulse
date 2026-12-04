import { Particle } from "@/types";
import { ForceConfig, Vec2 } from "./types";

const DEFAULT_CONFIG: ForceConfig = {
  gravityStrength: 1.8,
  electrostaticStrength: 220,
  damping: 0.985,
  collisionRestitution: 0.9,
  minDistance: 8,
};

export function computeForces(
  particles: Particle[],
  config: ForceConfig = DEFAULT_CONFIG
): Vec2[] {
  const forces: Vec2[] = particles.map(() => ({ x: 0, y: 0 }));

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq) || config.minDistance;

      if (dist < config.minDistance) continue;

      const gravForce =
        (config.gravityStrength * a.mass * b.mass) / (distSq + 100);

      const chargeProduct = ((a as any).charge ?? 1) * ((b as any).charge ?? 1);
      const electroForce =
        (config.electrostaticStrength * chargeProduct) / (distSq + 50);

      const netForce = gravForce - electroForce;

      // FIX: If netForce is NaN / Infinity (mass NaN, dist 0), it poisoned all velocities.
      if (!Number.isFinite(netForce)) continue;

      const fx = (dx / dist) * netForce;
      const fy = (dy / dist) * netForce;

      forces[i].x += fx;
      forces[i].y += fy;
      forces[j].x -= fx;
      forces[j].y -= fy;
    }
  }

  for (let i = 0; i < particles.length; i++) {
    forces[i].x += (Math.random() - 0.5) * 0.6;
    forces[i].y += (Math.random() - 0.5) * 0.6;
  }

  return forces;
}

export function applyForces(
  particles: Particle[],
  forces: Vec2[],
  dt: number,
  config: ForceConfig = DEFAULT_CONFIG
): void {
  // FIX: Old code divided by p.mass with no guard. mass 0 = Infinity velocity = particles fly off screen.
  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 2) : 1;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const f = forces[i];
    if (!f) continue;
    const mass = p.mass && p.mass > 0 ? p.mass : 1;

    p.vx += (f.x / mass) * safeDt;
    p.vy += (f.y / mass) * safeDt;

    // FIX: If velocity became NaN, it stayed NaN forever and particle disappeared.
    if (!Number.isFinite(p.vx)) p.vx = 0;
    if (!Number.isFinite(p.vy)) p.vy = 0;

    p.vx *= config.damping;
    p.vy *= config.damping;

    const speedSq = p.vx * p.vx + p.vy * p.vy;
    if (speedSq < 0.04) {
      const angle = Math.random() * Math.PI * 2;
      p.vx += Math.cos(angle) * 0.4;
      p.vy += Math.sin(angle) * 0.4;
    }

    const maxSpeed = 6;
    if (speedSq > maxSpeed * maxSpeed) {
      const s = maxSpeed / Math.sqrt(speedSq);
      p.vx *= s;
      p.vy *= s;
    }

    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;

    if (!Number.isFinite(p.x)) p.x = 100;
    if (!Number.isFinite(p.y)) p.y = 100;
  }
}

export function handleBoundaries(
  particles: Particle[],
  width: number,
  height: number,
  restitution = 0.8
): void {
  if (!width || !height) return;
  for (const p of particles) {
    // FIX: If radius is 0 / undefined, clamp logic pushed particle to 0,0 corner.
    const r = p.radius && p.radius > 0 ? p.radius : 10;
    if (p.x - r < 0) {
      p.x = r;
      p.vx = Math.abs(p.vx) * restitution;
    } else if (p.x + r > width) {
      p.x = width - r;
      p.vx = -Math.abs(p.vx) * restitution;
    }

    if (p.y - r < 0) {
      p.y = r;
      p.vy = Math.abs(p.vy) * restitution;
    } else if (p.y + r > height) {
      p.y = height - r;
      p.vy = -Math.abs(p.vy) * restitution;
    }
  }
}

export function detectCollisions(
  particles: Particle[],
  restitution = 0.7
): { a: Particle; b: Particle; energy: number }[] {
  const collisions: { a: Particle; b: Particle; energy: number }[] = [];

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = a.radius + b.radius;

      if (dist < minDist && dist > 0) {
        const overlap = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;

        const dvx = a.vx - b.vx;
        const dvy = a.vy - b.vy;
        const dvn = dvx * nx + dvy * ny;

        if (dvn > 0) continue;

        // FIX: Old impulse divided by (a.mass + b.mass) with no guard.
        // mass 0 + 0 = division by zero = NaN velocities.
        const totalMass = (a.mass || 1) + (b.mass || 1);
        const impulse = ((1 + restitution) * dvn) / totalMass;

        a.vx -= impulse * (b.mass || 1) * nx;
        a.vy -= impulse * (b.mass || 1) * ny;
        b.vx += impulse * (a.mass || 1) * nx;
        b.vy += impulse * (a.mass || 1) * ny;

        const energy = Math.abs(dvn) * totalMass;
        if (Number.isFinite(energy)) collisions.push({ a, b, energy });
      }
    }
  }

  return collisions;
                }
