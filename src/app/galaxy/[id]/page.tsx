"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const { galaxies, messages, hydrate, hydrated, sendMessage, pinMessage, addMemory, addMission } = useAether();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"chat"|"blackhole">("blackhole");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const recogRef = useRef<any>(null);
  useEffect(()=>{ hydrate(); },[]);

  const galaxy = galaxies.find(g=>g.id===id);
  const msgs = messages.filter(m=>m.galaxyId===id);
  if (!hydrated) return <div className="p-6 text-white">Loading...</div>;
  if (!galaxy) return <div className="p-6 text-white">Galaxy not found. <Link href="/" className="underline">Home</Link></div>;

  const send = async () => {
    if(!text.trim() || sending) return;
    const t = text; setText(""); setSending(true);
    await sendMessage(id, t, mode);
    setSending(false);
  };

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser. Use Chrome on Android."); return; }
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    const rec = new SR();
    recogRef.current = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e: any) => {
      const spoken = e.results[0][0].transcript;
      if (spoken) setText((prev) => (prev ? prev + " " + spoken : spoken));
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white max-w-3xl mx-auto flex flex-col">
      <header className="p-4 border-b border-white/10 sticky top-0 bg-[#080b12]">
        <Link href="/" className="text-sm text-white/50">← All Galaxies</Link>
        <h1 className="text-2xl font-bold mt-1">{galaxy.icon} {galaxy.name}</h1>
        <p className="text-sm text-white/60">{galaxy.summary || "Tell me what you're working on here."}</p>
      </header>

      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {msgs.length===0 && <div className="bg-white/5 rounded-xl p-4 text-sm text-white/70">Try: Paste a claim or article and tap Send in Black Hole mode.<br/>Example: “Is this headline reliable?”</div>}
        {msgs.map(m=>(
          <div key={m.id} className={`rounded-2xl p-3 max-w-[90%] ${m.role==="user"?"bg-violet-600 ml-auto":"bg-white/5"}`}>
            {m.source==="local" && m.role==="assistant" && <div className="text-[11px] text-amber-300 mb-1">⚠️ Offline / Local — AI not connected</div>}
            {m.source==="ai" && <div className="text-[11px] text-emerald-300 mb-1">● Source: AI</div>}
            <p className="text-sm whitespace-pre-wrap">{m.text}</p>
            {m.blackHole && (
              <div className="mt-3 text-sm space-y-2 border-t border-white/10 pt-2">
                <div><b>Claims:</b>{m.blackHole.claims.map((c,i)=>(<div key={i} className="text-white/80">• {c.claim} — <span className="text-white/50">Evidence: {c.evidence} • {c.sourceNote}</span></div>))}</div>
                <div><b>Confidence:</b> {m.blackHole.confidence}%</div>
                <div><b>Strongest counter-view:</b> {m.blackHole.counterView}</div>
                <div><b>What we don&apos;t know:</b> {m.blackHole.unknown}</div>
                <div><b>Next step:</b> {m.blackHole.nextStep}</div>
              </div>
            )}
            {m.role==="assistant" && (
              <div className="flex gap-2 mt-2 text-xs">
                <button onClick={()=>pinMessage(m.id)} className="bg-white/10 px-2 py-1 rounded">{m.pinned?"📌 Pinned":"📌 Pin"}</button>
                <button onClick={()=>addMemory("personal", m.text, id)} className="bg-white/10 px-2 py-1 rounded">Remember this</button>
                <button onClick={()=>addMission(m.text.slice(0,80), id, m.id)} className="bg-white/10 px-2 py-1 rounded">Make Mission</button>
              </div>
            )}
          </div>
        ))}
        {sending && <div className="text-sm text-white/50">Black Hole is thinking...</div>}
        {listening && <div className="text-sm text-red-400">🎤 Listening... speak now</div>}
      </div>

      <div className="p-3 border-t border-white/10 sticky bottom-0 bg-[#080b12]">
        <div className="flex gap-2 mb-2">
          <button onClick={()=>setMode("chat")} className={`px-3 py-1 rounded-full text-sm ${mode==="chat"?"bg-white text-black":"bg-white/10"}`}>Chat</button>
          <button onClick={()=>setMode("blackhole")} className={`px-3 py-1 rounded-full text-sm ${mode==="blackhole"?"bg-black text-white border border-violet-400":"bg-white/10"}`}>🕳️ Black Hole — Truth Mode</button>
        </div>
        <div className="flex gap-2">
          <button onClick={toggleVoice} className={`px-3 rounded-lg text-xl ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "⏹️" : "🎤"}</button>
          <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter") send();}} placeholder={mode==="blackhole"?"Paste a claim to pressure for truth...":"Type a message..."} className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none" />
          <button onClick={send} disabled={sending} className="bg-violet-600 px-4 rounded-lg">Send</button>
        </div>
        <p className="text-[11px] text-white/30 mt-1">Tap 🎤 to speak. Memory is only what you tell me.</p>
      </div>
    </div>
  );
}
