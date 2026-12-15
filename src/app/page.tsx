"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import { cleanGalaxies } from "@/lib/cleanup";
import { galaxyCover, coverBySeed } from "@/lib/cloudinary";

export default function Home() {
  const { galaxies, messages, missions, memories, hydrate, hydrated, createGalaxy } = useAether();
  const [name, setName] = useState("");
  const [quickText, setQuickText] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [studentName, setStudentName] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_name") || "Nishaal" : "Nishaal");
  const [studentClass, setStudentClass] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_class") || "Class 1" : "Class 1");
  const [myMemory, setMyMemory] = useState("");
  const [hasPausedQuiz, setHasPausedQuiz] = useState(false);
  const router = useRouter();

  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<string>("");
  const [jobResult, setJobResult] = useState<string>("");

  // --- RESEND: Email to Parent ---
  const [parentEmail, setParentEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState("");

  async function sendReportByEmail() {
    if (!parentEmail.includes("@")) { setEmailStatus("Email likho pehle"); return; }
    if (!jobResult) { setEmailStatus("Pehle Report Banao"); return; }
    setEmailStatus("Sending...");
    const r = await fetch("/api/send-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: parentEmail, student: studentName, report: jobResult }),
    });
    const d = await r.json().catch(() => null);
    setEmailStatus(d?.ok ? "✅ Email sent to parent!" : "❌ Email fail - Resend key check karo");
  }

  async function startReport() {
    setJobStatus("pending");
    setJobResult("");
    setEmailStatus("");
    const res = await fetch("/api/jobs/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student: studentName, type: "weekly-report" }),
    });
    const data = await res.json();
    if (!data.jobId) { setJobStatus("failed"); return; }
    setJobId(data.jobId);
    checkAgain(data.jobId);
  }

  async function checkAgain(id: string) {
    const r = await fetch(`/api/jobs/status?id=${id}`);
    const d = await r.json().catch(() => null);
    if (!d?.job) return;
    setJobStatus(d.job.status);
    if (d.job.status === "done") {
      setJobResult(d.job.result || "");
    } else if (d.job.status === "pending" || d.job.status === "working") {
      setTimeout(() => checkAgain(id), 10000);
    }
  }

  useEffect(() => { hydrate(); }, []);

  useEffect(() => {
    const load = async () => {
      if (!studentName) return;
      try {
        const mem = await fetch(`/api/memory?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        if (mem?.memory) setMyMemory(mem.memory);
        const q = await fetch(`/api/quiz?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        if (q?.quiz?.mcqQuiz?.length && Date.now() - (q.quiz.updatedAt || 0) < 7200000) setHasPausedQuiz(true);
        const v = await fetch(`/api/voice-quiz?student=${encodeURIComponent(studentName)}`).then(r => r.json()).catch(() => null);
        if (v?.quiz?.voiceQuiz?.length && Date.now() - (v.quiz.updatedAt || 0) < 7200000) setHasPausedQuiz(true);
      } catch {}
    };
    load();
  }, [studentName]);

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setDeferredPrompt(e); setShowInstall(true); };
    window.addEventListener("beforeinstallprompt", handler);
    if (window.matchMedia("(display-mode: standalone)").matches) setShowInstall(false);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) { alert("On iPhone: Tap Share → Add to Home Screen"); return; }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowInstall(false);
    setDeferredPrompt(null);
  };

  const showPopup = (id: string) => {
    setActiveTooltip(id);
    setTimeout(() => setActiveTooltip((cur) => (cur === id ? null : cur)), 2200);
  };

  if (!hydrated) return <div className="min-h-screen bg-[#080b12] text-white p-6">Loading...</div>;
  const openMissions = missions.filter(m => m.status === "open").length;
  const activeMemories = memories.filter(m=>m.active).length;

  const { active: cleanActiveGalaxies, archived: archivedGalaxies } = cleanGalaxies(galaxies);

  const startQuickChat = () => {
    if (!quickText.trim()) return;
    const text = quickText.trim();
    const lower = text.toLowerCase().trim();
    const junk = ["hi", "hello", "hey", "ok", "who", "who are you", "what", "hii", "hi there", "hello there"];
    if (junk.includes(lower) || text.length < 3) {
      setQuickText("");
      router.push(`/galaxy/tutor`);
      return;
    }
    const id = createGalaxy(text.slice(0, 30));
    try { localStorage.setItem(`aether_pending_${id}`, text); } catch {}
    setQuickText("");
    router.push(`/galaxy/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white select-text">
      <style>{`
        @keyframes twinkle { 0%,100% { opacity:1; transform:scale(1); filter:brightness(1); } 50% { opacity:0.6; transform:scale(0.92); filter:brightness(1.6); } }
        @keyframes shine { 0% { box-shadow:0 0 6px var(--glow); } 50% { box-shadow:0 0 14px var(--glow), 0 0 20px var(--glow); } 100% { box-shadow:0 0 6px var(--glow); } }
        .galaxy-star { animation: twinkle 2.8s ease-in-out infinite, shine 2.8s ease-in-out infinite; }
      `}</style>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <header className="pt-6 sm:pt-10 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/icon-512.png" alt="AetherPulse" className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover shrink-0" />
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold leading-none">AetherPulse</h1>
              <p className="text-white/50 text-xs sm:text-sm mt-1">Private thinking space</p>
            </div>
          </div>
          {showInstall && <button onClick={handleInstall} className="w-full sm:w-auto bg-white text-black px-4 py-2.5 rounded-full text-sm font-medium shrink-0">↓ Install App</button>}
        </header>

        <div className="flex flex-wrap gap-2 mb-4 items-center bg-white/5 border border-white/10 rounded-2xl p-3">
          <div className="flex-1 min-w-[160px]">
            <p className="text-[11px] text-white/50">Student</p>
            <p className="text-sm font-medium truncate">👋 Hi, {studentName} • {studentClass}</p>
            <p className="text-[11px] text-white/50 truncate">💭 My Memory: {myMemory ? myMemory.split("|").length + " facts from Redis" : "Empty - Say 'Remember: I like...' in Tutor"}</p>
          </div>
          <input value={studentName} onChange={e => { setStudentName(e.target.value); localStorage.setItem("aether_student_name", e.target.value); }} placeholder="Student name" className="bg-black/30 rounded-full px-3 py-2 text-xs outline-none w-[120px]" />
          <input value={studentClass} onChange={e => { setStudentClass(e.target.value); localStorage.setItem("aether_student_class", e.target.value); }} placeholder="Class" className="bg-black/30 rounded-full px-3 py-2 text-xs outline-none w-[90px]" />
          <Link href="/galaxy/tutor" className="bg-violet-600 px-4 py-2 rounded-full text-xs font-medium">Open Tutor →</Link>
        </div>

        <div className="mb-4 bg-white/5 border border-white/10 rounded-2xl p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium">📊 Weekly Report</p>
              <p className="text-[11px] text-white/50">Astra style - Background mein banega, aap chat karte raho</p>
            </div>
            <button onClick={startReport} disabled={jobStatus === "pending" || jobStatus === "working"} className="bg-emerald-500 text-black px-4 py-2 rounded-full text-xs font-medium disabled:opacity-50">
              {jobStatus === "pending" || jobStatus === "working" ? "⏳ Ban raha hai..." : "Report Banao"}
            </button>
          </div>
          {jobStatus === "pending" && <p className="text-xs text-amber-300 mt-2">⏳ Report ban raha hai... 2-5 min lagega. Page band bhi kar do to bhi ban jayega.</p>}
          {jobStatus === "working" && <p className="text-xs text-amber-300 mt-2">⚙️ Working... AI likh raha hai report.</p>}
          {jobStatus === "failed" && <p className="text-xs text-red-300 mt-2">❌ Fail ho gaya. Dobara try karo.</p>}
          {jobStatus === "done" && (
            <div className="mt-3 bg-[#0f1a12] border border-emerald-500/30 rounded-xl p-3">
              <p className="text-sm font-medium text-emerald-300">✅ Weekly Report Ready</p>
              <p className="text-xs text-white/80 mt-2 whitespace-pre-wrap leading-relaxed">{jobResult}</p>
              <div className="flex gap-2 mt-3">
                <input value={parentEmail} onChange={e => setParentEmail(e.target.value)} placeholder="Parent email" className="flex-1 min-w-0 bg-black/30 rounded-full px-3 py-2 text-xs outline-none" />
                <button onClick={sendReportByEmail} className="bg-white text-black px-4 py-2 rounded-full text-xs font-medium shrink-0">📧 Email to Parent</button>
              </div>
              {emailStatus && <p className="text-xs text-white/70 mt-2">{emailStatus}</p>}
            </div>
          )}
        </div>

        {hasPausedQuiz && (
          <div className="mb-4 bg-amber-500/20 border border-amber-400/40 rounded-xl p-3 text-xs flex justify-between items-center">
            <span>🔄 You have a paused Quiz in Redis - Continue in Tutor</span>
            <Link href="/galaxy/tutor" className="bg-amber-500 text-black px-3 py-1.5 rounded-full ml-2 shrink-0">Resume</Link>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <Link href="/pulse" className="flex-1 sm:flex-none text-center bg-violet-600 px-4 py-2.5 rounded-full text-sm">Daily Pulse</Link>
          <Link href="/memory" className="flex-1 sm:flex-none text-center bg-white/10 px-4 py-2.5 rounded-full text-sm">Memory ({activeMemories})</Link>
          <Link href="/missions" className="flex-1 sm:flex-none text-center bg-white/10 px-4 py-2.5 rounded-full text-sm">Missions ({openMissions})</Link>
        </div>

        <div className="max-w-2xl mx-auto w-full mb-8">
          <ChatInput value={quickText} onChange={setQuickText} onSend={startQuickChat} placeholder={`Ask anything, ${studentName}...`} buttonText="Ask" onFile={(f) => setQuickText(prev => prev ? prev + ` [Attached: ${f.name}]` : `[Attached: ${f.name}]`)} />
        </div>

        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-white/50">Galaxies ({cleanActiveGalaxies.length} active)</p>
          {archivedGalaxies.length > 0 && (
            <button onClick={() => setShowArchived(!showArchived)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">
              {showArchived ? "Hide Archived" : `Show Archived (${archivedGalaxies.length})`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-4 py-2">
          {cleanActiveGalaxies.map((g, i) => {
            const msgs = messages.filter(m=>m.galaxyId===g.id);
            const open = missions.filter(m=>m.galaxyId===g.id && m.status==="open").length;
            const color = g.color || "#7c3aed";
            const size = Math.min(26 + msgs.length * 1, 36);
            const isActive = activeTooltip === g.id;
            return (
              <div key={g.id} className="relative flex flex-col items-center min-w-0">
                <Link
                  href={`/galaxy/${g.id}`}
                  onMouseEnter={() => setActiveTooltip(g.id)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  onClick={(e) => {
                    if (!isActive) { e.preventDefault(); showPopup(g.id); }
                  }}
                  className="flex flex-col items-center min-w-0"
                >
                  <div className="galaxy-star rounded-full flex items-center justify-center hover:scale-110 active:scale-95 aspect-square" style={{ width: size, height: size, // @ts-ignore
                    "--glow": color, animationDelay: `${(i % 5) * 0.4}s`, background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 35%, #080b12 78%)`, border: `1px solid ${color}99`, fontSize: size * 0.45 }}>{g.icon}</div>
                  <div className="text-[8px] sm:text-[9px] text-white/50 mt-1.5 text-center truncate w-full px-0.5 select-text leading-none">{g.name.split(" ")[0]}</div>
                </Link>
                {isActive && (
                  <div className="absolute left-1/2 -translate-x-1/2 -top-1 -translate-y-full z-30 w-[132px] bg-[#1a1d28] border border-white/15 rounded-lg overflow-hidden shadow-xl pointer-events-none">
                    <img
                      src={galaxyCover(g.name, g.name) || coverBySeed(g.name)}
                      alt={g.name}
                      className="w-full h-[60px] object-cover"
                      onError={(e) => { (e.target as any).src = coverBySeed(g.name); }}
                    />
                    <div className="p-2">
                      <p className="text-[11px] font-medium leading-tight text-white">{g.name}</p>
                      <p className="text-[9px] text-white/60 leading-tight mt-1">{g.summary || "Tap again to open"}</p>
                      <p className="text-[8px] text-white/40 mt-1">{msgs.length} msgs {open > 0 ? `• ${open} open` : ""}</p>
                    </div>
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-[#1a1d28] border-b border-r border-white/15 rotate-45"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {showArchived && archivedGalaxies.length > 0 && (
          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="text-xs text-white/50 mb-2">Archived - No activity in 7 days</p>
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-4 py-2 opacity-50">
              {archivedGalaxies.map((g) => (
                <Link key={g.id} href={`/galaxy/${g.id}`} className="flex flex-col items-center min-w-0">
                  <div className="rounded-full flex items-center justify-center aspect-square w-[28px] h-[28px] text-sm" style={{ background: "#222", border: "1px solid #444" }}>{g.icon}</div>
                  <div className="text-[8px] text-white/40 mt-1 text-center truncate w-full">{g.name.split(" ")[0]}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {cleanActiveGalaxies.length === 0 && <p className="text-center text-white/40 text-xs py-6">No galaxies yet. Ask above to create one.</p>}

        <div className="max-w-md mx-auto mt-8 w-full">
          <div className="flex gap-2">
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="New galaxy name" autoComplete="off" autoCorrect="off" spellCheck={false} name="aether-galaxy-name" className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm placeholder:text-white/30 select-text" />
            <button onClick={()=>{ if(name.trim()){ createGalaxy(name); setName(""); } }} className="bg-white text-black px-5 rounded-full text-sm font-medium shrink-0">Create</button>
          </div>
        </div>
      </div>
    </div>
  );
      }
