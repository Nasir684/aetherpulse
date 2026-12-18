// src/components/ParentReport.tsx
"use client";
import { useState } from "react";
import { getActivity } from "@/lib/activity";

export default function ParentReport(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const activity = getActivity(7);
      const res = await fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student, studentClass, activity }),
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

  const sendWhatsApp = () => {
    if (!report) return;
    const text = `Parent Report - ${student} (${studentClass})\n\n${report}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const copyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(`Parent Report - ${student} (${studentClass})\n\n${report}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Copy failed. Long press report text to copy.");
    }
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Parent Report</p>
          <button onClick={() => { setShow(true); generate(); }} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Weekly progress for parents.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Parent Report - {student}</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <p className="text-xs text-white/50 mt-1">{studentClass} | This Week</p>

      {loading ? (
        <p className="text-xs text-white/50 mt-3">Generating report...</p>
      ) : error ? (
        <div className="mt-3 bg-red-600/20 border border-red-500/30 rounded-xl p-3 text-center">
          <p className="text-xs text-red-200">{error}</p>
        </div>
      ) : (
        <div className="mt-3 bg-black/30 rounded-xl p-3 whitespace-pre-wrap text-sm leading-relaxed">{report}</div>
      )}

      {report && !loading && (
        <div className="flex gap-2 mt-3">
          <button onClick={sendWhatsApp} className="flex-1 bg-green-600 py-2.5 rounded-xl text-sm font-medium">
            Send on WhatsApp
          </button>
          <button onClick={copyReport} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm font-medium">
            {copied ? "Copied" : "Copy Report"}
          </button>
        </div>
      )}

      <button onClick={generate} disabled={loading} className="w-full mt-2 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">
        {loading ? "Generating..." : "Refresh Report"}
      </button>
    </div>
  );
}
