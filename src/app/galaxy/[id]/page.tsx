"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { galaxies, messages, hydrate, hydrated, sendMessage, pinMessage, addMemory, addMission, deleteGalaxy } = useAether();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"chat"|"blackhole">("blackhole");
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [wakeOn, setWakeOn] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const recogRef = useRef<any>(null);
  const wakeRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    hydrate();
    const pending = localStorage.getItem(`aether_pending_${id}`);
    if (pending) {
      localStorage.removeItem(`aether_pending_${id}`);
      setTimeout(async () => { await sendMessage(id, pending, "chat"); }, 600);
    }
    return () => { try { wakeRef.current?.stop(); } catch {} };
  },[]);

  const galaxy = galaxies.find(g=>g.id===id);
  const msgs = messages.filter(m=>m.galaxyId===id).sort((a,b)=> new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const visibleMsgs = showAll ? msgs : msgs.slice(-10);

  useEffect(() => {
    setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 150);
  }, [msgs.length, hydrated, showAll]);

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

  // HEY AETHER - Wake Word
  const toggleWakeWord = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); return; }
    if (wakeOn) {
      try { wakeRef.current?.stop(); } catch {}
      setWakeOn(false);
      setListening(false);
      return;
    }
    const rec = new SR();
    wakeRef.current = rec;
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results).map((r: any) => r[0].transcript).join(" ").toLowerCase();
      if (transcript.includes("hey aether")) {
        const idx = transcript.lastIndexOf("hey aether");
        const command = transcript.slice(idx + "hey aether".length).trim();
        if (command.length > 3) {
          setSending(true);
          sendMessage(id, command, mode).then(() => setSending(false));
        } else {
          setListening(true);
          setTimeout(() => setListening(false), 5000);
        }
      }
    };
    rec.onerror = () => {};
    rec.onend = () => {
      // Keep listening if still ON
      if (wakeRef.current === rec) {
        try { rec.start(); } catch {}
      }
    };
    rec.start();
    setWakeOn(true);
  };

  const copyText = async (content: string, msgId: string) => {
    try { await navigator.clipboard.writeText(content); } catch {
      const ta = document.createElement("textarea"); ta.value = content; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    setCopiedId(msgId); setTimeout(() => setCopiedId(null), 1500);
  };

  const exportChat = () => {
    const lines = msgs.map(x=>`${x.role==="user"?"YOU":"AI"}: ${x.text}`).join("\n\n---\n\n");
    const blob = new Blob([`AetherPulse - ${galaxy.name}\nExported: ${new Date().toLocaleString()}\n\n${lines}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${galaxy.name}-chat.txt`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white w-full max-w-3xl mx-auto flex flex-col">
      <header className="p-3 sm:p-4 border-b border-white/10 sticky top-0 bg-[#080b12] z-10">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img src="/icon-512.png" alt="AetherPulse" className="w-7 h-7 rounded-full object-cover" />
            <span className="text-sm text-white/50">← All Galaxies</span>
          </Link>
          <button onClick={() => { if(confirm("Delete this galaxy?")){ deleteGalaxy(id); router.push("/"); } }} className="ml-auto text-xs text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full shrink-0">Delete</button>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold mt-2 truncate">{galaxy.icon} {galaxy.name}</h1>
        <p className="text-sm text-white/60 truncate">{galaxy.summary || "Tell me what you're working on here."}</p>
        <button onClick={exportChat} className="text-xs bg-white/10 px-3 py-1.5 rounded-full mt-2">Export Chat (.txt)</button>
      </header>

      <div ref={scrollRef} className="flex-1 p-3 sm:p-4 space-y-3 overflow-y-auto pb-36">
        {msgs.length===0 && <div className="bg-white/5 rounded-xl p-4 text-sm text-white/70">Try: Paste a claim or article and tap Send in Black Hole mode.<br/>Example: “Is this headline reliable?”</div>}
        {msgs.length > 10 && !showAll && <button onClick={() => setShowAll(true)} className="w-full text-xs text-violet-300 bg-white/5 py-2.5 rounded-full">Load {msgs.length - 10} older messages</button>}
        {visibleMsgs.map(m=>(
          <div key={m.id} className={`rounded-2xl p-3 max-w-[92%] sm:max-w-[90%] ${m.role==="user"?"bg-violet-600 ml-auto":"bg-white/5"}`}>
            {m.source==="local" && m.role==="assistant" && <div className="text-[11px] text-amber-300 mb-1">Offline / Local — AI not connected</div>}
            {m.source==="ai" && <div className="text-[11px] text-emerald-300 mb-1">Source: AI</div>}
            <p className="text-sm whitespace-pre-wrap break-words">{m.text}</p>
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
              <div className="flex gap-2 mt-2 text-xs flex-wrap">
                <button onClick={()=>pinMessage(m.id)} className="bg-white/10 px-2 py-1 rounded">{m.pinned?"Pinned":"Pin"}</button>
                <button onClick={()=>addMemory("personal", m.text, id)} className="bg-white/10 px-2 py-1 rounded">Remember this</button>
                <button onClick={()=>addMission(m.text.slice(0,80), id, m.id)} className="bg-white/10 px-2 py-1 rounded">Make Mission</button>
                <button onClick={()=>copyText(m.text, m.id)} className="bg-white/10 px-2 py-1 rounded">{copiedId===m.id ? "Copied" : "Copy"}</button>
                <button onClick={async ()=>{
                  const shareText = `AetherPulse - ${galaxy.name}\n\n${m.text}`;
                  if (navigator.share) { try { await navigator.share({ title: "AetherPulse", text: shareText }); } catch {} }
                  else { await copyText(shareText, m.id); alert("Copied! Paste into WhatsApp."); }
                }} className="bg-violet-600 px-2 py-1 rounded">Share</button>
              </div>
            )}
          </div>
        ))}
        {sending && <div className="text-sm text-white/50">Black Hole is thinking...</div>}
        {listening && <div className="text-sm text-red-400">Listening... speak now</div>}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#080b12]/95 backdrop-blur border-t border-white/10 p-3">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2 mb-2 flex-wrap">
            <button onClick={()=>setMode("chat")} className={`px-3 py-1.5 rounded-full text-sm ${mode==="chat"?"bg-white text-black":"bg-white/10"}`}>Chat</button>
            <button onClick={()=>setMode("blackhole")} className={`px-3 py-1.5 rounded-full text-sm ${mode==="blackhole"?"bg-black text-white border border-violet-400":"bg-white/10"}`}>Black Hole — Truth Mode</button>
            <button onClick={toggleWakeWord} className={`px-3 py-1.5 rounded-full text-sm ${wakeOn ? "bg-violet-600 text-white" : "bg-white/10"}`}>{wakeOn ? "Hey Aether: ON" : "Hey Aether"}</button>
          </div>
          <div className="flex gap-2">
            <button onClick={toggleVoice} className={`px-3 rounded-lg text-xl shrink-0 ${listening ? "bg-red-600" : "bg-white/10"}`}>{listening ? "⏹️" : "🎤"}</button>
            <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter") send();}} placeholder={mode==="blackhole"?"Paste a claim to pressure for truth...":"Type a message..."} className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 outline-none text-sm" />
            <button onClick={send} disabled={sending} className="bg-violet-600 px-4 rounded-lg shrink-0">Send</button>
          </div>
          {wakeOn && <div className="text-xs text-violet-300 mt-2">Listening for “Hey Aether...” — just speak, no tap needed</div>}
        </div>
      </div>
    </div>
  );
                    }
