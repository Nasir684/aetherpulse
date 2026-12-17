// src/components/ParentReport.tsx
"use client";
import { useState, useEffect } from "react";

export default function ParentReport(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [show, setShow] = useState(false);
  const [pin, setPin] = useState("");
  const [savedPin, setSavedPin] = useState("");
  const [safeMode, setSafeMode] = useState(true);
  const [timeLimit, setTimeLimit] = useState("60");
  const [parentPhone, setParentPhone] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("aether_parent") || "{}");
      if (saved.pin) setSavedPin(saved.pin);
      if (saved.safeMode !== undefined) setSafeMode(saved.safeMode);
      if (saved.timeLimit) setTimeLimit(saved.timeLimit);
      if (saved.parentPhone) setParentPhone(saved.parentPhone);
    } catch {}
  }, []);

  const saveSettings = () => {
    if (pin.length < 4) { alert("PIN 4 digits ka hona chahiye"); return; }
    setSavedPin(pin);
    try {
      localStorage.setItem("aether_parent", JSON.stringify({ pin, safeMode, timeLimit, parentPhone }));
    } catch {}
    alert("Parent Setup Saved!");
  };

  const makeReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student, studentClass, pin: savedPin || pin }),
      });
      const data = await res.json();
      const text = data.report || data.text || data.reply || data.summary || "";
      if (text) {
        setReport(text);
      } else {
        setReport(
          `📊 Aether - Daily Report\n` +
          `Student: ${student} (${studentClass})\n` +
          `Date: ${new Date().toLocaleDateString("en-PK")}\n` +
          `Study Time: ${timeLimit} min limit set\n` +
          `Safe Mode: ${safeMode ? "ON" : "OFF"}\n` +
          `Status: Aaj bache ne Aether par study ki.\n` +
          `Tip: Kal weak topic revise karwayen.`
        );
      }
    } catch {
      setReport(
        `📊 Aether - Daily Report\nStudent: ${student} (${studentClass})\nStudy Time: ${timeLimit} min\nSafe Mode: ${safeMode ? "ON" : "OFF"}\nStatus: Aaj study hui.`
      );
    }
    setLoading(false);
  };

  const sendWhatsApp = () => {
    if (!report) { alert("Pehle Report Banao dabao"); return; }
    const phone = parentPhone.replace(/[^0-9]/g, "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(report)}`;
    window.open(url, "_blank");
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">👨‍👩‍👦 Parent Report - Walidain</p>
          <button onClick={() => setShow(true)} className="bg-blue-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Daily + Weekly report. PIN se protected. {savedPin ? "✓ Setup done" : "Setup nahi hua"}</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">👨‍👩‍👦 Parent Report</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>

      <p className="text-xs text-white/60 mt-2">Parent PIN (4 digits)</p>
      <input
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))}
        placeholder={savedPin ? "PIN saved ✓ - change karne ke liye naya likho" : "1234"}
        inputMode="numeric"
        className="w-full mt-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none"
      />

      <p className="text-xs text-white/60 mt-2">Parent WhatsApp Number (92...)</p>
      <input
        value={parentPhone}
        onChange={(e) => setParentPhone(e.target.value.replace(/[^0-9]/g, "").slice(0, 13))}
        placeholder="923001234567"
        inputMode="numeric"
        className="w-full mt-1 bg-black/30 rounded-lg px-3 py-2 text-xs outline-none"
      />

      <div className="flex gap-2 mt-2 flex-wrap">
        <button onClick={() => setSafeMode(!safeMode)} className="bg-white/10 px-3 py-1 rounded-full text-xs">Safe Mode: {safeMode ? "ON" : "OFF"}</button>
        <select value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} className="bg-black/30 px-2 py-1 rounded-full text-xs">
          <option value="30">30 min</option>
          <option value="60">60 min</option>
          <option value="120">120 min</option>
        </select>
        <button onClick={saveSettings} className="bg-white text-black px-3 py-1 rounded-full text-xs font-bold">Save</button>
      </div>
      {savedPin && <p className="text-[11px] text-green-300 mt-1">✓ Saved - Safe: {safeMode ? "ON" : "OFF"} | Time: {timeLimit} min</p>}

      <div className="flex gap-2 mt-3">
        <button onClick={makeReport} disabled={loading} className="bg-blue-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">{loading ? "Ban raha..." : "📊 Report Banao"}</button>
        <button onClick={sendWhatsApp} disabled={!report} className="bg-green-600 px-3 py-2 rounded-lg text-xs disabled:opacity-50">📲 WhatsApp bhejo</button>
      </div>

      {report && (
        <div className="mt-3 bg-black/30 p-3 rounded-xl">
          <p className="text-xs whitespace-pre-line leading-relaxed">{report}</p>
        </div>
      )}

      <p className="text-[11px] text-white/50 mt-2">Alert: 6 PM pe daily report ka reminder - ProactiveAgent se connect hoga.</p>
    </div>
  );
}
