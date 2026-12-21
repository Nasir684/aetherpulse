// src/lib/cleanup.ts - Auto-clean for Parents Section

const CORE = [
  "tutor", "aether", "learning", "research", "news",
  "personal", "health", "environment",
];

// Test / junk topics: archive after 30 days, do not delete
const JUNK_TEST = [
  "what", "remember", "current", "data", "file", "link",
  "image", "code", "photo", "purpose", "test", "testing",
  "hello", "hi", "hey", "ok", "who",
];

const ARCHIVE_AFTER_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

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

function ageMs(g: any, now: number) {
  const last = new Date(g.lastActive || g.createdAt || now).getTime();
  return isNaN(last) ? 0 : now - last;
}

export function cleanGalaxies(galaxies: any[]) {
  const junkNow = ["hi", "hello", "who", "ok", "hey", "who are you", "hi there"];

  let cleaned = galaxies.filter(g => {
    if (isCore(g)) return true;
    const name = (g.name || "").toLowerCase().trim();
    if (name.length < 3) return false;
    if (junkNow.includes(name)) return false;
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

  const isArchived = (g: any) => {
    if (isCore(g)) return false;
    // Junk/test and normal topics both archive after 30 days inactive
    // Using a galaxy updates lastActive, so active topics stay
    return ageMs(g, now) >= ARCHIVE_AFTER_MS;
  };

  const active = cleaned.filter(g => !isArchived(g));
  const archived = cleaned.filter(g => isArchived(g));

  active.sort((a, b) => {
    const coreDiff = Number(isCore(b)) - Number(isCore(a));
    if (coreDiff !== 0) return coreDiff;
    // Junk/test sink to bottom while waiting to archive
    const junkDiff = Number(JUNK_TEST.includes(topicKey(a))) - Number(JUNK_TEST.includes(topicKey(b)));
    if (junkDiff !== 0) return junkDiff;
    return (b.count || 0) - (a.count || 0);
  });

  return { active, archived, totalRemoved: galaxies.length - cleaned.length };
}

export function makeWeeklySummary(galaxies: any[], weakTopics: any[], totalMinutes: number, totalQuestions: number) {
  const { active } = cleanGalaxies(galaxies);
  const strong = active.filter(g => !isCore(g) && !JUNK_TEST.includes(topicKey(g))).slice(0, 2).map(g => g.name).join(", ") || "None yet";
  const weak = weakTopics.slice(0, 2).map((w: any) => w.topic || w.name).join(", ") || "None";

  return {
    strong,
    weak,
    time: `${totalMinutes} min, ${totalQuestions} questions`,
    text: `This week: Strong in ${strong}. Needs work on ${weak}. Total ${totalMinutes} min, ${totalQuestions} questions.`
  };
}
