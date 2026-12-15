// src/lib/cleanup.ts - Auto-clean for Parents Section

export function cleanGalaxies(galaxies: any[]) {
  const junk = ["hi", "hello", "who", "ok", "hey", "what", "who are you", "hi there"];
  
  // 1. Remove junk + short names
  let cleaned = galaxies.filter(g => {
    const name = (g.name || "").toLowerCase().trim();
    if (name.length < 3) return false;
    if (junk.includes(name)) return false;
    return true;
  });

  // 2. Merge duplicates - Photosynthesis + photosynthesis = 1
  const map = new Map<string, any>();
  for (const g of cleaned) {
    const key = g.name.toLowerCase().trim();
    if (map.has(key)) {
      const old = map.get(key);
      old.count = (old.count || 1) + 1;
      // Keep latest activity
      if (new Date(g.lastActive || g.createdAt) > new Date(old.lastActive || old.createdAt)) {
        old.lastActive = g.lastActive || g.createdAt;
      }
    } else {
      map.set(key, { ...g, count: 1 });
    }
  }
  cleaned = Array.from(map.values());

  // 3. Split Active vs Archived
  const now = Date.now();
  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
  const active = cleaned.filter(g => {
    const last = new Date(g.lastActive || g.createdAt || now).getTime();
    return now - last < SEVEN_DAYS;
  });
  const archived = cleaned.filter(g => {
    const last = new Date(g.lastActive || g.createdAt || now).getTime();
    return now - last >= SEVEN_DAYS;
  });

  // 4. Sort - Most active first
  active.sort((a, b) => (b.count || 0) - (a.count || 0));

  return { active, archived, totalRemoved: galaxies.length - cleaned.length };
}

// Weekly Summary - 3 lines, not 50 lines
export function makeWeeklySummary(galaxies: any[], weakTopics: any[], totalMinutes: number, totalQuestions: number) {
  const { active } = cleanGalaxies(galaxies);
  const strong = active.slice(0, 2).map(g => g.name).join(", ") || "None yet";
  const weak = weakTopics.slice(0, 2).map((w: any) => w.topic || w.name).join(", ") || "None";
  
  return {
    strong,
    weak,
    time: `${totalMinutes} min, ${totalQuestions} questions`,
    text: `This week: Strong in ${strong}. Needs work on ${weak}. Total ${totalMinutes} min, ${totalQuestions} questions.`
  };
}
