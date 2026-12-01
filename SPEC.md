# AetherPulse — Final Developer Spec v1.8
Vision: The Expanding Universe of Ideas + Services
Build: Private-First MVP That Proves The Loop

**Core Correction From v1.7:** v1.7 was vision, not build-ready. v1.8 fixes privacy, deletion, physics, lifecycle, transactions, and moderation. Developer builds **MVP ONLY** first. Services, Ghosts, Marketplace, and Large Physics are **DEFERRED to v2+** until the MVP proves: *Does the idea loop help people find a useful next step?*

## PART A — MVP (Build This First, Weeks 1-3)

### A1. MVP Scope — What Is IN, What Is OUT

**IN MVP:**
- Private workspace with idea creation and local save
- Related-idea suggestions with simple explainable relevance score
- KEEP / NEXT / DO IT, with record of what user chose
- Basic idea history and parent / child links, visible lineage
- Publish flow: Private → Publish (explicit user choice only)

**OUT OF MVP — DEFERRED TO v2+:**
- Services Universe, Payments, Booking, Ratings as Mass
- Ghosts, Dust (except offline Dust templates)
- Cross-language generation, Expert Credit, Guardian auto-role
- Large-scale Universe Physics simulation, 3D map
- Public Universe at scale, Multi-region hosting

**MVP Success Criteria:** 1 user, after 10 minutes, finds 1 useful next step they did not think of before. If YES, build v2. If NO, fix loop, don't add services.

### A2. Privacy By Default — Replaces v1.7 Public By Default

**New Rule — Private Until Explicitly Published:**
- Every new input is **PRIVATE** by default. Only user sees it. Lives on device.
- Publish = User taps **PUBLISH** and chooses: Publish this one particle, or Publish whole galaxy.
- No auto-publish. No silent sync of private text to cloud.

**Deletion & Retention Policy — Replaces "Never Deleted":**
- User can tap **DELETE / HIDE FROM PUBLIC** anytime.
- Public discovery removes it in < 1 minute.
- History shows: `Deleted by author on [date]` — text removed, attribution kept for credit only.
- Main DB: Hard-deleted in 30 days. Backup: Hard-deleted in 90 days. No permanent storage of deleted content.
- User can tap **FORGET ME**: Deletes personal history vector, KEEP / NEXT history, and anonymizes past public particles (author becomes `Anonymous`).

### A3. Project Mode Privacy — Precise, Not Vague

**3 Privacy Levels — Must Be Shown In UI:**

- **Level 1: 100% Offline:** Text input, on-device keyword extraction, KEEP / NEXT / DO IT, local save. Zero network. Zero data sent.
- **Level 2: Ghosts OFF By Default (v2+):** Ghosts are OFF. User must tap `Turn On Ghosts` to see public shadows. When ON, app sends only **anonymous keywords** (not full text) to server to fetch ghosts. Public contributor sees NOTHING about who viewed their ghost.
- **Level 3: AI Child Generation:** Needs network. App shows clear warning: `This will send your 2 parent texts to AI to generate a child. Continue?` User can use **Offline Dust Mode** (local templates) instead. No hidden sending.

**What Data Goes Where:**
- Local Only: Private particles, private history, private DO IT missions.
- Sent to AI (only with consent): 2 parent texts + last 5 NEXTs.
- Sent to Cloud (only after Publish): Published particle text, keywords, authorId, parentIds.

### A4. The Core Loop — KEEP / NEXT / DO IT (MVP)

- **User sees:** One child at a time.
- **NEXT:** `Not this direction.` App repels that vector, generates a new child from a different angle. Never repeats the same angle. After 5 NEXTs, app asks: `What do you NOT want?` and obeys.
- **KEEP:** `Save this.` Particle mass +1. Saved to the user's KEEP shelf. Child becomes parent for next collision.
- **DO IT (MVP):** `Make this a mission.` Child becomes a personal Mission with steps, checklist, and deadline. **DO IT in MVP = Personal Mission ONLY. No booking, no payment, no contact reveal.**
- **FORK (MVP):** Copy any public galaxy (in pilot) into private workspace. Original untouched.
- **IMPROVE (MVP):** Creates new version as child. Old version stays as parent. Never overwrite.

