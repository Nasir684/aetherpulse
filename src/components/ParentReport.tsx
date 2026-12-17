// src/components/ParentReport.tsx
"use client";
import { useState } from "react";

export default function ParentReport(props: any) {
  const student = props?.student || "Student";
  const studentClass = props?.studentClass || "Class 7";
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student, studentClass }),
      });
      const data = await res.json();
      setReport(data.report || data.text || "No activity this week yet. Encourage your child to ask 1 question daily.");
    } catch {
      setReport("No activity this week yet. Encourage your child to ask 1 question daily.");
    }
    setLoading(false);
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
      ) : (
        <div className="mt-3 bg-black/30 rounded-xl p-3 whitespace-pre-wrap text-sm leading-relaxed">{report}</div>
      )}

      <button onClick={generate} disabled={loading} className="w-full mt-3 bg-violet-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40">{loading ? "Generating..." : "Refresh Report"}</button>
    </div>
  );
}
