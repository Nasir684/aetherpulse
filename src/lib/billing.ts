// YOUR FORMULA: $0.50 Revenue -> $0.20 Grok = 40%
export const AI_SHARE = 0.40;

export function getDailyBudget() {
  const revenue = parseFloat(process.env.AD_REVENUE_YESTERDAY || "0.50");
  // FIX: Old code returned NaN if env var was garbage like "abc".
  // NaN budget = canSpend() always false = AI never works.
  if (!Number.isFinite(revenue) || revenue < 0) return 0.5 * AI_SHARE;
  return revenue * AI_SHARE;
}

let todaySpend = 0;
let todayDate = new Date().toDateString();

function resetIfNewDay() {
  const today = new Date().toDateString();
  if (today !== todayDate) {
    todayDate = today;
    todaySpend = 0;
  }
}

export function getTodaySpend() {
  resetIfNewDay();
  return todaySpend;
}

export function canSpend(cost: number) {
  resetIfNewDay();
  // FIX: Old code allowed negative cost to pass and corrupt accounting.
  if (!Number.isFinite(cost) || cost < 0) return false;
  return todaySpend + cost <= getDailyBudget();
}

export function addSpend(cost: number) {
  resetIfNewDay();
  if (!Number.isFinite(cost) || cost < 0) return;
  todaySpend += cost;
}

// FIX: Old cache key was `${a}|${b}` — order mattered.
// "AI|Physics" and "Physics|AI" cached twice and billed twice for same synthesis.
// Now normalized: sorted + trimmed + lowercased.
function cacheKey(a: string, b: string) {
  const norm = (s: string) => s.trim().toLowerCase();
  const [x, y] = [norm(a), norm(b)].sort();
  return `${x}|${y}`;
}

const cache = new Map<string, any>();

export function getCached(a: string, b: string) {
  return cache.get(cacheKey(a, b));
}

export function setCached(a: string, b: string, result: any) {
  cache.set(cacheKey(a, b), result);
  // FIX: Old cache grew forever — memory leak on long-running server.
  // Cap at 500 entries, evict oldest.
  if (cache.size > 500) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
}

// WARNING: This is in-memory only.
// On Vercel / serverless, each function instance has its own copy.
// So todaySpend + cache reset on every cold start / deploy.
// That means budget is a soft guard, not a hard billing cap.
// For a hard cap, move this to Redis / Upstash / DB. For now it prevents
// runaway loops inside a single warm instance, which is the main risk.
