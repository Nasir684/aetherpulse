"use client";

import { useEffect, useState } from "react";
import {
  addInterest,
  clearInterests,
  loadInterests,
  removeInterest,
  setInterestsEnabled,
  setShareWithParent,
  type InterestsSettings,
} from "@/lib/interestsControl";

export default function InterestsPanel() {
  const [settings, setSettings] = useState<InterestsSettings | null>(null);
  const [text, setText] = useState("");

  useEffect(() => setSettings(loadInterests()), []);
  if (!settings) return null;

  const add = () => {
    if (!text.trim()) return;
    setSettings(addInterest(text));
    setText("");
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">⭐ Interests</p>
        <p className="text-xs text-white/60">Private on this device. Aether uses these for better examples. You control it.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setSettings(setInterestsEnabled(!settings.enabled))}
          className={settings.enabled ? "text-[11px] bg-emerald-600 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}
        >
          Interests {settings.enabled ? "ON" : "OFF"}
        </button>
        <button
          onClick={() => setSettings(setShareWithParent(!settings.shareWithParent))}
          className={settings.shareWithParent ? "text-[11px] bg-violet-600 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}
        >
          Share with Parent {settings.shareWithParent ? "ON" : "OFF"}
        </button>
        <button onClick={() => setSettings(clearInterests())} className="text-[11px] bg-red-600/20 text-red-300 px-3 py-1.5 rounded-full">
          Clear All
        </button>
      </div>

      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add interest: cricket, space, drawing..."
          className="flex-1 min-w-0 bg-white/10 rounded-full px-3 py-2 text-xs outline-none"
        />
        <button onClick={add} className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold">Add</button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {settings.interests.length === 0 && <p className="text-xs text-white/40">No interests saved yet.</p>}
        {settings.interests.map((item) => (
          <button key={item} onClick={() => setSettings(removeInterest(item))} className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full" title="Tap to remove">
            {item} ✕
          </button>
        ))}
      </div>
    </div>
  );
}
