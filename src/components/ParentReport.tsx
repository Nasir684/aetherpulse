"use client";
import { useState, useEffect } from "react";
import { getActivity } from "@/lib/activity";
import { loadScores, weakTopics } from "@/lib/scoreStore";

const NUMBER_KEY = "aether_parent_whatsapp";

function cleanNumber(raw: string) {
  let n = raw.replace(/[^0-9]/g, "");
  if (n.startsWith("0")) n = "92" + n.slice(1);
  return n;
}

export default function ParentReport(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [report, setReport] = useState("");
  const [activity, setActivity] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [weak, setWeak] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [number, setNumber] = useState("");
  const [savedNumber, setSavedNumber] = useState("");
  const [numberMsg, setNumberMsg] = useState("");

  useEffect(() => {
    try {
      const n = localStorage.getItem(NUMBER_KEY) || "";
      setSavedNumber(n);
      setNumber(n);
    } catch {}
  }, []);

  const saveNumber = () => {
    const n = cleanNumber(number);
    if (n.length < 10) { setNumberMsg("Sahi number likho, maslan 03001234567"); return; }
    try { localStorage.setItem(NUMBER_KEY, n); } catch {}
    setSavedNumber(n);
    setNumber(n);
    setNumberMsg("Number save ho gaya: +" + n);
  };

  const removeNumber = () => {
    try { localStorage.removeItem(NUMBER_KEY); } catch {}
    setSavedNumber("");
    setNumber("");
    setNumberMsg("Number hata diya.");
  };

  const generate = async () => {
    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const act = getActivity(7);
      const sc = loadScores();
      const wk = weakTopics();
      setActivity(act);
      setScores(sc);
      setWeak(wk);
      const res = await fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student, studentClass, activity: act, scores: sc, weakTopics: wk }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.report) {
        setError(data?.error || "Could not generate report. Please try again.");
        setReport("");
        return;
      }
      setReport(data.report);
    } catch {
      setError("Could not generate report. Please check internet and try again.");
      setReport("");
    } finally {
      setLoading(false);
    }
  };

  const scored = activity.filter((a) => typeof a.score === "number" && a.total);
  const allScored = [
    ...scored.map((a) => ({ score: a.score, total: a.total })),
    ...scores.map((s) => ({ score: s.score, total: s.total })),
  ];
  const avg = allScored.length
    ? Math.round(allScored.reduce((s, a) => s + (a.score / a.total) * 100, 0) / allScored.length)
    : null;
  const topics = Array.from(new Set([
    ...activity.map((a) => a.topic).filter(Boolean),
    ...scores.map((s) => s.title).filter(Boolean),
  ]));

  const sendWhatsApp = () => {
    if (!report) return;
    const text = `*Parent Report - ${student}*\n${studentClass} | This Week\n\n${report}`;
    const target = savedNumber ? `https://wa.me/${savedNumber}` : "https://wa.me/";
    window.open(`${target}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const copyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(`Parent Report - ${student}\n${studentClass} | This Week\n\n${report}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Copy failed. Long press report text to copy.");
    }
  };

  const renderLine = (line: string, i: number) => {
    const clean = line.replace(/\*\*/g, "").trim();
    if (!clean) return null;
    const isHeading =
      clean.endsWith(":") ||
      /^(summary|strengths?|needs improvement|weak areas?|next week|recommendation|progress|overall)/i.test(clean);
    if (isHeading) {
      return (
        <p key={i} className="text-[11px] font-bold tracking-widest uppercase text-violet-300 mt-4 first:mt-0">
          {clean.replace(/:$/, "")}
        </p>
      );
    }
    if (/^[-•*]\s/.test(clean)) {
      return (
        <div key={i} className="flex gap-2 mt-1.5">
          <span className="text-violet-400 mt-0.5">•</span>
          <p className="text-sm leading-relaxed text-white/85">{clean.replace(/^[-•*]\s/, "")}</p>
        </div>
      );
    }
    return (
      <p key={i} className="text-sm leading-relaxed text-white/85 mt-1.5">
        {clean}
      </p>
    );
  };

  const numberBox = (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mt-3">
      <p className="text-sm font-semibold">Parent WhatsApp Number</p>
      <p className="text-xs text-white/50 mt-0.5">Report seedha is number par jaye gi.</p>
      <div className="flex gap-2 mt-3">
        <input
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="03001234567"
          inputMode="tel"
          className="flex-1 bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none min-w-0"
        />
        <button onClick={saveNumber} className="bg-emerald-600 px-4 py-2.5 rounded-full text-xs font-medium shrink-0">Save</button>
        {savedNumber && (
          <button onClick={removeNumber} className="bg-red-600/20 text-red-300 px-3 py-2.5 rounded-full text-xs shrink-0">Hatao</button>
        )}
      </div>
      {numberMsg && <p className="text-[11px] text-emerald-300 mt-2">{numberMsg}</p>}
      {savedNumber && !numberMsg && <p className="text-[11px] text-white/40 mt-2">Save shuda: +{savedNumber}</p>}
    </div>
  );

  if (!show) {
    return (
      <div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold">Parent Report</p>
              <p className="text-xs text-white/50 mt-0.5">Weekly progress for parents.</p>
            </div>
            <button onClick={() => { setShow(true); generate(); }} className="bg-violet-600 px-4 py-2 rounded-full text-xs font-medium">Open</button>
          </div>
        </div>
        {numberBox}
      </div>
    );
  }

  return (
    <div>
      <div className="bg-[#12141f] border border-white/10 rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 to-indigo-700 px-4 py-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">
                {student.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-[10px] tracking-widest uppercase text-white/70">Weekly Parent Report</p>
                <p className="text-base font-bold leading-tight">{student}</p>
                <p className="text-xs text-white/70">{studentClass} · This Week</p>
              </div>
            </div>
            <button onClick={() => setShow(false)} className="bg-black/25 px-2.5 py-1 rounded-full text-xs">Close</button>
          </div>
        </div>

        {(activity.length > 0 || scores.length > 0) && (
          <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10">
            <div className="py-3 text-center">
              <p className="text-lg font-bold">{activity.length + scores.length}</p>
              <p className="text-[10px] tracking-wide uppercase text-white/45">Activities</p>
            </div>
            <div className="py-3 text-center">
              <p className="text-lg font-bold">{avg !== null ? `${avg}%` : "-"}</p>
              <p className="text-[10px] tracking-wide uppercase text-white/45">Avg Score</p>
            </div>
            <div className="py-3 text-center">
              <p className="text-lg font-bold">{topics.length}</p>
              <p className="text-[10px] tracking-wide uppercase text-white/45">Topics</p>
            </div>
          </div>
        )}

        <div className="p-4">
          {loading ? (
            <div className="py-8 text-center">
              <p className="text-sm text-white/60">Generating report...</p>
              <p className="text-xs text-white/35 mt-1">Analysing this week&apos;s activity</p>
            </div>
          ) : error ? (
            <div className="bg-red-600/15 border border-red-500/30 rounded-xl p-3 text-center">
              <p className="text-xs text-red-200">{error}</p>
            </div>
          ) : (
            <div>{report.split("\n").map(renderLine)}</div>
          )}

          {weak.length > 0 && !loading && (
            <div className="mt-4 pt-3 border-t border-white/10">
              <p className="text-[11px] font-bold tracking-widest uppercase text-violet-300">Kamzor sawal</p>
              {weak.map((w, i) => (
                <div key={i} className="flex gap-2 mt-1.5">
                  <span className="text-violet-400 mt-0.5">•</span>
                  <p className="text-sm leading-relaxed text-white/85">{w}</p>
                </div>
              ))}
            </div>
          )}

          {topics.length > 0 && !loading && (
            <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-white/10">
              {topics.map((t: string) => (
                <span key={t} className="text-[11px] bg-white/10 border border-white/10 px-2.5 py-1 rounded-full text-white/70">{t}</span>
              ))}
            </div>
          )}

          {report && !loading && (
            <div className="flex gap-2 mt-4">
              <button onClick={sendWhatsApp} className="flex-1 bg-green-600 py-3 rounded-xl text-sm font-semibold">
                {savedNumber ? "Parent ko WhatsApp bhejo" : "Send on WhatsApp"}
              </button>
              <button onClick={copyReport} className="flex-1 bg-white/10 py-3 rounded-xl text-sm font-medium">
                {copied ? "Copied ✓" : "Copy Report"}
              </button>
            </div>
          )}

          <button onClick={generate} disabled={loading} className="w-full mt-2 bg-violet-600/15 border border-violet-500/30 text-violet-200 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">
            {loading ? "Generating..." : "Refresh Report"}
          </button>

          <p className="text-center text-[10px] text-white/30 mt-3">Generated by Aether Tutor</p>
        </div>
      </div>
      {numberBox}
    </div>
  );
}