### A5. Data Models — MVP (Fixed Conflicts)

**Particle**
- Fields: `id`, `text`, `keywords[]`, `language`, `authorId`, `parentIds[2]`, `parentAuthors[]`, `galaxyId`, `borderLinks[]`, `mass`, `energy`, `position {x, y}`, `createdAt`, `visibility (Private / Public / Hidden)`, `version`, `history[]`
- Mass: Starts at 1. +1 for every KEEP.
- Energy: High if interacted in last 30 days. Low if ignored.
- **Author Rule:** Child's authors = creators of child only. Parent authors are stored separately in `parentAuthors[]` for credit, not as authors.
- **Border Rule:** Particle belongs to one galaxy only (`galaxyId`). Border is a link: `borderLinks[] = [{otherGalaxyId, similarity}]`. Not dual ownership.
- **Version vs Parent:** Version = edit of the same particle (history). Parent = source of a new child. Separate fields.

**Galaxy**
- Fields: `id`, `name`, `topKeywords[]`, `particleCount`, `mass`, `position {x, y}`, `brightness`, `status`, `label`, `founderId`, `isService (false in MVP)`
- Status (only 4): `Private`, `Public`, `Sleeping`, `Hidden`
- Label (not Status): `Stub if particleCount == 1`, `Proto if particleCount < 3`, `Active if >= 3`. One status plus one label, no overlap.
- Mass: Sum of particle masses.
- Brightness: Proportional to mass.
- Sleeping: No activity 30 days = dim, low gravity. Touch again = wake up.

**Child**
- Fields: `id`, `text`, `parentIds[2]`, `authorIds (creators only)`, `galaxyId`

**User Action**
- Fields: `userId`, `particleId`, `action`, `timestamp`
- Actions: `NEXT`, `KEEP`, `DO_IT`, `FORK`, `PUBLISH`, `IMPROVE`

### A6. Physics — Implementable, 2D, Visual Only

**Product is 2D, not 3D.** 3D is v3.

**Physics is visual only, not search:** Search uses ranking. Physics only decides where to draw dots on screen. Do not simulate every particle.

- Only render 50 nearest particles in viewport.
- Force formula (fixed): `Force = (mass1 * mass2 * similarity) / max(distance, 10)^2`
- Units: mass = integer 1–1000, similarity = 0.0–1.0, distance = pixels, minimum distance = 10px to avoid divide by zero. Force is capped at 100.
- **Collision = logical event, not pixel collision:** When 2 particles have similarity > 0.7 and the user has interacted with both in the last 7 days, the system suggests a child. No pixel collision detection.

**Ranking / Relevance (Explainable):**
- `Score = (Matching Keywords / Total Keywords Typed) * 100`
- Example: User typed 5 keywords, galaxy matches 4 → Score = 80%. Show in UI: `80% match — 4 of 5 keywords`.
- Hide <50% by default. Show `Show More` to reveal.

**Auto-Galaxy Birth (MVP):**
- Similarity >70%: Drop into that galaxy.
- 40–70%: Drop into closest galaxy and add `borderLinks`.
- <40%: Birth a new galaxy in empty space, far from massive galaxies. Name it from the top 3 keywords.

### A7. Moderation & Trust — Human + Bot

