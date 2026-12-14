// src/components/SocraticMode.tsx - Toggle only, logic in Tutor via localStorage
"use client";
import { useState, useEffect } from "react";

export default function SocraticMode() {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(localStorage.getItem("aether_socratic") === "1"); }, []);
  function toggle() {
    const next = !on; setOn(next);
    localStorage.setItem("aether_socratic", next ? "1" : "0");
    window.dispatchEvent(new Event("aether_socratic_change"));
  }
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex justify-between items-center">
      <div><p className="text-sm font-medium">❓ Socratic Mode - Sirf Sawal, Jawab Nahi</p><p className="text-[11px] text-white/50">ON karo to Aether jawab nahi dega, sirf sawal poochega - Tum khud socho</p></div>
      <button onClick={toggle} className={`shrink-0 ml-2 px-4 py-2 rounded-full text-xs font-medium ${on ? "bg-purple-600" : "bg-white/10"}`}>{on ? "ON" : "OFF"}</button>
    </div>
  );
}
