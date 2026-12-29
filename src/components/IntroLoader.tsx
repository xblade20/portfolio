"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";

export function IntroLoader() {
  const [done, setDone] = useState(false);
  const [phase, setPhase] = useState<"loading" | "reveal">("loading");
  const [percent, setPercent] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const initialThemeRef = useRef(theme);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }

    const activeTheme = initialThemeRef.current;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const loadDuration = 780;
    const revealDuration = 680;
    const start = performance.now();
    let rafId = 0;

    // Halftone dot-grid reveal canvas (inspired by Buttermax transition)
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawDots = (progress: number) => {
      if (!canvas || !ctx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Cover fill: near-black in light mode, vivid obsidian-violet in dark mode
      ctx.fillStyle = activeTheme === "light" ? "#101010" : "#0e0621";
      const cell = w < 640 ? 44 : 56;
      const cols = Math.ceil(w / cell) + 1;
      const rows = Math.ceil(h / cell) + 1;
      const maxR = cell * 0.78;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = c * cell + cell * 0.5;
          const cy = r * cell + cell * 0.5;
          // Wave delay sweeping diagonally from center/top-left
          const dist = Math.hypot(c / cols - 0.5, r / rows - 0.5) / 0.72;
          const local = Math.min(1, Math.max(0, (progress - dist * 0.42) / 0.58));
          const eased = 1 - Math.pow(1 - local, 3);
          const radius = maxR * (1 - eased);
          if (radius > 0.6) {
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = (now: number) => {
      const elapsed = now - start;

      if (elapsed < loadDuration) {
        const p = Math.min(1, elapsed / loadDuration);
        const eased = 1 - Math.pow(1 - p, 2.2);
        setPercent(Math.round(eased * 100));
        drawDots(0);
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (elapsed === loadDuration || elapsed - loadDuration < revealDuration) {
        setPhase("reveal");
        setPercent(100);
        const rp = Math.min(1, (elapsed - loadDuration) / revealDuration);
        drawDots(rp);
        rafId = requestAnimationFrame(tick);
        return;
      }

      document.documentElement.style.overflow = prevOverflow;
      setDone(true);
    };

    // Initial full solid fill
    drawDots(0);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (done) return null;

  const isLight = theme === "light";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      <div
        className={`relative z-10 flex flex-col items-center transition-all duration-300 ${
          phase === "reveal" ? "scale-110 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Geometric orbital emblem with 4 pulsing corner dots */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span
            className={`absolute left-0 top-0 h-2.5 w-2.5 rounded-full animate-pulse ${
              isLight ? "bg-[#ffd800]" : "bg-pink-400"
            }`}
          />
          <span
            className={`absolute right-0 top-0 h-2.5 w-2.5 rounded-full animate-pulse [animation-delay:120ms] ${
              isLight ? "bg-[#ffd800]" : "bg-cyan-300"
            }`}
          />
          <span
            className={`absolute bottom-0 left-0 h-2.5 w-2.5 rounded-full animate-pulse [animation-delay:240ms] ${
              isLight ? "bg-[#ffd800]" : "bg-amber-300"
            }`}
          />
          <span
            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full animate-pulse [animation-delay:360ms] ${
              isLight ? "bg-[#ffd800]" : "bg-emerald-400"
            }`}
          />

          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-bold tracking-tight shadow-2xl ${
              isLight
                ? "bg-[#ffd800] text-[#101010]"
                : "bg-gradient-to-br from-pink-500 via-orange-400 to-cyan-300 text-slate-950"
            }`}
          >
            RS
          </div>
        </div>

        <div className="mt-5 font-mono text-xs font-bold tracking-[0.28em] text-white/90 uppercase tabular-nums">
          {String(percent).padStart(3, "0")}%
        </div>
      </div>
    </div>
  );
}
