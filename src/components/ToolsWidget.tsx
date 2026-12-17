// src/components/ToolsWidget.tsx
"use client";
import { useState } from "react";

export default function ToolsWidget(props: any) {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [show, setShow] = useState(false);

  const runTool = (tool: string) => {
    if (!text.trim()) { setResult("Type something first."); return; }
    if (tool === "summarize") setResult("Summary: " + text.slice(0, 200) + (text.length > 200 ? "..." : ""));
    if (tool === "words") setResult(`Words: ${text.trim().split(/\s+/).length} | Characters: ${text.length}`);
    if (tool === "upper") setResult(text.toUpperCase());
    if (tool === "lower") setResult(text.toLowerCase());
  };

  if (!show) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">Tools</p>
          <button onClick={() => setShow(true)} className="bg-violet-600 px-3 py-1.5 rounded-full text-xs">Open</button>
        </div>
        <p className="text-xs text-white/50 mt-1">Quick text tools.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3">
      <div className="flex justify-between items-center">
        <p className="text-sm font-medium">Tools</p>
        <button onClick={() => setShow(false)} className="bg-white/10 px-2 py-1 rounded-full text-xs">Close</button>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your text here..." className="w-full mt-2 bg-black/30 rounded-xl p-3 text-sm outline-none min-h-[80px]" />
      <div className="flex flex-wrap gap-2 mt-2">
        <button onClick={() => runTool("summarize")} className="bg-violet-600 px-3 py-2 rounded-lg text-xs">Summarize</button>
        <button onClick={() => runTool("words")} className="bg-white/10 px-3 py-2 rounded-lg text-xs">Count Words</button>
        <button onClick={() => runTool("upper")} className="bg-white/10 px-3 py-2 rounded-lg text-xs">UPPERCASE</button>
        <button onClick={() => runTool("lower")} className="bg-white/10 px-3 py-2 rounded-lg text-xs">lowercase</button>
      </div>
      {result && <div className="mt-3 bg-black/30 rounded-xl p-3 text-sm whitespace-pre-wrap">{result}</div>}
    </div>
  );
}
