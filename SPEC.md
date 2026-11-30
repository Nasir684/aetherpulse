# AetherPulse – Developer Specification (MVP v0.1)

## Vision
Create the first knowledge system that behaves like a physical universe. Ideas are particles. Forces act on them. Collisions birth genuinely new ideas.

## Core User Experience
1. User types an idea → it appears as a glowing particle.
2. Particles slowly move under physical forces.
3. When two particles collide with enough energy, a new child idea is synthesized.
4. User can pause, reset, or inspect any particle.
5. Everything is saved locally.

## Functional Requirements

### Particle System
- Each particle has: id, title, content, mass, charge, x, y, vx, vy, color, bornAt, parentIds
- Mass influences gravitational pull strength
- Charge determines attraction (+) or repulsion (−)
- Soft maximum of ~80 particles for performance

### Physics Engine
- Continuous simulation loop (requestAnimationFrame)
- Forces: gravitational attraction + electrostatic + velocity damping
- Simple elastic-ish collision response
- Boundary bouncing (keep particles on canvas)

### Synthesis
- On high-energy collision → call synthesizer
- Input: two parent ideas
- Output: new title + short description + novelty score
- Fallback mock synthesizer when no API key is present

### Persistence
- Save full simulation state to localStorage / IndexedDB
- Restore on page load

### UI
- Full-screen canvas
- Floating control panel (add idea, play/pause, reset, particle count)
- Click particle → show detail card
- Beautiful dark cosmic theme

## Non-Goals (MVP)
- Real multiplayer
- Heavy 3D
- Mobile-native packaging (PWA is enough for now)
- Advanced force customization UI

## Technical Decisions
- Custom physics (no external physics library) for full control and small bundle
- Zustand for simple reactive state
- Canvas 2D for rendering (fast enough for hundreds of particles)
- Optional AI via fetch to any OpenAI-compatible endpoint

## Success Criteria
- Smooth 60fps with 40–50 particles on mid-range hardware
- New ideas feel genuinely useful/interesting
- User can create a small “universe” of ideas in under 2 minutes
