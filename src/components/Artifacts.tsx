"use client";
import { useState, useEffect } from "react";
import { downloadText } from "@/lib/exportFile";

type Artifact = { id: number; type: string; title: string; body: string; date: string; galaxy?: string };

export default function Artifacts(props: any) {
  const galaxyId = props.galaxyId || "tutor";
  const storageKey = "aether_artifacts_" + galaxyId;
  const [items, setItems] = useState<Artifact[]>([]);
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [topic, setTopic] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const own = JSON.parse(localStorage.getItem(storageKey) || "[]");
      setItems(Array.isArray(own) ? own : []);
    } catch { setItems([]); }
  }, [storageKey]);

  const save = (list: Artifact[]) => {
    const capped = list.slice(0, 30);
    setItems(capped);
    try { localStorage.setItem(storageKey, JSON.stringify(capped)); } catch {}
  };

  const make = async (type: string) => {
    const source = topic.trim()
      ? "Topic: " + topic.trim()
      : props.lastAnswer || "";
    if (!source) { alert("Type a topic, or first get an answer in chat."); return; }
    setBusy(type);
    const cls = props.studentClass ? "Class " + props.studentClass : "school";
    const rule = "\n\nUse ONLY the material above. Do not mention templates, blogs, prompts, or how questions should be written.";
    const prompts: any = {
      Notes: "Turn this into short clean study notes with headings and bullet points for " + cls + ":\n\n" + source + rule,
      Flashcards: "Make 8 flashcards from this for " + cls + ". Use ONLY this format, nothing else:\nQ: question\nA: answer\n\nMaterial:\n" + source + rule,
      Test: "Make a 5 question MCQ test from this with 4 options each for " + cls + ". After all questions write a line containing only ---ANSWER KEY--- then answers like 1-B, 2-A:\n\n" + source + rule,
      Summary: "Summarize this in 5 simple lines for " + cls + ":\n\n" + source + rule,
      Diagram: "Make a simple text diagram or flow chart of this using arrows like A -> B -> C, with labels, for " + cls + ":\n\n" + source + rule,
    };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompts[type], prompt: prompts[type], galaxyId, student: props.student, studentClass: props.studentClass, mode: "chat" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      const body = data.text || data.reply || data.answer || "No reply.";
      const title = topic.trim() || source.replace(/\s+/g, " ").slice(0, 40);
      save([{ id: Date.now(), type, title, body, date: new Date().toISOString(), galaxy: galaxyId }, ...items]);
    } catch { alert("Could not make artifact. Check internet and try again."); }
    setBusy("");
  };

  const remove = (id: number) => save(items.filter((i) => i.id !== id));

  const renderBody = (i: Artifact) => {
    if (i.type === "Test" && i.body.includes("---ANSWER KEY---")) {
      const [q, key] = i.body.split("---ANSWER KEY---");
      return (
        <div>
          <p className="text-sm text-white/80 whitespace-pre-wrap mt-2">{q.trim()}</p>
          {revealed[i.id]
            ? <p className="text-sm text-emerald-300 whitespace-pre-wrap mt-3">{key.trim()}</p>
            : <button onClick={() => setRevealed({ ...revealed, [i.id]: true })} className="bg-emerald-600 px-3 py-1.5 rounded-full text-xs mt-3">Show answer key</button>}
        </div>
      );
    }
    if (i.type === "Flashcards") {
      const pairs: { q: string; a: string }[] = [];
      const re = /Q:\s*([\s\S]*?)\nA:\s*([\s\S]*?)(?=\nQ:|$)/g;
      let m;
      while ((m = re.exec(i.body)) !== null) pairs.push({ q: m[1].trim(), a: m[2].trim() });
      if (pairs.length) return (
        <div className="space-y-2 mt-2">
          {pairs.map((c, idx) => {
            const k = i.id + "-" + idx;
            return (
              <button key={k} onClick={() => setRevealed({ ...revealed, [k]: !revealed[k] })} className="w-full text-left bg-white/10 rounded-xl p-3">
                <p className="text-sm">{c.q}</p>
                {revealed[k]
                  ? <p className="text-sm text-emerald-300 mt-2">{c.a}</p>
                  : <p className="text-[11px] text-white/40 mt-2">Tap to reveal answer</p>}
              </button>
            );
          })}
        </div>
      );
    }
    return <p className="text-sm text-white/80 whitespace-pre-wrap mt-2">{i.body}</p>;
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Artifacts</p>
      <p className="text-xs text-white/50 mt-1">Type a topic, or leave empty to use last chat answer.</p>
      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic, e.g. Photosynthesis" className="w-full bg-white/10 rounded-full px-4 py-2.5 text-sm outline-none mt-3" />
      {!topic.trim() && props.lastAnswer && (
        <p className="text-[11px] text-amber-200 mt-2">Source will be last answer: {String(props.lastAnswer).replace(/\s+/g, " ").slice(0, 90)}...</p>
      )}
      <div className="flex gap-2 mt-3 flex-wrap">
        {["Notes", "Flashcards", "Test", "Summary", "Diagram"].map((t) => (
          <button key={t} onClick={() => make(t)} disabled={!!busy} className="bg-violet-600 px-3 py-2 rounded-full text-xs font-medium disabled:opacity-50">
            {busy === t ? "Making..." : "+ " + t}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {items.length === 0 && <p className="text-xs text-white/40">No artifacts yet.</p>}
        {items.map((i) => (
          <div key={i.id} className="bg-white/5 rounded-xl p-3">
            <div className="flex justify-between items-center">
              <button onClick={() => setOpen(open === i.id ? null : i.id)} className="text-sm text-left">{i.type} - {i.title}</button>
              <button onClick={() => remove(i.id)} className="text-xs bg-red-600/20 text-red-300 px-2 py-1 rounded-full shrink-0 ml-2">Delete</button>
            </div>
            {open === i.id && (
              <div>
                {renderBody(i)}
                <button onClick={() => downloadText(i.type + ".txt", i.body)} className="text-xs bg-white/10 px-2 py-1 rounded-full mt-2">Download</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
