"use client";

import { useEffect, useState } from "react";
import { askLocalModel, loadLocalModel, saveLocalModel, testLocalModel, type LocalModelSettings } from "@/lib/localModel";

export default function LocalModelPanel() {
  const [settings, setSettings] = useState<LocalModelSettings | null>(null);
  const [prompt, setPrompt] = useState("Explain photosynthesis in simple words.");
  const [answer, setAnswer] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setSettings(loadLocalModel()), []);
  if (!settings) return null;

  const update = (next: LocalModelSettings) => {
    setSettings(next);
    saveLocalModel(next);
  };

  const test = async () => {
    setBusy(true);
    try {
      setMsg(await testLocalModel(settings));
    } catch {
      setMsg("Cannot connect. Start Ollama on computer, allow CORS: OLLAMA_ORIGINS=* ollama serve");
    }
    setBusy(false);
  };

  const ask = async () => {
    setBusy(true);
    setAnswer("");
    try {
      setAnswer(await askLocalModel(prompt, settings));
    } catch (e: any) {
      setMsg(e?.message || "Local model failed.");
    }
    setBusy(false);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">💻 Local Model</p>
        <p className="text-xs text-white/60">Desktop only. Connect Ollama / Glimmer-type local model on your computer.</p>
      </div>

      <button onClick={() => update({ ...settings, enabled: !settings.enabled })} className={settings.enabled ? "text-[11px] bg-emerald-600 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}>
        Local Model {settings.enabled ? "ON" : "OFF"}
      </button>

      <input value={settings.baseUrl} onChange={(e) => update({ ...settings, baseUrl: e.target.value })} placeholder="http://localhost:11434" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <input value={settings.model} onChange={(e) => update({ ...settings, model: e.target.value })} placeholder="Model name: llama3.1" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} className="w-full bg-white/10 rounded-2xl px-3 py-2 text-xs outline-none" />

      <div className="flex gap-2 flex-wrap">
        <button onClick={test} disabled={busy} className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold disabled:opacity-50">Test Connection</button>
        <button onClick={ask} disabled={busy || !settings.enabled} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold disabled:opacity-50">Ask Local Model</button>
      </div>

      {msg && <p className="text-xs text-amber-300 whitespace-pre-wrap">{msg}</p>}
      {answer && <div className="bg-black/30 rounded-xl p-3 text-xs whitespace-pre-wrap">{answer}</div>}
    </div>
  );
}
