// src/components/GalaxySettings.tsx
"use client";
import { useState, useEffect } from "react";

export function loadGalaxyInstruction(id: string): string {
  try {
    const s = JSON.parse(localStorage.getItem("aether_galaxy_settings_" + id) || "{}");
    const parts: string[] = [];
    if (s.studentClass) parts.push("Student class: " + s.studentClass);
    if (s.board) parts.push("Board: " + s.board);
    if (s.book) parts.push("Book: " + s.book);
    if (s.language) parts.push("Reply language: " + s.language);
    if (s.custom) parts.push(s.custom);
    return parts.length ? "GALAXY SETTINGS. " + parts.join(". ") + ". Follow these in every reply." : "";
  } catch { return ""; }
}

export default function GalaxySettings(props: any) {
  const [form, setForm] = useState<any>({ studentClass: "Class 7", board: "", book: "", language: "Simple English", custom: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("aether_galaxy_settings_" + props.galaxyId) || "null");
      if (s) setForm(s);
    } catch {}
  }, [props.galaxyId]);

  const save = () => {
    try { localStorage.setItem("aether_galaxy_settings_" + props.galaxyId, JSON.stringify(form)); } catch {}
    setSaved(true);
  };

  const field = (label: string, key: string, ph: string) => (
    <div>
      <p className="text-xs text-white/50 mb-1">{label}</p>
      <input value={form[key] || ""} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setSaved(false); }} placeholder={ph} className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-sm outline-none" />
    </div>
  );

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-3">
      <p className="text-sm font-medium">Galaxy Settings</p>
      <p className="text-xs text-white/50">Set once, every answer will follow it.</p>
      {field("Class", "studentClass", "Class 7")}
      {field("Board", "board", "KPK Board / Punjab Board / Federal")}
      {field("Book", "book", "Maths Class 7, Science Class 7")}
      {field("Language", "language", "Simple English")}
      {field("Custom Instruction", "custom", "Always give examples from cricket")}
      <button onClick={save} className="w-full bg-violet-600 py-2.5 rounded-xl text-sm font-medium">{saved ? "Saved" : "Save Settings"}</button>
    </div>
  );
}
