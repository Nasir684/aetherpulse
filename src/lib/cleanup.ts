// src/lib/cleanup.ts - Auto-clean for Parents Section

const CORE_IDS = ["blackhole", "tutor", "research", "news", "personal", "learning"];

const JUNK_TEST = [
  "what", "remember", "current", "data", "file", "link",
  "image", "code", "photo", "purpose", "test", "testing",
  "hello", "hi", "hey", "ok", "who",
];

const QUESTION_STARTS = [
  "what", "why", "how", "when", "where", "who", "which", "can", "could",
  "is", "are", "do", "does", "tell", "give", "write", "make", "explain",
  "kya", "kaise", "kyun", "kab", "kahan", "kis", "batao", "samjhao",
  "weather", "deep", "pak", "nobel", "current", "latest",
];

const ARCHIVE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

function isCore(g: any) {
  return CORE_IDS.includes((g.id || "").toLowerCase().trim());
}

function firstWord(g: any) {
  return (g.name || "").toLowerCase().trim().split(/[\s\-_:,.!?]+/).filter(Boolean)[0] || "";
}

function isQuestionGalaxy(g: any) {
  if (isCore(g)) return false;
  const name = (g.name || "").trim();
  if (name.includes("?")) return true;
  if (name.length > 18) return true;
  if (QUESTION_STARTS.includes(firstWord(g))) return true;
  if (JUNK_TEST.includes(firstWord(g))) return true;
  return false;
}

function ageMs(g: any, now: number) {
  const last = new Date(g.lastActive || g.createdAt || now).getTime();
  return isNaN(last) ? 0 : now - last;
}

export function cleanGalaxies(galaxies: any[]) {
  const junkNow = ["hi", "hello", "who", "ok", "hey", "who are you", "hi there"];

  const cleaned = galaxies.filter(g => {
    if (isCore(g)) return true;
    const name = (g.name || "").toLowerCase().trim();
    if (name.length < 3) return false;
    if (junkNow.includes(name)) return false;
    return true;
  });

  const now = Date.now();

  const isArchived = (g: any) => {
    if (isCore(g)) return false;
    if (isQuestionGalaxy(g)) return true;
    return ageMs(g, now) >= ARCHIVE_AFTER_MS;
  };

  const active = cleaned.filter(g => !isArchived(g));
  const archived = cleaned.filter(g => isArchived(g));

  const pin = (g: any) => g.id === "blackhole" ? 0 : g.id === "tutor" ? 1 : isCore(g) ? 2 : 3;
  active.sort((a, b) => {
    const pinDiff = pin(a) - pin(b);
    if (pinDiff !== 0) return pinDiff;
    return (b.lastActive || 0) - (a.lastActive || 0);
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
