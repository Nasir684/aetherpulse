"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSimulation } from "@/store/useSimulation";

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);

  const { particles, galaxies, selectedId, setSize, selectParticle, isRunning, stepPhysics } = useSimulation();

  // Refs so rAF loop doesn't restart every frame
  const particlesRef = useRef(particles);
  particlesRef.current = particles;
  const galaxiesRef = useRef(galaxies);
  galaxiesRef.current = galaxies;
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w === 0 || h === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      setSize(w, h);
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [setSize]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    if (w === 0 || h === 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const particles = particlesRef.current;
    const galaxies = galaxiesRef.current;
    const selectedId = selectedRef.current;

    const background = ctx.createRadialGradient(w * .55, h * .53, 0, w * .55, h * .53, Math.max(w, h) * .8);
    background.addColorStop(0, "rgba(21, 58, 72, .12)");
    background.addColorStop(.55, "rgba(13, 23, 36, .07)");
    background.addColorStop(1, "rgba(8, 11, 18, 0)");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    // Group once — O(n), not O(n²)
    const membersByGalaxy = new Map<string, typeof particles>();
    for (const p of particles) {
      const list = membersByGalaxy.get(p.galaxyId);
      if (list) list.push(p);
      else membersByGalaxy.set(p.galaxyId, [p]);
    }

    for (const g of galaxies) {
      const members = membersByGalaxy.get(g.id);
      if (!members || members.length === 0) continue;
      const cx = members.reduce((sum, p) => sum + p.x, 0) / members.length;
      const cy = members.reduce((sum, p) => sum + p.y, 0) / members.length;
      const radius = Math.max(60, members.length * 18);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${(g.brightness ?? 0.5) * 0.08})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = "600 11px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(180, 220, 255, 0.75)";
      ctx.fillText(`${g.name} • ${g.label} • ${g.status}`, cx, cy - radius - 8);
    }

    // Labels: show selected + newest 3, not just when <= 8 particles
    const sortedByBorn = [...particles].sort((a, b) => b.bornAt - a.bornAt);
    const labelIds = new Set<string>();
    if (selectedId) labelIds.add(selectedId);
    for (const p of sortedByBorn.slice(0, 3)) labelIds.add(p.id);

    const occupied: { left: number; right: number; top: number; bottom: number }[] = [];

    for (const p of particles) {
      const isSelected = p.id === selectedId;
      const isHidden = p.visibility === "Hidden";
      const isPublic = p.visibility === "Public";
      // BIRTH: newest particle pulses so you SEE the birth
      const isNewborn = Date.now() - p.bornAt < 2000;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 1.9, 0, Math.PI * 2);
      ctx.fillStyle = p.color + (isSelected ? "38" : isHidden ? "08" : "18");
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = isHidden ? 0.35 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(p.x - p.radius * .3, p.y - p.radius * .3, p.radius * .32, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.38)";
      ctx.fill();

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(240,249,255,.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Newborn ring — birth is visible even when overlapping parent
      if (isNewborn) {
        const pulse = 1 + 0.3 * Math.sin(Date.now() / 150);
        ctx.beginPath();
        ctx.arc(p.x, p.y, (p.radius + 9) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(251,191,36,0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (isPublic) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 9, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(52, 211, 153, 0.5)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (p.mass > 1) {
        ctx.font = "600 9px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.fillText(`×${p.mass}`, p.x, p.y - p.radius - 4);
      }

      if (labelIds.has(p.id)) {
        const fullLabel = p.content || "Untitled";
        const label = fullLabel.length > 25 ? `${fullLabel.slice(0, 23)}…` : fullLabel;
        ctx.font = "500 11px Inter, system-ui, sans-serif";
        const textWidth = ctx.measureText(label).width;
        const box = { left: p.x - textWidth / 2 - 7, right: p.x + textWidth / 2 + 7, top: p.y + p.radius + 7, bottom: p.y + p.radius + 27 };
        const overlaps = occupied.some((item) => box.left < item.right && box.right > item.left && box.top < item.bottom && box.bottom > item.top);
        if (!overlaps || isSelected) {
          occupied.push(box);
          ctx.fillStyle = "rgba(8, 12, 19, .78)";
          ctx.beginPath();
          ctx.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, 6);
          ctx.fill();
          ctx.fillStyle = isSelected ? "#f2f6fb" : "rgba(220,229,239,.86)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, p.x, box.top + 10);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!isRunning) {
      cancelAnimationFrame(rafRef.current);
      draw();
      return;
    }
    lastRef.current = performance.now();
    const loop = (t: number) => {
      const dt = Math.min((t - lastRef.current) / 1000, 0.033);
      lastRef.current = t;
      if (particlesRef.current.length > 0) {
        stepPhysics(dt);
      }
      draw();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning, stepPhysics, draw]);

  // Redraw on birth / selection even when paused
  useEffect(() => {
    if (!isRunning) draw();
  }, [galaxies, selectedId, isRunning, particles, draw]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let closest: string | null = null;
    let minDist = 34;
    for (const p of particlesRef.current) {
      const dist = Math.hypot(p.x - x, p.y - y);
      if (dist < Math.max(minDist, p.radius + 8)) {
        minDist = dist;
        closest = p.id;
      }
    }
    selectParticle(closest);
  };

  return <canvas ref={canvasRef} onClick={handleClick} aria-label="Interactive idea map. Select a node to inspect it." className="absolute inset-0 h-full w-full cursor-crosshair" style={{ background: "#080b12" }} />;
};
