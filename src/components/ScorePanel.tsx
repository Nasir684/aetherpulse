"use client";
import { loadScores, weakTopics } from "@/lib/scoreStore";

export default function ScorePanel({ onPractice }: { onPractice?: (t: string) => void }) {
  const scores = loadScores();
  const weak = weakTopics();
  const avg = scores.length
    ? Math.round((scores.reduce((a, s) => a + s.score / s.total, 0) / scores.length) * 100)
    : 0;

  return (
    <div className="bg-white/10 rounded-2xl p-4 text-sm">
      <p className="font-medium">Test Scores</p>
      {scores.length === 0 ? (
        <p className="text-white/50 mt-2">Abhi koi test nahi diya. Chat me likho: MCQ test do</p>
      ) : (
        <div>
          <p className="text-white/60 mt-1">{scores.length} test, average {avg}%</p>
          <div className="mt-3 space-y-2">
            {scores.slice(0, 10).map((s, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
                <span className="flex-1">{s.title}</span>
                <span className="text-white/40 text-xs">{new Date(s.date).toLocaleDateString()}</span>
                <span className={s.score === s.total ? "text-emerald-300 font-medium" : "font-medium"}>{s.score}/{s.total}</span>
              </div>
            ))}
          </div>
          {weak.length > 0 && (
            <div className="mt-4">
              <p className="text-violet-300 font-medium">Kamzor sawal</p>
              {weak.map((w, i) => (
                <p key={i} className="text-white/70 mt-1">• {w}</p>
              ))}
              <button
                onClick={() => onPractice?.("MCQ test do in kamzor sawalon par, asan sawal banana: " + weak.join(" ; "))}
                className="mt-4 bg-white text-black text-xs font-medium px-4 py-2 rounded-full"
              >
                Kamzor sawalon ki practice karo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
