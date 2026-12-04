"use client";
import { useEffect, useRef } from "react";

type Particle = {
  x: number; y: number;
  vx: number; vy: number;
  r: number; label: string;
  color: string;
};

const IDEAS = ["AI", "Physics", "Idea", "Code", "Art", "Music", "Math", "Mind", "Data", "Dream"];

export default function ParticleHero() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let particles: Particle[] = [];
    let sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = (cw: number, ch: number) => {
      const colors = ["#22d3ee", "#a78bfa", "#f472b6", "#facc15", "#34d399"];
      particles = [];
      for (let i = 0; i < 22; i++) {
        particles.push({
          x: Math.random() * Math.max(cw, 100),
          y: Math.random() * Math.max(ch, 100),
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          r: 16 + Math.random() * 16,
          label: IDEAS[i % IDEAS.length],
          color: colors[i % colors.length],
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init(rect.width, rect.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      ctx.clearRect(0, 0, cw, ch);

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < 120) {
            ctx.strokeStyle = `rgba(34,211,238,${(1 - d / 120) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
          // Collision -> spark burst. Visual only. Real synthesis is Parent A x Parent B in Synthesize, not collision.
          if (d < a.r + b.r) {
            a.vx *= -1; a.vy *= -1; b.vx *= -1; b.vy *= -1;
            // FIX: Old code pushed 8 sparks every frame while particles overlapped.
            // That grew sparks array forever and lagged the page. Cap it.
            if (sparks.length < 120) {
              for (let k = 0; k < 8; k++) {
                sparks.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, life: 1 });
              }
            }
          }
        }
      }

      sparks = sparks.filter(s => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.life -= 0.02;
        ctx.fillStyle = `rgba(250,204,21,${Math.max(s.life, 0)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < p.r || p.x > cw - p.r) p.vx *= -1;
        if (p.y < p.r || p.y > ch - p.r) p.vy *= -1;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "rgba(0,0,0,0.1)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "white";
        ctx.font = "600 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.label, p.x, p.y + 4);
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
      <canvas ref={ref} className="h-[280px] w-full" />
      <div className="pointer-events-none absolute left-5 top-5">
        <h2 className="text-2xl font-bold text-white">Living Knowledge Physics</h2>
        <p className="mt-1 max-w-md text-sm text-white/70">
          Ideas become particles. Forces act on them. Collisions birth entirely new concepts.
        </p>
        <span className="mt-3 inline-block rounded-full bg-cyan-400/20 px-3 py-1 text-xs text-cyan-300">
          ● Live Simulation — Collisions = New Ideas
        </span>
      </div>
    </div>
  );
}
