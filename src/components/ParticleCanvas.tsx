"use client";

import { useEffect, useRef } from "react";
import { useSimulation } from "@/store/useSimulation";

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { particles, isRunning, selectedId, setSize, tick, selectParticle } = useSimulation();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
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

  useEffect(() => {
    let frameId = 0;
    const loop = (time: number) => {
      tick(time);
      draw();
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [tick, particles, selectedId, isRunning]);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const background = ctx.createRadialGradient(w * .55, h * .53, 0, w * .55, h * .53, Math.max(w, h) * .8);
    background.addColorStop(0, "rgba(21, 58, 72, .12)");
    background.addColorStop(.55, "rgba(13, 23, 36, .07)");
    background.addColorStop(1, "rgba(8, 11, 18, 0)");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    // Draw only a restrained number of labels to keep dense idea maps readable.
    const labelCandidates = particles.length <= 8
      ? particles
      : particles.filter((particle) => particle.id === selectedId);
    const occupied: { left: number; right: number; top: number; bottom: number }[] = [];

    for (const p of particles) {
      const isSelected = p.id === selectedId;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 1.9, 0, Math.PI * 2);
      ctx.fillStyle = p.color + (isSelected ? "38" : "18");
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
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

      if (labelCandidates.some((candidate) => candidate.id === p.id)) {
        const label = p.title.length > 25 ? `${p.title.slice(0, 23)}…` : p.title;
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
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let closest: string | null = null;
    let minDist = 34;
    for (const p of particles) {
      const dist = Math.hypot(p.x - x, p.y - y);
      if (dist < Math.max(minDist, p.radius + 8)) {
        minDist = dist;
        closest = p.id;
      }
    }
    selectParticle(closest);
  };

  return <canvas ref={canvasRef} onClick={handleClick} aria-label="Interactive idea map. Select a node to inspect it." className="absolute inset-0 h-full w-full cursor-crosshair" style={{ background: "#080b12" }} />;
}
