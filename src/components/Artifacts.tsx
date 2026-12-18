// src/components/Artifacts.tsx
"use client";
import { useState, useEffect } from "react";
import { downloadText } from "@/lib/exportFile";

type Artifact = { id: number; type: string; title: string; body: string; date: string };

export default function Artifacts(props: any) {
  const [items, setItems] = useState<Artifact[]>([]);
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("aether_artifacts") || "[]")); } catch {}
  }, []);

  const save = (list: Artifact[]) => {
    setItems(list);
    try { localStorage.setItem("aether_artifacts", JSON.stringify(list)); } catch {}
  };

  const make = async (type: string) => {
    const source = props.lastAnswer || "";
    if (!source) { alert("First get an answer in chat, then make an artifact."); return; }
    setBusy(type);
    const prompts: any = {
      Notes: "Turn this into short clean study notes with headings and bullet points for Class 7:\n\n" + source,
      Flashcards: "Make 8 flashcards from this. Format each as Q: ... A: ... for Class 7:\n\n" + source,
      Test: "Make a 5 question MCQ test from this with 4 options each and answer key at end, Class 7:\n\n" + source,
      Summary: "Summarize this in 5 simple lines for Class 7:\n\n" + source,
      Diagram: "Make a simple text diagram or flow chart of this using arrows like A -> B -> C, with labels, for Class 7:\n\n" + source,
    };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompts[type], prompt: prompts[type], galaxyId: props.galaxyId || "tutor", student: props.student, studentClass: props.studentClass, mode: "chat" }),
      });
      const data = await res.json();
      const body = data.text || data.reply || data.answer || data.error || "No reply.";
      save([{ id: Date.now(), type, title: type + " - " + new Date().toLocaleDateString(), body, date: new Date().toISOString() }, ...items]);
    } catch { alert("AI API not connected yet."); }
    setBusy("");
  };

  const remove = (id: number) => save(items.filter((i) => i.id !== id));

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <p className="text-sm font-medium">Artifacts</p>
      <p className="text-xs text-white/50 mt-1">Turn the last answer into notes, flashcards, a test or a diagram. It stays saved.</p>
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
                <p className="text-sm text-white/80 whitespace-pre-wrap mt-2">{i.body}</p>
                <button onClick={() => downloadText(i.type + ".txt", i.body)} className="text-xs bg-white/10 px-2 py-1 rounded-full mt-2">Download</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
    }