- **Bot Check:** Every particle passes safety check in under 1 second. Harmful → Hidden, gravity 0, to moderator queue.
- **Quarantine Visibility:** Quarantined content is not visible in search/feed. It is visible only if the user directly opens a link and sees: `This content is under review.`
- **Appeal:** User taps APPEAL. Human moderator reviews in 48h. False positive → Restored + Apology + 10 Credit. False negative → stays hidden.
- **Who Reviews:** MVP: 1 human admin (founder). v2: 3 Guardians per category, elected by credit.
- **Health:** Bot flags, human must approve before public. LLM never outputs diagnosis or dosage. Output format: `Questions to ask doctor: ... / Safe steps: ... / Red flags: Go to hospital if...`
- **Services (v2+):** Service listings with medical claims require human approval.

### A8. MVP Build Order — 3 Weeks

- **Week 1:** Private workspace + text input → on-device keyword extraction → particle creation → local save (IndexedDB / SQLite) + infinite canvas 2D.
- **Week 2:** Related suggestions + ranking score + NEXT / KEEP / DO IT + history + parent/child links.
- **Week 3:** Publish flow (private → public) + delete/hide + appeal + small opt-in public pilot (max 100 users) only after privacy, moderation, and removal behavior are defined.

**Do NOT build in MVP:** Services, Payments, Ghosts, Expert Credit, 3D, Multi-region.

## PART B — LONG-TERM VISION (v1.7 Roadmap, Build AFTER MVP Proves Loop)

### B1. The 29 Laws — Constitution (Updated For v1.8)

#### Laws of Physics
- **Law 1, Creation [UPDATED]:** Every input starts PRIVATE. Public space is created only by explicit PUBLISH. Deleted public content is removed from discovery in <1 minute and hard-deleted in 30 days.
- **Law 2, Mass:** Mass = Particles. Gravity = Mass. Glow = Mass. Size = Mass. No paid boosting.
- **Law 3, Attraction:** Like attracts like. Opposite repels. No fighting, just drifting apart.
- **Law 4, Collision:** Birth needs energy. Dead particles bounce, living particles birth. Collision is logical, not pixel-based.

#### Laws of Life
- **Law 5, Fading:** Nothing dies in private. Ignored 30 days = Sleeping, dim, low gravity. Touch again = Wake up.
- **Law 6, Birth:** Every child has 2 parents recorded. Credit is permanent, even if text is deleted.
- **Law 7, Narrowing:** NEXT is sacred. App must repel NEXT direction and never repeat it.

#### Laws of Society
- **Law 8, No Harm:** Health = Questions + safe steps + red flags, never diagnosis. Hate / Harm / Weapons = Hidden, gravity 0, human review, appeal in 48h.
- **Law 9, Ownership:** Project Mode is yours, local, intact. Publish keeps founder credit forever. Delete removes content.
- **Law 10, Expansion:** Universe expands infinitely. New galaxies spawn in empty space, far from giants.

#### Super Intelligence Laws
- **Law 11, Memory:** Universe remembers KEEP / NEXT / DO IT for 90 days. User can tap Forget Me.
- **Law 12, Context:** Check the last 10 particles before deciding galaxy. `Apple` for farmer = fruit, for developer = phone.
- **Law 13, Contradiction:** Opposites must meet. Child: `What evidence would settle this?`
- **Law 14, Proof:** Big claim gets yellow flag `Unverified Claim`, gravity -50% until 3 users add evidence, then flag disappears and gravity doubles.
- **Law 15, Time:** Fact after 1 year with no touch gets tag `May Be Outdated - Check Again?` Updater gets +20 Credit.
- **Law 16, Learning:** Universe learns from NEXT. If 100 users NEXT `Goat Price` for `goat fever`, push it away.
- **Law 17, Expert Gravity:** Vet with 500 Credit in `Goat Health` adds particle weighing 5x more. Per-galaxy, not bought.
- **Law 18, Serendipity:** Every screen = 80% targeted + 20% surprise.
- **Law 19, No Addiction:** 30 NEXTs in 10 minutes → `You seem stuck. Want a break?` After 20 minutes, dim glow.
- **Law 20, Language:** Every language is equal. Saraiki = English gravity. Cross-language child in both languages.
- **Law 21, Every Word Narrows:** 1 word = wide. 5 words = targeted. 10 words = exact. Hide <50%.
- **Law 22, Credit Chain:** Fork → original +10 Credit. Improve → both get credit. Family tree permanent.
- **Law 23, GitHub Model:** Fork = copy to private. Publish = merge back. Pull Request = ask founder to accept.
- **Law 24, Hosting:** One logical DB, not one machine. Project Mode works 100% offline. Cloud is for public only.
- **Law 25, Bots Work, Humans Think:** Bots work in background. User action completes in <3 seconds.
- **Law 26, Wikipedia Growth:** Every input grows the Universe. No edit deletes. Edit creates a new version, old stays as parent. History is never erased, except deleted content.

