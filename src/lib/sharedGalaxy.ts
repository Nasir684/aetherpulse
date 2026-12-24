export type GalaxyRole = "owner" | "student" | "parent";

export type SharedGalaxy = {
  galaxyId: string;
  role: GalaxyRole;
  inviteCode: string;
  joinedAt: number;
};

const KEY = "aether_shared_galaxies";

export function loadShared(): SharedGalaxy[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveShared(list: SharedGalaxy[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export function makeInvite(galaxyId: string, role: GalaxyRole): string {
  const payload = JSON.stringify({ g: galaxyId, r: role, t: Date.now() });
  return btoa(unescape(encodeURIComponent(payload)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function readInvite(code: string): { galaxyId: string; role: GalaxyRole } | null {
  try {
    const clean = code.trim().replace(/-/g, "+").replace(/_/g, "/");
    const padded = clean + "=".repeat((4 - (clean.length % 4)) % 4);
    const data = JSON.parse(decodeURIComponent(escape(atob(padded))));
    if (!data.g || !["owner", "student", "parent"].includes(data.r)) return null;
    return { galaxyId: String(data.g), role: data.r };
  } catch {
    return null;
  }
}

export function joinShared(code: string): SharedGalaxy | null {
  const invite = readInvite(code);
  if (!invite) return null;

  const item: SharedGalaxy = {
    galaxyId: invite.galaxyId,
    role: invite.role,
    inviteCode: code.trim(),
    joinedAt: Date.now(),
  };

  const list = loadShared().filter((x) => x.galaxyId !== item.galaxyId);
  saveShared([item, ...list]);
  return item;
}

export function getRole(galaxyId: string): GalaxyRole {
  return loadShared().find((x) => x.galaxyId === galaxyId)?.role || "owner";
}

export function canEdit(galaxyId: string): boolean {
  return getRole(galaxyId) !== "parent";
}

export function inviteLink(galaxyId: string, role: GalaxyRole): string {
  const code = makeInvite(galaxyId, role);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/galaxy/${encodeURIComponent(galaxyId)}?invite=${code}`;
}
