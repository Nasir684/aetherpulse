"use client";

import { useState } from "react";
import { useSimulation } from "@/store/useSimulation";
import {
  Plus,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Orbit,
  Lightbulb,
} from "lucide-react";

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
    <aside className="control-shell" aria-label="Universe controls">
      <div className="control-panel">
        <header className="panel-heading">
          <div className="brand-mark"><Orbit size={19} strokeWidth={1.8} /></div>
          <div className="brand-copy">
            <h1>AetherPulse</h1>
            <span>IDEA WORKSPACE</span>
          </div>
          <span className="particle-count"><strong>{particles.length}</strong><span>ideas</span></span>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="icon-button collapse-button"
            title={collapsed ? "Expand panel" : "Collapse panel"}
            aria-label={collapsed ? "Expand controls" : "Collapse controls"}
          >
            {collapsed ? <ChevronDown size={17} /> : <ChevronUp size={17} />}
          </button>
        </header>

        {!collapsed && (
          <div className="panel-content">
            <div className="section-label"><span>YOUR IDEA UNIVERSE</span><span className="live-indicator"><i />{isRunning ? "LIVE" : "PAUSED"}</span></div>
            <form onSubmit={handleSubmit} className="idea-form">
              <label className="sr-only" htmlFor="idea-title">Add an idea</label>
              <input
                id="idea-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a question, problem, or idea…"
                maxLength={100}
              />
              <button type="submit" className="add-button" aria-label="Add idea" disabled={!title.trim()}>
                <Plus size={19} />
              </button>
            </form>
            <p className="input-hint">Start with something you want to understand or improve.</p>

            <div className="control-row">
              <button type="button" onClick={toggleRunning} className="run-button">
                {isRunning ? <Pause size={16} /> : <Play size={16} />}
                {isRunning ? "Pause universe" : "Resume universe"}
              </button>
              <button type="button" onClick={reset} className="icon-button" title="Reset particle movement" aria-label="Reset movement">
                <RotateCcw size={17} />
              </button>
              <button type="button" onClick={clearAll} className="icon-button danger-button" title="Clear all ideas" aria-label="Clear all ideas">
                <Trash2 size={17} />
              </button>
            </div>

            {lastMessage && (
              <div className="status-message" role="status"><Sparkles size={14} /><span>{lastMessage}</span></div>
            )}

            <div className="guidance-card">
              <div className="guidance-icon"><Lightbulb size={16} /></div>
              <div><strong>Make ideas useful</strong><p>Try pairing a real challenge with a skill, resource, or constraint. New combinations aim for a testable next step.</p></div>
            </div>
            <div className="panel-footer"><span>SELECT A NODE TO EXPLORE</span><span>LOCAL WORKSPACE</span></div>
          </div>
        )}
      </div>
    </aside>
  );
}
