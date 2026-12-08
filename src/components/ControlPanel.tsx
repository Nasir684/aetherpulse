"use client";

import { useState, useEffect } from "react";
import { useSimulation } from "@/store/useSimulation";
import { extractKeywords, relevanceScore } from "@/lib/keywords";
import {
  Plus,
  ChevronUp,
  ChevronDown,
  Orbit,
  Lightbulb,
  Sparkles,
  Eye,
  EyeOff,
  Rocket,
  Check,
  ArrowRight,
  PenLine,
  GitFork,
} from "lucide-react";

export default function ControlPanel() {
  const [input, setInput] = useState("");
  const [improveText, setImproveText] = useState("");
  const [showImprove, setShowImprove] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const {
    particles,
    galaxies,
    selectedId,
    lastMessage,
    addParticle,
    nextParticle,
    keepParticle,
    doIt,
    improveParticle,
    publishParticle,
    hideParticle,
    forkGalaxy,
  } = useSimulation();

  const selected = particles.find((p) => p.id === selectedId) ?? null;

  // When you select a new idea, pre-fill IMPROVE with its text so you edit, not retype
  useEffect(() => {
    if (selected) {
      setImproveText(selected.content);
      setShowImprove(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  const typedKeywords = extractKeywords(input);
  const selectedGalaxy = galaxies.find((g) => g.id === selected?.galaxyId);
  const relevance = selectedGalaxy
    ? relevanceScore(typedKeywords, selectedGalaxy.topKeywords)
    : { score: 0, matches: 0 };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    addParticle(input.trim());
    setInput("");
  };

  const handleImprove = () => {
    if (!selected || !improveText.trim()) return;
    improveParticle(selected.id, improveText.trim());
    setShowImprove(false);
  };

  return (
    <aside className="control-shell" aria-label="Private workspace controls">
      <div className="control-panel">
        <header className="panel-heading">
          <div className="brand-mark"><Orbit size={19} strokeWidth={1.8} /></div>
          <div className="brand-copy">
            <h1>AetherPulse</h1>
            <span>PRIVATE WORKSPACE</span>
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
            <div className="section-label">
              <span>PRIVATE WORKSPACE</span>
              <span className="live-indicator"><i />100% OFFLINE</span>
            </div>

            <form onSubmit={handleSubmit} className="idea-form">
              <label className="sr-only" htmlFor="idea-title">Add an idea</label>
              <input
                id="idea-title"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Add a question, problem, or idea…"
                maxLength={2000}
              />
              <button type="submit" className="add-button" aria-label="Add idea" disabled={!input.trim()}>
                <Plus size={19} />
              </button>
            </form>
            <p className="input-hint">Private by default. Nothing is sent to network unless you press PUBLISH or confirm AI.</p>

            {input.trim() && (
              <div className="status-message" role="status">
                <Sparkles size={14} />
                <span>
                  Relevance: {relevance.score}% ({relevance.matches}/{typedKeywords.length} keywords)
                  {selectedGalaxy ? ` • Galaxy: ${selectedGalaxy.name}` : ""}
                </span>
              </div>
            )}

            {selected ? (
              <>
                {/* BIRTH: show the idea you are about to birth from */}
                <div className="guidance-card" style={{ marginTop: 8 }}>
                  <div>
                    <strong>Selected idea</strong>
                    <p style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>{selected.content}</p>
                    <p style={{ marginTop: 6, opacity: 0.8, fontSize: 12 }}>
                      {selected.visibility} • Mass {selected.mass} • v{selected.version} • {selected.keywords.join(", ") || "—"}
                    </p>
                  </div>
                </div>

                <div className="control-row" style={{ flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                  <button type="button" onClick={() => nextParticle(selected.id)} className="run-button">
                    <ArrowRight size={16} /> NEXT
                  </button>
                  <button type="button" onClick={() => setShowImprove(!showImprove)} className="icon-button" title="IMPROVE — new version of this idea">
                    <PenLine size={16} /> IMPROVE
                  </button>
                  <button type="button" onClick={() => keepParticle(selected.id)} className="icon-button" title="KEEP — mass +1">
                    <Check size={17} /> KEEP
                  </button>
                  <button type="button" onClick={() => doIt(selected.id)} className="icon-button" title="DO IT — create personal mission">
                    DO IT
                  </button>
                  <button type="button" onClick={() => forkGalaxy(selected.galaxyId)} className="icon-button" title="FORK — copy whole galaxy to Private">
                    <GitFork size={16} /> FORK
                  </button>
                  <button type="button" onClick={() => publishParticle(selected.id)} className="icon-button" title="PUBLISH — make Public after consent">
                    <Rocket size={17} /> PUBLISH
                  </button>
                  <button type="button" onClick={() => hideParticle(selected.id)} className="icon-button danger-button" title="HIDE / DELETE — hide public copy">
                    <EyeOff size={17} /> HIDE
                  </button>
                </div>

                {showImprove && (
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                    <label className="sr-only" htmlFor="improve-text">Improve this idea</label>
                    <textarea
                      id="improve-text"
                      value={improveText}
                      onChange={(e) => setImproveText(e.target.value)}
                      rows={3}
                      style={{ width: "100%", borderRadius: 8, padding: 8, background: "rgba(255,255,255,0.06)", color: "inherit", border: "1px solid rgba(255,255,255,0.12)" }}
                      placeholder="Rewrite / improve this idea…"
                    />
                    <button type="button" onClick={handleImprove} className="run-button" disabled={!improveText.trim()}>
                      <PenLine size={16} /> Create improved version
                    </button>
                    <p className="input-hint">Parent stays active. Child is v{selected.version + 1}.</p>
                  </div>
                )}
              </>
            ) : (
              <p className="input-hint">Select a node to see NEXT / IMPROVE / KEEP / DO IT / FORK / PUBLISH / HIDE.</p>
            )}

            {lastMessage && (
              <div className="status-message" role="status"><Sparkles size={14} /><span>{lastMessage}</span></div>
            )}

            <button type="button" onClick={() => setShowMore(!showMore)} className="icon-button" style={{ width: "100%", justifyContent: "center", marginTop: 8 }}>
              {showMore ? "Show Less" : "Show More"}
            </button>

            {showMore && (
              <div className="guidance-card">
                <div className="guidance-icon"><Lightbulb size={16} /></div>
                <div>
                  <strong>How v1.8 works</strong>
                  <p>
                    <b>KEEP</b> = mass +1. <b>NEXT</b> = new direction (offline). <b>IMPROVE</b> = new version, parent stays. <b>FORK</b> = copy whole galaxy to Private. <b>DO IT</b> = personal mission. <b>PUBLISH</b> = make Public only. <b>HIDE</b> = remove from public discovery.
                  </p>
                  <p style={{ marginTop: 8, opacity: 0.8 }}>
                    Visibility: {selected ? `${selected.visibility} • Mass: ${selected.mass} • Keywords: ${selected.keywords.join(", ") || "—"}` : "No selection"}
                  </p>
                  {selected && (
                    <p style={{ marginTop: 4, opacity: 0.8, display: "flex", gap: 6, alignItems: "center" }}>
                      <Eye size={14} /> {selected.visibility} • Galaxy: {selectedGalaxy?.name ?? "—"}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="panel-footer"><span>SELECT A NODE TO EXPLORE</span><span>PRIVATE • 100% OFFLINE</span></div>
          </div>
        )}
      </div>
    </aside>
  );
                    }
