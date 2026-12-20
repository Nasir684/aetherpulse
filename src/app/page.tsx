// src/lib/cleanup.ts - Auto-clean for Parents Section

const CORE = [
  "tutor", "aether", "learning", "research", "news",
  "personal", "health", "environment",
];

function isCore(g: any) {
  const name = (g.name || "").toLowerCase().trim();
  const id = (g.id || g.slug || g.type || "").toLowerCase().trim();
  return CORE.includes(name) || CORE.includes(id) || id === "tutor";
}

function topicKey(g: any) {
  if (isCore(g)) return (g.id || g.name || "").toLowerCase().trim();
  const name = (g.name || "").toLowerCase().trim();
  return name.split(/[\s\-_:,.!?]+/).filter(Boolean)[0] || name;
}

export function cleanGalaxies(galaxies: any[]) {
  const junk = ["hi", "hello", "who", "ok", "hey", "what", "who are you", "hi there"];

  let cleaned = galaxies.filter(g => {
    if (isCore(g)) return true;
    const name = (g.name || "").toLowerCase().trim();
    if (name.length < 3) return false;
    if (junk.includes(name)) return false;
    return true;
  });

  const map = new Map<string, any>();
  for (const g of cleaned) {
    const key = topicKey(g);
    if (map.has(key)) {
      const old = map.get(key);
      old.count = (old.count || 1) + 1;
      const gTime = new Date(g.lastActive || g.createdAt || 0).getTime();
      const oldTime = new Date(old.lastActive || old.createdAt || 0).getTime();
      if (gTime > oldTime) {
        map.set(key, { ...g, name: isCore(g) ? g.name : key, count: old.count, lastActive: g.lastActive || g.createdAt });
      }
    } else {
      map.set(key, { ...g, name: isCore(g) ? g.name : key, count: 1 });
    }
  }
  cleaned = Array.from(map.values());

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

  active.sort((a, b) => {
    const coreDiff = Number(isCore(b)) - Number(isCore(a));
    if (coreDiff !== 0) return coreDiff;
    return (b.count || 0) - (a.count || 0);
  });

  return { active, archived, totalRemoved: galaxies.length - cleaned.length };
}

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
