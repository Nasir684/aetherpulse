"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { galaxies, messages, hydrate, hydrated, sendMessage, createMission, deleteGalaxy } = useAether();
  const [text, setText] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    hydrate();
    const pending = localStorage.getItem(`aether_pending_${id}`);
    if (pending) {
      localStorage.removeItem(`aether_pending_${id}`);
      setTimeout(async () => { await sendMessage(id, pending, "chat"); }, 600);
    }
  }, []);

  const galaxy = galaxies.find(g => g.id === id);
  const msgs = messages.filter(m => m.galaxyId === id).sort((a,b)=> new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const visibleMsgs = showAll ? msgs : msgs.slice(-10);

  useEffect(() => {
    setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 150);
  }, [msgs.length, hydrated, showAll]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const t = text; setText("");
    await sendMessage(id, t, "chat");
  };

  const copyText = async (content: string, msgId: string) => {
    try { await navigator.clipboard.writeText(content); } catch {
      const ta = document.createElement("textarea"); ta.value = content; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    setCopiedId(msgId); setTimeout(() => setCopiedId(null), 1500);
  };

  if (!hydrated) return <div className="min-h-screen bg-[#080b12] text-white p-6">Loading...</div>;
  if (!galaxy) return <div className="min-h-screen bg-[#080b12] text-white p-6">Not found. <Link href="/" className="text-violet-400">Home</Link></div>;

  return (
    <div className="min-h-screen bg-[#080b12] text-white flex flex-col w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-3 p-3 sm:p-4 border-b border-white/10 sticky top-0 bg-[#080b12] z-10">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img src="/icon-512.png" alt="AetherPulse" className="w-7 h-7 rounded-full object-cover" />
          <span className="text-white/60">←</span>
        </Link>
        <div className="flex-1 min-w-0"><div className="font-semibold truncate text-sm sm:text-base">{galaxy.icon} {galaxy.name}</div><div className="text-xs text-white/40">{msgs.length} messages</div></div>
        <button onClick={() => { if(confirm("Delete this galaxy?")){ deleteGalaxy(id); router.push("/"); } }} className="text-xs text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full shrink-0">Delete</button>
      </div>

      <div ref={scrollRef} className="flex-1 p-3 sm:p-4 space-y-3 overflow-y-auto pb-24">
        {msgs.length === 0 && <div className="text-center text-white/40 text-sm py-10">Ask anything to begin.</div>}
        {msgs.length > 10 && !showAll && <button onClick={() => setShowAll(true)} className="w-full text-xs text-violet-300 bg-white/5 py-2.5 rounded-full">Load {msgs.length - 10} older messages</button>}
        {visibleMsgs.map(m => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[88%] sm:max-w-[85%] rounded-2xl px-3 sm:px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-violet-600 text-white" : "bg-white/5 border border-white/10"}`}>
              <div className="whitespace-pre-wrap break-words">{m.content}</div>
              {m.role === "assistant" && (
                <div className="flex gap-3 mt-2">
                  <button onClick={() => copyText(m.content, m.id)} className="text-[11px] text-white/40 hover:text-white">{copiedId === m.id ? "Copied" : "Copy"}</button>
                  <button onClick={() => createMission(id, `Follow up: ${m.content.slice(0, 60)}`)} className="text-[11px] text-white/40 hover:text-white">Save as Mission</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#080b12]/95 backdrop-blur border-t border-white/10 p-3">
        <div className="max-w-3xl mx-auto flex gap-2 px-1">
          <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleSend(); }} placeholder="Ask anything..." className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30" />
          <button onClick={handleSend} className="bg-violet-600 px-4 sm:px-5 rounded-full text-sm shrink-0">Send</button>
        </div>
      </div>
    </div>
  );
            }
