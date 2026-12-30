"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAether } from "@/store/useAether";
import ChatInput from "@/components/ChatInput";
import { cleanGalaxies } from "@/lib/cleanup";
import { galaxyCover, coverBySeed } from "@/lib/cloudinary";

function SeoSection() {
  return (
    <footer className="max-w-2xl mx-auto w-full mt-10 border-t border-white/10 pt-6 pb-2">
      <div className="text-white/60">
        <h2 className="text-base font-semibold text-white/80">AI Tutor for Students in Pakistan</h2>
        <p className="text-sm leading-6 mt-2">
          AetherPulse is a free AI tutor for school students. Ask a question, attach a photo of your textbook page,
          and get a simple step by step explanation in English, Urdu or Pashto. Practice with{" "}
          <Link href="/features/flashcards" className="text-sky-400 underline underline-offset-4">flashcards</Link>,{" "}
          <Link href="/features/mcq-exam" className="text-sky-400 underline underline-offset-4">MCQ exams</Link>,
          voice quizzes and a daily revision mission that remembers your weak topics.
        </p>
        <h3 className="text-base font-semibold text-white/80 mt-5">Homework help for parents</h3>
        <p className="text-sm leading-6 mt-2">
          Parents can send a photo of the homework page and AetherPulse explains how to teach that topic at home,
          with daily life examples, questions to ask the child, and a 10 minute plan. Progress reports show weak
          topics, streaks and revision due, and can be shared on WhatsApp.
        </p>
        <h3 className="text-base font-semibold text-white/80 mt-5">Check facts with Black Hole</h3>
        <p className="text-sm leading-6 mt-2">
          Got a WhatsApp forward and not sure if it is true?{" "}
          <Link href="/features/black-hole" className="text-sky-400 underline underline-offset-4">Black Hole</Link>{" "}
          checks the claim against real sources and tells you what is true, what is false, and what is missing.
          See <Link href="/features" className="text-sky-400 underline underline-offset-4">all AetherPulse features</Link>.
        </p>
      </div>
      <nav className="flex gap-4 text-xs text-white/50 flex-wrap justify-center mt-6">
        <Link href="/features">Features</Link>
        <Link href="/features/black-hole">Black Hole</Link>
        <Link href="/galaxy/tutor">AI Tutor</Link>
        <Link href="/galaxy/tutor?parent=1">Parent Help</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
    </footer>
  );
}

