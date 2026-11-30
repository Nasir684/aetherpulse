import { Particle } from "@/types";
import {
  computeForces,
  applyForces,
  handleBoundaries,
  detectCollisions,
} from "./forces";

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
    if (this.lastTime === 0) {
      this.lastTime = currentTime;
      return { collisions: [] };
    }

    let frameTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Cap large frame times (tab switch etc.)
    if (frameTime > 100) frameTime = 100;

    this.accumulator += frameTime;

    let allCollisions: { a: Particle; b: Particle; energy: number }[] = [];

    while (this.accumulator >= this.fixedDt) {
      const forces = computeForces(particles);
      applyForces(particles, forces, this.fixedDt / 16); // normalize
      handleBoundaries(particles, width, height);
      const collisions = detectCollisions(particles);
      allCollisions = allCollisions.concat(collisions);
      this.accumulator -= this.fixedDt;
    }

    return { collisions: allCollisions };
  }

  reset() {
    this.lastTime = 0;
    this.accumulator = 0;
  }
}
