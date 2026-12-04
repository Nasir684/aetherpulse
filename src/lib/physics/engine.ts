import { Particle } from "@/types";
import {
  computeForces,
  applyForces,
  handleBoundaries,
  detectCollisions,
} from "./forces";

// NOTE v1.8: This engine is LEGACY / NOT USED by ParticleCanvas anymore.
// ParticleCanvas does NO tick(), NO physics loop — it just redraws on data change.
// Keep this file only if another screen still imports it. Do not re-wire it to the canvas.

export class PhysicsEngine {
  private lastTime = 0;
  private accumulator = 0;
  private readonly fixedDt = 1000 / 60; // 60 Hz physics

  step(
    particles: Particle[],
    width: number,
    height: number,
    currentTime: number
  ): { collisions: { a: Particle; b: Particle; energy: number }[] } {
    if (!particles.length || !width || !height) return { collisions: [] };

    if (this.lastTime === 0) {
      this.lastTime = currentTime;
      return { collisions: [] };
    }

    let frameTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // FIX: Old code only capped large frameTime. Negative frameTime (clock jump)
    // made accumulator go negative and froze physics forever.
    if (frameTime < 0) frameTime = 0;
    if (frameTime > 100) frameTime = 100;

    this.accumulator += frameTime;

    // FIX: Old code concat-ed collisions from every sub-step with no dedupe.
    // Same pair colliding in 3 sub-steps = 3 duplicate syntheses.
    const seen = new Set<string>();
    const allCollisions: { a: Particle; b: Particle; energy: number }[] = [];

    // FIX: Spiral-of-death guard. If tab was backgrounded, accumulator could
    // run 100s of steps in one frame and freeze the UI. Cap at 3 steps.
    let steps = 0;
    while (this.accumulator >= this.fixedDt && steps < 3) {
      const forces = computeForces(particles);
      applyForces(particles, forces, this.fixedDt / 16); // normalize
      handleBoundaries(particles, width, height);
      const collisions = detectCollisions(particles);
      for (const c of collisions) {
        const key = [c.a.id, c.b.id].sort().join("|");
        if (!seen.has(key)) {
          seen.add(key);
          allCollisions.push(c);
        }
      }
      this.accumulator -= this.fixedDt;
      steps++;
    }
    // Drop leftover time instead of letting it pile up
    if (steps >= 3) this.accumulator = 0;

    return { collisions: allCollisions };
  }

  reset() {
    this.lastTime = 0;
    this.accumulator = 0;
  }
}
