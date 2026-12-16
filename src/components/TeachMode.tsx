"use client";
import { useState, useEffect } from "react";

export type TeachStep = {
  id: string; // data-teach-id on button
  title: string;
  text: string;
  speak?: string;
  autoClick?: boolean;
};

export default function TeachMode({ steps, onDone }: { steps: TeachStep[], onDone: () => void }) {
  const [i, setI] = useState(0);
  const [pos, setPos] = useState({x:0,y:0,w:0,h:0});
  const step = steps[i];
  useEffect(() => {
    const el = document.querySelector(`[data-teach-id="${step?.id}"]`) as HTMLElement;
    if (el) {
      const r = el.getBoundingClientRect();
      setPos({x:r.left,y:r.top,w:r.width,h:r.height});
      el.scrollIntoView({behavior:"smooth", block:"center"});
      if (step.speak) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(step.speak); u.lang="en-US"; speechSynthesis.speak(u);} catch{} }
    }
  }, [i, step]);

  if (!step) return null;
  return (
    <div className="fixed inset-0 z-[9999]">
      <div className="absolute inset-0 bg-black/70" onClick={onDone} />
      {/* Highlight Hole */}
      <div className="absolute border-4 border-yellow-400 rounded-2xl animate-pulse shadow-[0_0_0_9999px_rgba(0,0,0,0.7)]"
        style={{left:pos.x-6, top:pos.y-6, width:pos.w+12, height:pos.h+12}} />
      {/* Tooltip */}
      <div className="absolute bg-white text-black p-4 rounded-2xl max-w-[280px] shadow-2xl"
        style={{left: Math.min(pos.x, window.innerWidth-300), top: pos.y+pos.h+14}}>
        <p className="font-bold">{i+1}/{steps.length} - {step.title}</p>
        <p className="text-sm mt-1">{step.text}</p>
        <div className="flex gap-2 mt-3">
          <button className="px-3 py-1 bg-black text-white rounded-full text-sm" onClick={()=>{
            if(step.autoClick){ document.querySelector(`[data-teach-id="${step.id}"]`)?.dispatchEvent(new MouseEvent("click",{bubbles:true})); }
            if(i+1>=steps.length) onDone(); else setI(i+1);
          }}>{i+1>=steps.length ? "Finish ✅" : "Next →"}</button>
          <button className="px-3 py-1 bg-gray-200 rounded-full text-sm" onClick={onDone}>Skip ✕</button>
        </div>
      </div>
    </div>
  );
}
