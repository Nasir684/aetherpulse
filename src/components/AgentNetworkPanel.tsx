"use client";

import { useEffect, useState } from "react";
import {
  loadAgentMessages,
  markAgentRead,
  parentAskTutor,
  sendAgentMessage,
  tutorReportForParent,
  type AgentMessage,
} from "@/lib/agentNetwork";

export default function AgentNetworkPanel({ student = "Student" }: { student?: string }) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [question, setQuestion] = useState("How is my child doing this week?");

  const refresh = () => setMessages(loadAgentMessages());

  useEffect(() => {
    refresh();
    markAgentRead("parent");
  }, []);

  const ask = () => {
    parentAskTutor(question, student);
    setQuestion("");
    refresh();
  };

  const weekly = () => {
    sendAgentMessage("tutor", tutorReportForParent(student));
    refresh();
  };

  const share = async (text: string) => {
    try {
      if (navigator.share) await navigator.share({ title: "Aether Tutor Report", text });
      else await navigator.clipboard.writeText(text);
    } catch {}
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🤖 Agent Network</p>
        <p className="text-xs text-white/60">Parent agent asks Tutor agent. Tutor agent replies with progress report.</p>
      </div>

      <div className="flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder="Parent question..."
          className="flex-1 min-w-0 bg-white/10 rounded-full px-3 py-2 text-xs outline-none"
        />
        <button onClick={ask} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold">Ask</button>
      </div>

      <button onClick={weekly} className="text-[11px] bg-white text-black px-3 py-1.5 rounded-full font-bold">
        Generate Weekly Report
      </button>

      <div className="space-y-2 max-h-[420px] overflow-y-auto">
        {messages.length === 0 && <p className="text-xs text-white/40">No agent messages yet.</p>}
        {messages.map((m) => (
          <div key={m.id} className={m.from === "parent" ? "bg-violet-600/20 rounded-xl p-3" : "bg-emerald-600/20 rounded-xl p-3"}>
            <p className="text-[11px] text-white/60 mb-1">
              {m.from === "parent" ? "👨‍👩‍👦 Parent Agent" : "🎓 Tutor Agent"} • {new Date(m.time).toLocaleString()}
            </p>
            <p className="text-xs whitespace-pre-wrap leading-relaxed">{m.text}</p>
            {m.from === "tutor" && (
              <button onClick={() => share(m.text)} className="mt-2 text-[11px] bg-white/10 px-3 py-1 rounded-full">
                Share / Copy Report
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
