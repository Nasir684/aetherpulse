// YOUR FORMULA: For every $0.50 revenue -> $0.20 for Grok = 40%

export const AI_SHARE = 0.40; // 40%
export const FREE_SEARCHES_BEFORE_ADS = 5;

// In Vercel -> Settings -> Env Variables, set:
// AD_REVENUE_YESTERDAY = 0.50 (update daily from AdSense)
export function getDailyBudget() {
  const revenue = parseFloat(process.env.AD_REVENUE_YESTERDAY || "0.50");
  return revenue * AI_SHARE; // e.g. 0.50 * 0.40 = 0.20
}

// In-memory spend tracker (resets on redeploy - good enough for start)
let todaySpend = 0;
let todayDate = new Date().toDateString();

export function canSpend(cost: number) {
  const today = new Date().toDateString();
  if (today !== todayDate) { todayDate = today; todaySpend = 0; }
  return (todaySpend + cost) <= getDailyBudget();
}
export function addSpend(cost: number) { todaySpend += cost; }
export function getSpend() { return todaySpend; }

// Cache: same 2 ideas = $0 cost
const cache = new Map<string, any>();
export function getCached(a: string, b: string) {
  return cache.get(`${a}|${b}`);
}
export function setCached(a: string, b: string, result: any) {
  cache.set(`${a}|${b}`, result);
}
