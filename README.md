# AetherPulse

**A living knowledge physics engine.**

Every idea becomes a particle with mass and velocity.
Related ideas attract. Contradictory ones repel.
When you combine two ideas, entirely new ideas are born.

---

## What makes it different

Traditional note apps treat knowledge as static cards or graphs.
AetherPulse treats knowledge as **matter in a simulated universe**.

- Ideas have physical properties
- The simulation runs continuously
- Combining two ideas creates a brand-new concept
- You can scrub time and watch knowledge evolve

This combination has never existed before as a product.

---

## Features (MVP)

- Create idea particles (text)
- Real-time 2D physics simulation (attraction / repulsion / damping)
- Manual synthesis of new child ideas from 2 parents
- AI-powered (or local offline) synthesis — with consent + budget cap
- Timeline controls (play / pause / reset)
- Local persistence (survives refresh)
- Private-first: ideas are Private by default, publish is manual
- Clean, modern dark UI

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add AI key (optional)
cp .env.example .env.local
# then edit .env.local

# 3. Run development server
npm run dev
# Open http://localhost:3000
