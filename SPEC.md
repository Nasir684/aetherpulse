# AetherPulse

**A living knowledge physics engine.**

Every idea becomes a particle with mass and velocity.
Related ideas attract. Contradictory ones repel.
When you combine two ideas, entirely new ideas are born.

**Spec: v1.8 — Build Part A (MVP) ONLY. Part B (Services, Ghosts, Marketplace, 3D) is DEFERRED until MVP proves the loop.**

---

## MVP Success Criteria

1 user, after 10 minutes, finds 1 useful next step they did not think of before.
If YES, build v2. If NO, fix loop, don't add services.

---

## What makes it different

Traditional note apps treat knowledge as static cards or graphs.
AetherPulse treats knowledge as **matter in a simulated universe**.

- Ideas have physical properties
- The simulation runs continuously
- Combining two ideas creates a brand-new concept
- You can scrub time and watch knowledge evolve

---

## Features (MVP — Part A ONLY)

- Private workspace: create idea particles (text), local save
- Related-idea suggestions with explainable relevance score
- Core loop: **KEEP / NEXT / DO IT** — with history of what you chose
- Parent / child links, visible lineage
- Publish flow: Private → Publish (explicit choice only)
- Manual synthesis of new child ideas from 2 parents
- AI-powered (or local offline) synthesis — with consent + budget cap
- Timeline controls (play / pause / reset)
- Local persistence (survives refresh)
- Private-first: ideas are Private by default, publish is manual
- Clean, modern dark UI

**OUT of MVP — DO NOT BUILD:**
Services, Payments, Booking, Ghosts, Marketplace, Expert Credit, 3D map, Public Universe at scale, Multi-region hosting.

---

## The Core Loop — KEEP / NEXT / DO IT

User sees **one child at a time**.

- **NEXT:** `Not this direction.` Repels that vector, generates a new child from a different angle. Never repeats the same angle. After 5 NEXTs, app asks: `What do you NOT want?` and obeys.
- **KEEP:** `Save this.` Particle mass +1. Saved to KEEP shelf. Child becomes parent for next collision.
- **DO IT (MVP):** `Make this a mission.` Child becomes a personal Mission with steps, checklist, and deadline. **Personal Mission ONLY. No booking, no payment, no contact reveal.**
- **FORK (MVP):** Copy any public galaxy (in pilot) into private workspace. Original untouched.
- **IMPROVE (MVP):** Creates new version as child. Old version stays as parent. Never overwrite.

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
