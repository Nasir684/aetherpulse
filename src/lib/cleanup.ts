// src/lib/cleanup.ts - Auto-clean for Parents Section

const CORE = [
  "tutor", "aether", "learning", "research", "news",
  "personal", "health", "environment",
];

function isCore(g: any) {
  const name = (g.name || "").toLowerCase().trim();
  const id = (g.id || g.slug || g.type || "").toLowerCase().trim();
  return CORE.includes(name) || CORE.includes(id);
}

export function cleanGalaxies(galaxies: any[]) {
  const junk = ["hi", "hello", "who", "ok", "hey", "what", "who are you", "hi there"];

  // 1. Remove junk + short names, but never remove core galaxies
  let cleaned = galaxies.filter(g => {
    if (isCore(g)) return true;
    const name = (g.name || "").toLowerCase().trim();
    if (name.length < 3) return false;
    if (junk.includes(name)) return false;
    return true;
  });

  // 2. Merge duplicates - Photosynthesis + photosynthesis = 1
  const map = new Map<string, any>();
  for (const g of cleaned) {
    const key = (g.name || "").toLowerCase().trim();
    if (map.has(key)) {
      const old = map.get(key);
      old.count = (old.count || 1) + 1;
      if (new Date(g.lastActive || g.createdAt || 0) > new Date(old.lastActive || old.createdAt || 0)) {
        old.lastActive = g.lastActive || g.createdAt;
      }
    } else {
      map.set(key, { ...g, count: 1 });
    }
  }
  cleaned = Array.from(map.values());

  // 3. Split Active vs Archived
  // Core galaxies (tutor/Aether, Learning, Research, etc.) are ALWAYS active.
  const now = Date.now();
  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

  const active = cleaned.filter(g => {
    if (isCore(g)) return true;
    const last = new Date(g.lastActive || g.createdAt || now).getTime();
    return isNaN(last) || now - last < SEVEN_DAYS;
  });

  const archived = cleaned.filter(g => {
    if (isCore(g)) return false;
    const last = new Date(g.lastActive || g.createdAt || now).getTime();
    return !isNaN(last) && now - last >= SEVEN_DAYS;
  });

  // 4. Sort - Core first, then most active
  active.sort((a, b) => {
    const coreDiff = Number(isCore(b)) - Number(isCore(a));
    if (coreDiff !== 0) return coreDiff;
    return (b.count || 0) - (a.count || 0);
  });

  return { active, archived, totalRemoved: galaxies.length - cleaned.length };
}

// Weekly Summary - 3 lines, not 50 lines
export function makeWeeklySummary(galaxies: any[], weakTopics: any[], totalMinutes: number, totalQuestions: number) {
  const { active } = cleanGalaxies(galaxies);
  const strong = active.filter(g => !isCore(g)).slice(0, 2).map(g => g.name).join(", ") || "None yet";
  const weak = weakTopics.slice(0, 2).map((w: any) => w.topic || w.name).join(", ") || "None";

  return {
    strong,
    weak,
    time: `${totalMinutes} min, ${totalQuestions} questions`,
    text: `This week: Strong in ${strong}. Needs work on ${weak}. Total ${totalMinutes} min, ${totalQuestions} questions.`
  };
}
