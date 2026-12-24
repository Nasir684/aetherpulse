"use client";

import { useState } from "react";
import { fetchGithubRepo, githubPrompt, type RepoInfo } from "@/lib/githubConnector";

export default function GithubPanel({ onSend }: { onSend: (text: string) => void }) {
  const [url, setUrl] = useState("");
  const [question, setQuestion] = useState("What does this repo do and how do I run it?");
  const [info, setInfo] = useState<RepoInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setBusy(true);
    setMsg("Loading repo...");
    try {
      const data = await fetchGithubRepo(url);
      setInfo(data);
      setMsg(`Loaded ${data.owner}/${data.repo}: ${data.files.length} files.`);
    } catch (e: any) {
      setMsg(e?.message || "Failed to load repo.");
    }
    setBusy(false);
  };

  const explain = () => {
    if (!info) return;
    onSend(githubPrompt(info, question));
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div>
        <p className="text-sm font-bold">🐙 GitHub Connector</p>
        <p className="text-xs text-white/60">Paste public repo link. Aether reads files + README, then explains.</p>
      </div>

      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com/owner/repo" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />
      <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Your question about repo" className="w-full bg-white/10 rounded-full px-3 py-2 text-xs outline-none" />

      <div className="flex gap-2 flex-wrap">
        <button onClick={load} disabled={busy || !url.trim()} className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold disabled:opacity-50">
          {busy ? "Loading..." : "Load Repo"}
        </button>
        <button onClick={explain} disabled={!info} className="text-xs bg-violet-600 px-4 py-2 rounded-full font-bold disabled:opacity-50">
          Explain with Aether
        </button>
      </div>

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}

      {info && (
        <div className="text-xs space-y-2">
          <p><b>{info.owner}/{info.repo}</b> ⭐ {info.stars} • {info.language || "Code"} • {info.defaultBranch}</p>
          <p className="text-white/70">{info.description || "No description."}</p>
          <div className="max-h-40 overflow-y-auto bg-black/30 rounded-xl p-2 whitespace-pre-wrap">
            {info.files.slice(0, 80).join("\n")}
          </div>
        </div>
      )}
    </div>
  );
}
