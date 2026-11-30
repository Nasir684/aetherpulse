import { Particle } from "@/types";
import { ForceConfig, Vec2 } from "./types";

const DEFAULT_CONFIG: ForceConfig = {
  gravityStrength: 0.08,
  electrostaticStrength: 120,
  damping: 0.992,
  collisionRestitution: 0.75,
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

      // Gravitational attraction (always attractive)
      const gravForce =
        (config.gravityStrength * a.mass * b.mass) / (distSq + 100);

      // Electrostatic (attract if opposite charge, repel if same)
      const chargeProduct = a.charge * b.charge;
      const electroForce =
        (config.electrostaticStrength * chargeProduct) / (distSq + 50);

      // Net force along the line connecting them
      // Positive electroForce = repulsion
      const netForce = gravForce - electroForce;

      const fx = (dx / dist) * netForce;
      const fy = (dy / dist) * netForce;

      forces[i].x += fx;
      forces[i].y += fy;
      forces[j].x -= fx;
      forces[j].y -= fy;
    }
  }

  return forces;
}

export function applyForces(
  particles: Particle[],
  forces: Vec2[],
  dt: number,
  config: ForceConfig = DEFAULT_CONFIG
): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const f = forces[i];

    // a = F / m
    p.vx += (f.x / p.mass) * dt;
    p.vy += (f.y / p.mass) * dt;

    // damping
    p.vx *= config.damping;
    p.vy *= config.damping;

    // integrate
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

export function handleBoundaries(
  particles: Particle[],
  width: number,
  height: number,
  restitution = 0.8
): void {
  for (const p of particles) {
    if (p.x - p.radius < 0) {
      p.x = p.radius;
      p.vx = Math.abs(p.vx) * restitution;
    } else if (p.x + p.radius > width) {
      p.x = width - p.radius;
      p.vx = -Math.abs(p.vx) * restitution;
    }

    if (p.y - p.radius < 0) {
      p.y = p.radius;
      p.vy = Math.abs(p.vy) * restitution;
    } else if (p.y + p.radius > height) {
      p.y = height - p.radius;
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
        // Separate them
        const overlap = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;

        // Simple velocity exchange along normal
        const dvx = a.vx - b.vx;
        const dvy = a.vy - b.vy;
        const dvn = dvx * nx + dvy * ny;

        if (dvn > 0) continue; // already separating

        const impulse = ((1 + restitution) * dvn) / (a.mass + b.mass);

        a.vx -= impulse * b.mass * nx;
        a.vy -= impulse * b.mass * ny;
        b.vx += impulse * a.mass * nx;
        b.vy += impulse * a.mass * ny;

        const energy = Math.abs(dvn) * (a.mass + b.mass);
        collisions.push({ a, b, energy });
      }
    }
  }

  return collisions;
  }
