// src/components/ProTools.tsx
"use client";
import { useState } from "react";

const TOOLS = [
  { id: "content", mode: "pro-content", label: "Content Pipeline", ph: "Topic: AI in education", prompt: (t: string) => "Make a full content pack on: " + t + "\n1) 5 hooks 2) 60 second video script with timestamps 3) caption 4) hashtags, each starting with # 5) thumbnail text, maximum 4 words. Do not call AetherPulse a private personal agent. Call it an AI tutor." },
  { id: "research", mode: "deep-research", label: "Research Brief", ph: "Research topic", prompt: (t: string) => "Deep research brief on: " + t + "\nSections: Summary, Key facts with numbers where web facts give them, Different views, Sources to check with links only from web facts provided, My next step. Be honest where unsure. Do not invent numbers or links." },
  { id: "news", mode: "pro-news", label: "News Brief", ph: "Topic, or leave empty", prompt: (t: string) => "News brief: " + (t || "today's important Pakistan and world news") + "\nUse only web facts provided. Output: Headline, What Happened, Why It Matters, Confirmed, Not Confirmed. Short, direct. If no web facts are provided, say clearly: I could not verify latest news right now. Do not invent news. End with Sources, only links provided." },
  { id: "idea", mode: "pro-idea", label: "Idea Collision", ph: "Write two ideas: physics + education", prompt: (t: string) => "Collide these ideas like particles and birth 5 new product or concept ideas: " + t + "\nEach: name, what it does, who pays, first step." },
  { id: "business", mode: "pro-business", label: "Business Plan", ph: "Business idea", prompt: (t: string) => "Practical business plan for: " + t + "\nCustomer, offer, price, how to get the first 10 customers, 30 day plan, risks. Do not invent trials, discounts, or offers not stated. Risks must include payment method, customer trust, and cost to serve, where relevant." },
  { id: "cv", mode: "pro-cv", label: "CV / Letter", ph: "Write your details", prompt: (t: string) => "Make a professional CV and cover letter from these details: " + t + "\nUse placeholders for missing phone, email, school, degree. Do not invent qualifications. If you assume location or languages, mark them clearly as assumed, to confirm. Do not call AetherPulse a private personal agent. Call it an AI tutor." },
  { id: "meeting", mode: "pro-meeting", label: "Meeting Notes", ph: "Paste notes", prompt: (t: string) => "Turn these notes into: Summary, Decisions, Risks and Concerns, Action Items with owner and date:\n" + t },
  { id: "code", mode: "coding", label: "Code Review", ph: "Paste code", prompt: (t: string) => "Review this code: bugs, security, performance, then the fixed version:\n" + t },
];

export default function ProTools(props: any) {
  const [tool, setTool] = useState(() => TOOLS.find((t) => t.id === props.initialTool) || TOOLS[0]);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    if (busy) return;
    if (!input.trim() && tool.id !== "news") { setOutput("Write something first."); return; }
    setBusy(true);
    setCopied(false);
    setOutput("Working...");
    const prompt = tool.prompt(input.trim());
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          prompt,
          rawMessage: input.trim() || "Pakistan and world news today",
          galaxyId: props.galaxyId,
          student: "Nasir Khan",
          studentClass: "Adult Pro",
          mode: tool.mode,
          proMode: true,
          instruction: "You are Aether Pro for Nasir Khan, founder and teacher. Never call user Student. No kid tone. Never call AetherPulse a private personal agent.",
        }),
      });
      const data = await res.json();
      const body = data.text || data.reply || data.answer || "";
      if (!body) { setOutput(data.error || "No reply."); setBusy(false); return; }
      setOutput(body);
      const items = JSON.parse(localStorage.getItem("aether_artifacts") || "[]");
      items.unshift({ id: Date.now(), type: tool.label, title: input.slice(0, 50) || tool.label, body, date: new Date().toISOString() });
      localStorage.setItem("aether_artifacts", JSON.stringify(items));
    } catch { setOutput("AI API not connected yet."); }
    setBusy(false);
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(output); setCopied(true); } catch {}
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Pro Tools</p>
      <p className="text-xs text-white/50 mt-1">The result will be saved in Artifacts automatically.</p>
      <div className="flex gap-2 mt-3 flex-wrap">
        {TOOLS.map((t) => (
          <button key={t.id} onClick={() => setTool(t)} className={tool.id === t.id ? "text-[11px] bg-violet-600 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}>{t.label}</button>
        ))}
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={tool.ph} rows={3} className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-sm outline-none mt-3" />
      <button onClick={run} disabled={busy} className="w-full bg-violet-600 py-2.5 rounded-xl text-sm font-medium mt-2 disabled:opacity-50">{busy ? "Working..." : "Run " + tool.label}</button>
      {output && (
        <div className="mt-3">
          <p className="text-sm text-white/80 whitespace-pre-wrap bg-white/5 rounded-xl p-3 max-h-96 overflow-y-auto">{output}</p>
          {output !== "Working..." && <button onClick={copy} className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full mt-2">{copied ? "Copied" : "Copy"}</button>}
        </div>
      )}
    </div>
  );
}
