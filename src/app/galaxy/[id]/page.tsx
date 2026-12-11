"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import { useRealtimeVoice } from "@/hooks/useRealtimeVoice";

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
  const [zoom, setZoom] = useState(0);
  const [attached, setAttached] = useState<string | null>(null);
  const [voiceMode, setVoiceMode] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1);
  const [voiceLang, setVoiceLang] = useState<"en-US" | "ur-PK">("en-US");

  // REALTIME PRO
  const { connected: rtConnected, speaking: rtSpeaking, connect: rtConnect, disconnect: rtDisconnect, interrupt: rtInterrupt } = useRealtimeVoice(async (txt, role) => {
    if (role === "user" && txt.trim()) await sendMessage(id, txt, mode);
  });

  const recogRef = useRef<any>(null);
  const wakeRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const voiceModeRef = useRef(false);

  useEffect(()=>{
    hydrate();
    const pending = localStorage.getItem(`aether_pending_${id}`);
    if (pending) {
      localStorage.removeItem(`aether_pending_${id}`);
      setTimeout(async () => { await sendMessage(id, pending, "chat"); }, 600);
    }
    return () => { try { wakeRef.current?.stop(); } catch {}; try { window.speechSynthesis?.cancel(); } catch {} };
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
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); return; }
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

  const toggleWakeWord = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); return; }
    if (wakeOn) { try { wakeRef.current?.stop(); } catch {} setWakeOn(false); setListening(false); return; }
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
        if (command.length > 3) { setSending(true); sendMessage(id, command, mode).then(() => setSending(false)); }
        else { setListening(true); setTimeout(() => setListening(false), 5000); }
      }
    };
    rec.onerror = () => {};
    rec.onend = () => { if (wakeRef.current === rec) { try { rec.start(); } catch {} } };
    rec.start();
    setWakeOn(true);
  };

  const speakText = (txt: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = voiceLang; u.rate = voiceRate; u.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v => v.lang === voiceLang && v.name.includes("Google")) || voices.find(v => v.lang.startsWith(voiceLang.slice(0,2)));
    if (v) u.voice = v;
    u.onstart = () => setSpeaking(true);
    u.onend = () => { setSpeaking(false); if (voiceModeRef.current) setTimeout(() => startListeningLoop(), 300); };
    u.onerror = () => { setSpeaking(false); if (voiceModeRef.current) setTimeout(() => startListeningLoop(), 300); };
    window.speechSynthesis.speak(u);
  };

  const startListeningLoop = () => {
    if (!voiceModeRef.current) return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported. Use Chrome on Android."); setVoiceMode(false); voiceModeRef.current = false; return; }
    const rec = new SR();
    recogRef.current = rec;
    rec.lang = voiceLang; rec.continuous = false; rec.interimResults = false;
    rec.onresult = async (e: any) => {
      const spoken = e.results[0][0].transcript || "";
      if (!spoken.trim()) { startListeningLoop(); return; }
      if (spoken.toLowerCase().includes("stop") || spoken.includes("ruk") || spoken.includes("bas")) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
      setSending(true);
      await sendMessage(id, spoken, mode);
      setSending(false);
      const all = messages.filter(m=>m.galaxyId===id && m.role==="assistant");
      const last = all[all.length - 1];
      const toSpeak = last?.text || msgs.filter(m=>m.role==="assistant").slice(-1)[0]?.text;
      if (toSpeak) speakText(toSpeak.slice(0, 600));
      else startListeningLoop();
    };
    rec.onerror = () => { if (voiceModeRef.current) setTimeout(() => startListeningLoop(), 600); };
    rec.onend = () => {};
    try { rec.start(); setListening(true); } catch {}
  };

  const toggleProVoice = () => {
    if (voiceMode) {
      setVoiceMode(false); voiceModeRef.current = false;
      window.speechSynthesis.cancel(); setSpeaking(false); setListening(false);
      try { recogRef.current?.stop(); } catch {}
      return;
    }
    setVoiceMode(true); voiceModeRef.current = true;
    setTimeout(() => startListeningLoop(), 300);
  };

  const interruptAI = () => {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); if (voiceModeRef.current) startListeningLoop(); }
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
    <div className="min-h-screen bg-[#080b12] text-white w-full max-w-3xl mx-auto flex flex-col select-text">
      <header className="p-3 sm:p-4 border-b border-white/10 sticky top-0 bg-[#080b12] z-10">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img src="/icon-512.png" alt="AetherPulse" className="w-7 h-7 rounded-full object-cover" />
            <span className="text-sm text-white/50">← All Galaxies</span>
          </Link>
          <div className="ml-auto flex items-center gap-1 shrink-0">
            <button onClick={() => setZoom(z => Math.max(-2, z - 1))} className="w-7 h-7 bg-white/10 rounded-full text-xs">A-</button>
            <button onClick={() => setZoom(0)} className="text-[11px] px-1 text-white/50">{100 + zoom * 10}%</button>
            <button onClick={() => setZoom(z => Math.min(4, z + 1))} className="w-7 h-7 bg-white/10 rounded-full text-xs">A+</button>
            <button onClick={() => { if(confirm("Delete this galaxy?")){ deleteGalaxy(id); router.push("/"); } }} className="text-xs text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full ml-1">Delete</button>
          </div>
        </div>
        <h1 className="text-lg sm:text-xl font-bold mt-2 truncate select-text">{galaxy.name}</h1>
        <p className="text-xs text-white/60 truncate select-text">{galaxy.summary || "Tell me what you're working on here."}</p>
        <button onClick={exportChat} className="text-xs bg-white/10 px-3 py-1.5 rounded-full mt-2">Export Chat (.txt)</button>
      </header>

      <div ref={scrollRef} className="flex-1 p-3 sm:p-4 space-y-3 overflow-y-auto pb-52 select-text" style={{ fontSize: `${13 + zoom * 2}px` }}>
        {msgs.length===0 && <div className="bg-white/5 rounded-xl p-4 text-xs text-white/70 select-text">Try Pro Voice: Tap Pro Voice and just talk.<br/>Example: “Hey Aether, is this headline reliable?”</div>}
        {msgs.length > 10 && !showAll && <button onClick={() => setShowAll(true)} className="w-full text-xs text-violet-300 bg-white/5 py-2.5 rounded-full">Load {msgs.length - 10} older messages</button>}
        {visibleMsgs.map(m=>(
          <div key={m.id} className={`rounded-2xl p-3 max-w-[92%] sm:max-w-[90%] ${m.role==="user"?"bg-violet-600 ml-auto":"bg-white/5"}`}>
            {m.source==="local" && m.role==="assistant" && <div className="text-[11px] text-amber-300 mb-1">Offline / Local — AI not connected</div>}
            {m.source==="ai" && <div className="text-[11px] text-emerald-300 mb-1">Source: AI</div>}
            <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words select-text" style={{ WebkitTouchCallout: "default", userSelect: "text" }}>{m.text}</p>
            {m.blackHole && (
              <div className="mt-3 text-xs space-y-2 border-t border-white/10 pt-2 select-text">
                <div><b>Claims:</b>{m.blackHole.claims.map((c,i)=>(<div key={i} className="text-white/80 select-text">• {c.claim} — <span className="text-white/50">Evidence: {c.evidence} • {c.sourceNote}</span></div>))}</div>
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
                <button onClick={() => speakText(m.text.slice(0, 600))} className="bg-white/10 px-2 py-1 rounded">🔊 Listen</button>
                <button onClick={async ()=>{
                  const shareText = `AetherPulse - ${galaxy.name}\n\n${m.text}`;
                  if (navigator.share) { try { await navigator.share({ title: "AetherPulse", text: shareText }); } catch {} }
                  else { await copyText(shareText, m.id); alert("Copied! Paste into WhatsApp."); }
                }} className="bg-violet-600 px-2 py-1 rounded">Share</button>
              </div>
            )}
          </div>
        ))}
        {sending && <div className="text-xs text-white/50">Black Hole is thinking...</div>}
        {listening && !voiceMode && <div className="text-xs text-red-400">Listening... speak now</div>}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#080b12]/95 backdrop-blur border-t border-white/10 p-3">
        <div className="max-w-3xl mx-auto">
          {attached && (
            <div className="flex items-center gap-2 pb-2">
              <span className="text-xs bg-violet-600/20 text-violet-200 px-3 py-1 rounded-full truncate">📎 {attached}</span>
              <button onClick={() => setAttached(null)} className="text-xs text-red-400">✕ Remove</button>
            </div>
          )}
          <div className="flex gap-2 mb-2 flex-wrap items-center">
            <button onClick={()=>setMode("chat")} className={`px-3 py-1.5 rounded-full text-xs ${mode==="chat"?"bg-white text-black":"bg-white/10"}`}>Chat</button>
            <button onClick={()=>setMode("blackhole")} className={`px-3 py-1.5 rounded-full text-xs ${mode==="blackhole"?"bg-black text-white border border-violet-400":"bg-white/10"}`}>Black Hole — Truth Mode</button>
            <button onClick={toggleWakeWord} className={`px-3 py-1.5 rounded-full text-xs ${wakeOn ? "bg-violet-600 text-white" : "bg-white/10"}`}>{wakeOn ? "Hey Aether: ON" : "Hey Aether"}</button>
          </div>

          <div className="flex gap-2 mb-2 flex-wrap items-center">
            <button onClick={toggleProVoice} className={`px-4 py-2 rounded-full text-xs font-medium ${voiceMode ? "bg-green-600 text-white" : "bg-white/10"}`}>{voiceMode ? "🟢 Pro Voice ON — Tap to Stop" : "🎙️ Pro Voice (Free)"}</button>
            {voiceMode && (
              <>
                <select value={voiceLang} onChange={e => setVoiceLang(e.target.value as any)} className="bg-white/10 rounded-full px-2 py-2 text-xs outline-none">
                  <option value="en-US">English</option>
                  <option value="ur-PK">Urdu</option>
                </select>
                <select value={voiceRate} onChange={e => setVoiceRate(Number(e.target.value))} className="bg-white/10 rounded-full px-2 py-2 text-xs outline-none">
                  <option value={0.8}>Slow</option>
                  <option value={1}>Normal</option>
                  <option value={1.25}>Fast</option>
                </select>
                {speaking && <button onClick={interruptAI} className="px-3 py-2 rounded-full text-xs bg-red-600">⏹️ Interrupt AI</button>}
              </>
            )}
            {!rtConnected ? (
              <button onClick={rtConnect} className="px-3 py-2 rounded-full text-xs bg-gradient-to-r from-violet-600 to-fuchsia-600 font-medium">⚡ Realtime Pro — Connect</button>
            ) : (
              <div className="flex gap-2 items-center flex-wrap">
                <span className="text-xs text-fuchsia-300">⚡ Realtime Live {rtSpeaking ? "🔊 Speaking..." : "🎤 Listening..."}</span>
                {rtSpeaking && <button onClick={rtInterrupt} className="px-3 py-1.5 rounded-full text-xs bg-red-600">Interrupt</button>}
                <button onClick={rtDisconnect} className="px-3 py-1.5 rounded-full text-xs bg-white/10">Disconnect</button>
              </div>
            )}
          </div>

          <div className="flex gap-2 items-center">
            <button onClick={toggleVoice} className={`w-11 h-11 rounded-full shrink-0 text-lg ${listening && !voiceMode ? "bg-red-600" : "bg-white/10"}`}>{listening && !voiceMode ? "⏹️" : "🎤"}</button>
            <ChatInput value={text} onChange={setText} onSend={send} placeholder={mode==="blackhole"?"Paste a claim...":"Ask anything..."} buttonText="Send" onFile={(f) => { setAttached(f.name); setText(prev => prev ? prev + ` [Attached: ${f.name}]` : `[Attached: ${f.name}]`); }} />
          </div>
          {voiceMode && <div className="text-xs mt-2 text-green-300">{speaking ? "🔊 Aether is speaking... tap Interrupt to cut in" : sending ? "🧠 Thinking..." : "🎤 Listening... just speak"}</div>}
          {wakeOn && !voiceMode && <div className="text-xs text-violet-300 mt-2">Listening for “Hey Aether...” — just speak, no tap needed</div>}
        </div>
      </div>
    </div>
  );
        }
