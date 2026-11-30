"use client";

import { useState } from "react";
import { useSimulation } from "@/store/useSimulation";
import { Plus, Play, Pause, RotateCcw, Trash2, Sparkles, ChevronUp, ChevronDown } from "lucide-react";

export default function ControlPanel() {
  const [title, setTitle] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const {
    particles,
    isRunning,
    lastMessage,
    addParticle,
    toggleRunning,
    reset,
    clearAll,
  } = useSimulation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addParticle(title.trim());
    setTitle("");
  };

  return (
    <div className="absolute top-4 left-4 z-20 w-80 max-w-[calc(100vw-2rem)]">
      <div className="bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
        {/* Header - ALWAYS VISIBLE */}
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h1 className="text-lg font-semibold text-white tracking-tight">
            AetherPulse
          </h1>
          <span className="text-xs text-white/40">
            {particles.length} particles
          </span>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] text-white/70 transition-colors"
            title={collapsed ? "Expand panel" : "Collapse panel"}
          >
            {collapsed ? (
              <>Expand <ChevronDown className="w-3.5 h-3.5" /></>
            ) : (
              <>Hide <ChevronUp className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>

        {/* Collapsible Body */}
        {!collapsed && (
          <>
            {/* Add idea form */}
            <form onSubmit={handleSubmit} className="mt-4 mb-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Drop a new idea..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                />
                <button
                  type="submit"
                  className="bg-sky-500 hover:bg-sky-400 text-white rounded-xl px-3 py-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Controls */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={toggleRunning}
                className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-2 text-sm text-white transition-colors"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Play
                  </>
                )}
              </button>
              <button
                onClick={reset}
                className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm text-white transition-colors"
                title="Reset velocities"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={clearAll}
                className="flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl px-3 py-2 text-sm text-red-300 transition-colors"
                title="Clear all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Status message */}
            {lastMessage && (
              <div className="text-xs text-sky-300/80 bg-sky-500/10 rounded-lg px-3 py-2 border border-sky-500/20">
                {lastMessage}
              </div>
            )}

            {/* Hint */}
            <p className="mt-3 text-[11px] text-white/30 leading-relaxed">
              Ideas attract or repel based on charge. High-energy collisions birth entirely new concepts.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