export default function Home() {
  const { galaxies, messages, hydrate, hydrated, createGalaxy } = useAether();
  const [name, setName] = useState("");
  const [quickText, setQuickText] = useState("");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [studentName] = useState(() => typeof window !== "undefined" ? localStorage.getItem("aether_student_name") || "Student" : "Student");
  const router = useRouter();

  useEffect(() => { hydrate(); }, []);

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setDeferredPrompt(e); setShowInstall(true); };
    window.addEventListener("beforeinstallprompt", handler);
    if (window.matchMedia("(display-mode: standalone)").matches) setShowInstall(false);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) { alert("On iPhone: Tap Share -> Add to Home Screen"); return; }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowInstall(false);
    setDeferredPrompt(null);
  };

  const showPopup = (id: string) => {
    setActiveTooltip(id);
    setTimeout(() => setActiveTooltip((cur) => (cur === id ? null : cur)), 2200);
  };

  const { active: cleanActiveGalaxies, archived: archivedGalaxies } = cleanGalaxies(galaxies);

  const routeGalaxy = (text: string): string => {
    const t = text.toLowerCase();
    const has = (...words: string[]) => words.some(w => t.includes(w));

    if (has("homework", "class ", "school", "diary", "test", "quiz", "exam", "mcq",
      "math", "maths", "fraction", "algebra", "geometry", "photosynthesis",
      "science", "urdu", "english grammar", "essay", "mazmoon", "kahani",
      "story", "poem", "nishaal", "bacha", "bachi", "teacher", "ustad",
      "sabaq", "chapter", "exercise", "sawal jawab", "table of", "pahara"))
      return "tutor";

    if (has("news", "khabar", "weather", "mausam", "barish", "latest", "today",
      "aaj", "kal kya", "election", "cricket", "match", "score", "price of gold",
      "dollar rate", "petrol", "headline", "sach hai", "is this true"))
      return "news";

    if (has("mera", "meri", "mujhe", "should i", "decision", "faisla",
      "job", "naukri", "paisa", "business", "shadi", "family", "ghar",
      "health", "sehat", "bemari", "dawa", "doctor", "plan for me"))
      return "personal";

    if (has("research", "compare", "difference", "farq", "why does", "kyun hota",
      "history", "tareekh", "proof", "evidence", "sabot", "deep", "analyze",
      "nobel", "discovery", "invent", "universe", "black hole"))
      return "research";

    return "learning";
  };

  const startQuickChat = () => {
    if (!quickText.trim() && !pendingImage) return;
    const cleanText = quickText.replace(/\[Attached:.*?\]/g, "").replace(/\[Photo attached\]/g, "").trim();
    const id = pendingImage && !cleanText ? "tutor" : routeGalaxy(cleanText);
    try {
      if (cleanText) localStorage.setItem(`aether_pending_${id}`, cleanText);
      if (pendingImage) localStorage.setItem(`aether_pending_image_${id}`, pendingImage);
    } catch {}
    setQuickText("");
    setPendingImage(null);
    router.push(`/galaxy/${id}`);
  };

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const max = 1024;
        let w = img.width, h = img.height;
        if (w > max) { h = (h * max) / w; w = max; }
        if (h > max) { w = (w * max) / h; h = max; }
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL("image/jpeg", 0.7);
        setPendingImage(compressed);
        setQuickText((prev) => {
          if (prev.includes("[Photo attached]")) return prev;
          return prev ? prev + " [Photo attached]" : "[Photo attached]";
        });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(f);
  };

  const doCreate = () => {
    if (!name.trim()) return;
    createGalaxy(name.trim());
    setName("");
    setShowCreate(false);
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white select-text flex flex-col">
      <style>{`
        @keyframes twinkle { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(0.92); } }
        .galaxy-star { animation: twinkle 2.8s ease-in-out infinite; }
      `}</style>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 flex-1 flex flex-col">
        <header className="pt-6 sm:pt-10 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/icon-512.png" alt="AetherPulse" className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover" />
            <h1 className="text-xl sm:text-2xl font-semibold">AetherPulse</h1>
          </div>
          <nav className="flex items-center gap-3 text-xs text-white/60">
            <Link href="/features" className="hover:text-white">Features</Link>
            <Link href="/galaxy/tutor" className="hover:text-white">AI Tutor</Link>
            <Link href="/about" className="hover:text-white">About</Link>
            {showInstall && <button onClick={handleInstall} className="bg-white text-black px-4 py-2 rounded-full text-sm font-medium">Install</button>}
          </nav>
        </header>

        <div className="flex-1 flex flex-col justify-center py-8">
          <div className="max-w-2xl mx-auto w-full">
            <h2 className="text-center text-2xl sm:text-3xl font-semibold mb-1">What do you want to learn?</h2>
            <p className="text-center text-sm text-white/50 mb-5">Ask anything, or attach a photo of your book.</p>
            <ChatInput value={quickText} onChange={setQuickText} onSend={startQuickChat} placeholder={`Ask anything, ${studentName}...`} buttonText="Ask" onFile={handleFile} />
            {pendingImage && (
              <div className="mt-3 relative w-24 h-24">
                <img src={pendingImage} alt="Attached" className="w-24 h-24 object-cover rounded-xl border border-white/20" />
                <button onClick={() => { setPendingImage(null); setQuickText((p) => p.replace(" [Photo attached]", "").replace("[Photo attached]", "")); }} className="absolute -top-2 -right-2 bg-red-600 w-6 h-6 rounded-full text-xs">X</button>
              </div>
            )}
          </div>

          {!hydrated && <p className="text-center text-white/40 text-xs py-6">Loading your galaxies...</p>}

          {hydrated && (
          <div className="max-w-2xl mx-auto w-full mt-10">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-white/50">Galaxies ({cleanActiveGalaxies.length})</p>
              {archivedGalaxies.length > 0 && (
                <button onClick={() => setShowArchived(!showArchived)} className="text-[11px] bg-white/10 px-3 py-1 rounded-full">
                  {showArchived ? "Hide Archived" : `Archived (${archivedGalaxies.length})`}
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-x-2 gap-y-4 py-2">
              {cleanActiveGalaxies.map((g, i) => {
                const msgs = messages.filter(m=>m.galaxyId===g.id);
                const color = g.color || "#7c3aed";
                const size = Math.min(26 + msgs.length * 1, 36);
                const isActive = activeTooltip === g.id;
                return (
                  <div key={g.id} className="relative flex flex-col items-center min-w-0">
                    <Link
                      href={`/galaxy/${g.id}`}
                      onMouseEnter={() => setActiveTooltip(g.id)}
                      onMouseLeave={() => setActiveTooltip(null)}
                      onClick={(e) => { if (!isActive) { e.preventDefault(); showPopup(g.id); } }}
                      className="flex flex-col items-center min-w-0"
                    >
                      <div className="galaxy-star rounded-full flex items-center justify-center hover:scale-110 aspect-square" style={{ width: size, height: size, // @ts-ignore
                        "--glow": color, animationDelay: `${(i % 5) * 0.4}s`, background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 35%, #080b12 78%)`, border: `1px solid ${color}99`, fontSize: size * 0.45 }}>{g.icon}</div>
                      <div className="text-[8px] sm:text-[9px] text-white/50 mt-1.5 text-center truncate w-full px-0.5 leading-none">{g.name.split(" ")[0]}</div>
                    </Link>
                    {isActive && (
                      <div className="absolute left-1/2 -translate-x-1/2 -top-1 -translate-y-full z-30 w-[132px] bg-[#1a1d28] border border-white/15 rounded-lg overflow-hidden shadow-xl pointer-events-none">
                        <img src={galaxyCover(g.name, g.name) || coverBySeed(g.name)} alt={g.name} className="w-full h-[60px] object-cover" onError={(e) => { (e.target as any).src = coverBySeed(g.name); }} />
                        <div className="p-2">
                          <p className="text-[11px] font-medium leading-tight">{g.name}</p>
                          <p className="text-[9px] text-white/60 mt-1">{g.summary || "Tap again to open"}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {showArchived && archivedGalaxies.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-3">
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
            {cleanActiveGalaxies.length === 0 && <p className="text-center text-white/40 text-xs py-6">No galaxies yet.</p>}
          </div>
          )}

          <SeoSection />
        </div>
      </div>

      <button onClick={() => setShowCreate(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-white text-black text-2xl shadow-xl z-40 flex items-center justify-center" title="New Galaxy">🌌</button>

      {showCreate && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="w-full max-w-sm bg-[#1a1d28] border border-white/15 rounded-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-medium">New Galaxy</p>
            <p className="text-xs text-white/50 mt-1">A galaxy is a separate chat topic.</p>
            <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") doCreate(); }} placeholder="e.g. Science, Maths, Personal" autoFocus className="w-full mt-3 bg-black/30 rounded-xl px-3 py-3 text-sm outline-none" />
            <div className="flex gap-2 mt-3">
              <button onClick={() => setShowCreate(false)} className="flex-1 bg-white/10 py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={doCreate} className="flex-1 bg-white text-black py-2.5 rounded-xl text-sm font-medium">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
