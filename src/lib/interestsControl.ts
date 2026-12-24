export type InterestsSettings = {
  enabled: boolean;
  shareWithParent: boolean;
  interests: string[];
  updatedAt: number;
};

const KEY = "aether_interests_control";

const DEFAULTS: InterestsSettings = {
  enabled: true,
  shareWithParent: false,
  interests: [],
  updatedAt: 0,
};

export function loadInterests(): InterestsSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const data = JSON.parse(raw);
    return {
      enabled: data.enabled !== false,
      shareWithParent: data.shareWithParent === true,
      interests: Array.isArray(data.interests) ? data.interests.filter(Boolean) : [],
      updatedAt: Number(data.updatedAt) || 0,
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveInterests(next: InterestsSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...next, updatedAt: Date.now() }));
  } catch {}
}

export function addInterest(text: string): InterestsSettings {
  const clean = text.trim().toLowerCase();
  const current = loadInterests();
  if (!clean || current.interests.includes(clean)) return current;
  const next = { ...current, interests: [clean, ...current.interests].slice(0, 50) };
  saveInterests(next);
  return loadInterests();
}

export function removeInterest(text: string): InterestsSettings {
  const current = loadInterests();
  saveInterests({ ...current, interests: current.interests.filter((x) => x !== text) });
  return loadInterests();
}

export function setInterestsEnabled(enabled: boolean): InterestsSettings {
  saveInterests({ ...loadInterests(), enabled });
  return loadInterests();
}

export function setShareWithParent(shareWithParent: boolean): InterestsSettings {
  saveInterests({ ...loadInterests(), shareWithParent });
  return loadInterests();
}

export function clearInterests(): InterestsSettings {
  saveInterests({ ...loadInterests(), interests: [] });
  return loadInterests();
}

export function interestsPrompt(): string {
  const s = loadInterests();
  if (!s.enabled || s.interests.length === 0) return "";
  return `Student interests: ${s.interests.join(", ")}. Use examples from these interests when helpful.`;
}

export function learnInterestFromText(text: string) {
  const s = loadInterests();
  if (!s.enabled) return;
  const match = text.match(/i (?:like|love|am interested in)\s+([a-z0-9 ]{2,40})/i);
  if (match) addInterest(match[1].trim());
}
