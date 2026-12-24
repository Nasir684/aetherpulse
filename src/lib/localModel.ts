export type LocalModelSettings = {
  enabled: boolean;
  baseUrl: string;
  model: string;
};

const KEY = "aether_local_model";

export function loadLocalModel(): LocalModelSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { enabled: false, baseUrl: "http://localhost:11434", model: "llama3.1" };
    const data = JSON.parse(raw);
    return {
      enabled: data.enabled === true,
      baseUrl: String(data.baseUrl || "http://localhost:11434").replace(/\/$/, ""),
      model: String(data.model || "llama3.1"),
    };
  } catch {
    return { enabled: false, baseUrl: "http://localhost:11434", model: "llama3.1" };
  }
}

export function saveLocalModel(settings: LocalModelSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {}
}

export async function testLocalModel(settings = loadLocalModel()): Promise<string> {
  const res = await fetch(`${settings.baseUrl}/api/tags`);
  if (!res.ok) throw new Error("Local model server not reachable.");
  const data = await res.json();
  const models = (data.models || []).map((m: any) => m.name).join(", ");
  return models ? `Connected. Models: ${models}` : "Connected, but no models found.";
}

export async function askLocalModel(prompt: string, settings = loadLocalModel()): Promise<string> {
  const res = await fetch(`${settings.baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: settings.model, prompt, stream: false }),
  });
  if (!res.ok) throw new Error("Local model failed. Check model name and server.");
  const data = await res.json();
  return String(data.response || "No reply from local model.");
}
