// src/components/ChatExtras.tsx
"use client";

export function FollowUpChips(props: any) {
  const chips = ["Give an example", "Make it simpler", "Now ask me a question", "How do I write this in the exam?"];
  return (
    <div className="flex gap-2 mt-3 flex-wrap">
      {chips.map((c) => (
        <button key={c} onClick={() => props.onPick(c)} className="text-[11px] bg-violet-600/20 text-violet-200 border border-violet-500/30 px-3 py-1.5 rounded-full">{c}</button>
      ))}
    </div>
  );
}

export function PromptLibrary(props: any) {
  const prompts = [
    "Help me solve my homework",
    "I have an exam tomorrow, help me revise",
    "Explain this formula with an example",
    "Help me write an English essay",
    "Explain in very simple words",
    "Ask me 5 questions for a test",
  ];
  return (
    <div className="mt-3">
      <p className="text-xs text-white/50 mb-2">Tap to start:</p>
      <div className="flex gap-2 flex-wrap">
        {prompts.map((p) => (
          <button key={p} onClick={() => props.onPick(p)} className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full text-left">{p}</button>
        ))}
      </div>
    </div>
  );
}

export function MessageActions(props: any) {
  const copy = async () => {
    try { await navigator.clipboard.writeText(props.text); alert("Copied"); } catch {}
  };
  return (
    <div className="flex gap-2 mt-2">
      <button onClick={copy} className="text-xs bg-white/10 px-2 py-1 rounded-full">Copy</button>
      {props.onRetry && <button onClick={props.onRetry} className="text-xs bg-white/10 px-2 py-1 rounded-full">Retry</button>}
    </div>
  );
}