#### Services Laws (v2+ Only)
- **Law 27, Services:** Every galaxy can become a shop by adding 1 service particle with price + time. No approval needed, except health.
- **Law 28, Trust:** Rating is mass. 5-star = +10 mass. 1-star = -5 mass. Fake rating = Hidden. Ratings are tied to verified interactions only.
- **Law 29, No Middleman:** Client meets freelancer directly. Contact shown after both confirm booking. Universe earns only if freelancer chooses to pay for extra glow.

### B2. Services Universe (v2+ — NOT MVP)

**Freelancer Galaxy = One Full Business:** Portfolio + Service Particles (price, time) + Client Particles (auto-match) + Learning + Payment + Trust.

**Flow (Corrected Terminology):**
- User types `Need plumber in D.I. Khan urgent` → Narrows: 200 → 30 → 3 galaxies.
- User taps DO IT → **Booking Request Sent** (not Booking Done).
- Freelancer confirms availability (24h) → client confirms → payment held → work done → rating (verified only).
- Cancellation is available anytime before confirmation. Dispute = human review. Contact is revealed only after both confirm.

**Service Particle (v2+):** `serviceName`, `price`, `priceCurrency`, `deliveryTime`, `availability`, `rating`, `reviewCount`, `contact (hidden until both confirm)`

### B3. Wikipedia Growth Model (v2+)

Every input = one brick. Edit = improve, not replace. History page per galaxy. Stub galaxies: `This galaxy is new. Add 1 word to help it grow.` Guardians are earned by contribution, cannot delete, and can only mark Verified / Needs Proof / Merge.

### B4. Algorithms + Bots (v2+)

**5 Algorithms:**
1. Keyword Extractor (<0.3 sec)
2. Galaxy Matcher (<0.5 sec, ANN top 100 only)
3. Gravity Visual (viewport only)
4. Child Generator (1 child, max 15 words)
5. Ranking / Glow

**5 Bots:**
1. Welcomer
2. Cleaner (night 3 AM)
3. Guardian (safety <1 sec + human queue)
4. Connector (matches client need + freelancer service)
5. Credit Bot (anti-cheat: same user forking the same galaxy 100 times = credit once)

### B5. Hosting (v2+)

- Main Universe in Cloud: Supabase / Firebase for MVP pilot, AWS / GCP at scale.
- Project Mode on device as `.aether` JSON.
- Backup daily.
- Start region: Singapore / Frankfurt — closest to Pakistan.
- Cost: 0–10k users $0, 10k–100k $25–$100/month, 100k–1M $200–$500/month.

### B6. Narrowing Funnel (v2+)

`goat` = 2,400 → `goat fever` = 340 → `goat fever village` = 42 → `goat fever village medicine` = 6 → `goat fever village medicine cheap` = 1.

Progressive filtering:
- Word 1 searches all.
- Word 2 searches only inside those 100.
- Word 3 searches inside 30.
- Word 4 searches inside 10.
- Word 5 searches inside 3.

## END OF SPEC v1.8 — MVP (Part A) + Vision Roadmap (Part B) — 18 Sections, 29 Laws (Updated)

**Developer Instruction:** Build Part A ONLY first. Do not build Part B until the MVP success criteria are met. Part B is the destination. Part A is the first road.