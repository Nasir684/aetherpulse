"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import TeachMode from "@/components/TeachMode";

export default function GalaxyPage() {
  const params = useParams();
  const id = params.id as string;
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [teach, setTeach] = useState(false);

  const send = () => {
    if (!msg.trim()) return;
    setMessages((prev) => [...prev, msg]);
    setMsg("");
  };

  return (
    <div className="min-h-screen bg-[#080b12] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-white/50">
          ← Back
        </Link>
        <h1 className="text-xl font-bold mt-2">Galaxy: {id}</h1>
        <p className="text-xs text-white/60">Ask anything.</p>

        <button
          onClick={() => setTeach(true)}
          className="mt-3 text-[11px] bg-white/10 px-2 py-1 rounded-full"
        >
          🎓 Teach Me
        </button>

        <div className="mt-4 space-y-2 min-h-[300px]">
          {messages.length === 0 && (
            <p className="text-white/40 text-sm">No messages yet. Type below.</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className="bg-white/10 p-3 rounded-xl text-sm">
              {m}
            </div>
          ))}
        </div>

        <div className="flex gap-2 items-center mt-4">
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            placeholder="Ask anything..."
            className="flex-1 bg-white/10 rounded-full px-4 py-3 text-sm outline-none"
          />
          <button
            onClick={send}
            className="bg-white text-black px-4 py-3 rounded-full text-sm font-bold"
          >
            Send
          </button>
        </div>

        {teach && (
          <TeachMode
            steps={[
              { id: "ask-box", title: "Ask Anything", text: "Type your question here", speak: "Type your question here" },
              { id: "mic-btn", title: "Speak", text: "Tap mic to speak", speak: "Tap mic to speak" },
            ]}
            onDone={() => setTeach(false)}
          />
        )}
      </div>
    </div>
  );
}
