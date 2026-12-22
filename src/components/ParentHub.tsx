"use client";
import { useState } from "react";
import ParentReport from "@/components/ParentReport";
import { MicButton, ReadAloudButton } from "@/components/VoiceTools";

export default function ParentHub(props: any) {
  const [tab, setTab] = useState<"help" | "report">("help");
  const [question, setQuestion] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [guide, setGuide] = useState("");
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("Urdu");

  const compress = (dataUrl: string, cb: (out: string) => void) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const max = 1024;
      let w = img.width, h = img.height;
      if (w > max) { h = (h * max) / w; w = max; }
      if (h > max) { w = (w * max) / h; h = max; }
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = dataUrl;
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => compress(reader.result as string, setImage);
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const getGuide = async (topicOverride?: string) => {
    const q = (topicOverride || question).trim();
    if ((!q && !image) || loading) return;
    setLoading(true);
    setGuide("");
    try {
      const prompt = `Parent Help request. Child: ${props.student || "Student"}, ${props.studentClass || "Class 7"}.
Parent question: ${q || "Explain the attached textbook page."}
Reply in simple ${lang}, spoken style, short lines. Parent may not read English well.
Use exactly these headings:
1. Ye sawal kis cheez ka hai
2. Bachche ko ye bolo (exact lines parent should say, step 1 2 3)
3. Ghar ki misaal (roti, cricket, bazaar, daily life)
4. Bachche se ye poochho (2 small questions, with answers for parent)
5. Aam ghalti (common mistake and how to fix)
6. 10 minute plan
Do NOT give direct homework answer to copy. Teach the parent to teach the child. No long paragraphs.`;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          prompt,
          rawMessage: q,
          galaxyId: "tutor",
          student: props.student,
          studentClass: props.studentClass,
          mode: "parent-help",
          instruction: "You are Aether Parent Help. You teach parents how to teach their child at home. Simple language, warm tone, no direct homework answers.",
          image: image || undefined,
          history: [],
        }),
      });
      const data = await res.json();
      setGuide((data.text || data.reply || data.answer || data.error || "No reply.").replace(/\*\*/g, ""));
    } catch {
      setGuide("AI API not connected yet.");
    }
    setLoading(false);
  };

  const shareWhatsApp = () => {
    if (!guide) return;
    const topic = encodeURIComponent(question.trim().slice(0, 60) || "homework");
    const link = `${window.location.origin}/galaxy/tutor?parent=1&topic=${topic}`;
    const text = `Aether Parent Help\n${props.student || "Student"} | ${props.studentClass || ""}\n\n${guide}\n\nSawal poochhne / jawab dene ke liye yahan tap karein:\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
      <p className="text-sm font-bold">👨‍👩‍👦 Parent</p>
      <p className="text-[11px] text-white/50 mt-0.5">{props.student} | {props.studentClass}</p>

      <div className="flex gap-2 mt-3">
        <button onClick={() => setTab("help")} className={tab === "help" ? "flex-1 text-xs bg-violet-600 py-2 rounded-full font-medium" : "flex-1 text-xs bg-white/10 py-2 rounded-full"}>Tonight Help</button>
        <button onClick={() => setTab("report")} className={tab === "report" ? "flex-1 text-xs bg-violet-600 py-2 rounded-full font-medium" : "flex-1 text-xs bg-white/10 py-2 rounded-full"}>Progress Report</button>
      </div>

      {tab === "report" && (
        <div className="mt-3">
          <ParentReport {...props} />
          <button onClick={() => setTab("help")} className="w-full mt-3 text-xs bg-emerald-600 py-2.5 rounded-full font-medium">Is topic ko aaj kese parhaun?</button>
        </div>
      )}

      {tab === "help" && (
        <div className="mt-3">
          <div className="flex gap-2">
            {["Urdu", "Pashto", "English"].map((l) => (
              <button key={l} onClick={() => setLang(l)} className={lang === l ? "text-[11px] bg-emerald-600 px-3 py-1.5 rounded-full" : "text-[11px] bg-white/10 px-3 py-1.5 rounded-full"}>{l}</button>
            ))}
          </div>

          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Parent ka sawal likhein... maslan: Fraction wala sawal kese samjhaun?" rows={3} className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-sm outline-none resize-y mt-3" />

          {image && (
            <div className="relative w-24 h-24 mt-2">
              <img src={image} alt="Textbook page" className="w-24 h-24 object-cover rounded-xl border border-white/20" />
              <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-red-600 w-6 h-6 rounded-full text-xs">X</button>
            </div>
          )}

          <div className="flex gap-2 mt-2 items-center">
            <label htmlFor="parent-file" className="bg-white/10 w-11 h-11 rounded-full text-lg shrink-0 flex items-center justify-center cursor-pointer" title="Textbook photo">📎</label>
            <input id="parent-file" type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            <MicButton onText={(t: string) => setQuestion(t)} />
            <button onClick={() => getGuide()} disabled={loading || (!question.trim() && !image)} className="ml-auto bg-white text-black px-5 py-3 rounded-full text-sm font-bold disabled:opacity-50 shrink-0">{loading ? "..." : "Guide Banao"}</button>
          </div>

          {loading && <p className="text-xs text-white/50 mt-3">Guide ban raha hai...</p>}

          {guide && (
            <div className="bg-white/10 rounded-xl p-3 mt-3">
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{guide}</p>
              <div className="flex gap-2 mt-3 flex-wrap items-center">
                <ReadAloudButton text={guide} />
                <button onClick={shareWhatsApp} className="text-[11px] bg-emerald-600 px-3 py-1.5 rounded-full font-medium">Send to WhatsApp</button>
              </div>
              <p className="text-[11px] text-white/40 mt-2">WhatsApp par parent reply Aether ko nahi aayega. Message me link hoga, parent tap karke yahan sawal poochh sakta hai.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
