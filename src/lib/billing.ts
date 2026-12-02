// YOUR FORMULA: $0.50 Revenue -> $0.20 Grok = 40%
export const AI_SHARE = 0.40;
export function getDailyBudget() {
  const revenue = parseFloat(process.env.AD_REVENUE_YESTERDAY || "0.50");
  return revenue * AI_SHARE;
}
let todaySpend = 0;
let todayDate = new Date().toDateString();
export function canSpend(cost: number) {
  const today = new Date().toDateString();
  if (today !== todayDate) { todayDate = today; todaySpend = 0; }
  return (todaySpend + cost) <= getDailyBudget();
}
export function addSpend(cost: number) { todaySpend += cost; }
const cache = new Map<string, any>();
export function getCached(a: string, b: string) { return cache.get(`${a}|${b}`); }
export function setCached(a: string, b: string, result: any) { cache.set(`${a}|${b}`, result); }
