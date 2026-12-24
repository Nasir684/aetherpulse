"use client";

import { useState } from "react";
import { detectLinkKind, driveDirectLinks, publicLinkPrompt } from "@/lib/publicLinkConnector";

export default function PublicLinkPanel({ onSend }: { onSend: (text: string) => void }) {
  const [url, setUrl] = useState("");
  const [question, setQuestion] = useState("Summarize this in simple words with key points.");
  const kind = url ? detectLinkKind(url) : "web";
  const drive = kind === "drive" ? driveDirectLinks(url) : null;

  const send = () => {
    if (!url.trim()) return;
    onSend(publicLinkPrompt(url.trim(), question));
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🔗 Drive / Notion Link</p>
        <p className="text-xs text-white/60">Paste public link. Set sharing to Anyone with link first.</p>
      </div>

      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste Drive, Docs, or Notion public link" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What should Aether do with it?" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />

      {url && <p className="text-xs text-white/60">Detected: <b>{kind}</b></p>}

      {drive && (
        <div className="flex gap-2 flex-wrap">
          <a href={drive.preview} target="_blank" rel="noreferrer" className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full">Preview</a>
          <a href={drive.download} target="_blank" rel="noreferrer" className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full">Download</a>
        </div>
      )}

      <button onClick={send} disabled={!url.trim()} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold disabled:opacity-50">
        Ask Aether
      </button>
    </div>
  );
}
