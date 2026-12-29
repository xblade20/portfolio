"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

interface Star {
  x: number;
  y: number;
  size: number;
  depth: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
  color: string;
}

const DARK_STARS = ["#fdf4ff", "#ff8cc8", "#fde047", "#67e8f9", "#c084fc", "#86efac"];
const LIGHT_STARS = ["#101010", "#ff5b49", "#7c3aed", "#0284c7", "#16a34a"];
const METEOR_COLORS = ["rgba(255, 59, 154, ", "rgba(0, 240, 255, ", "rgba(250, 204, 21, "];

export function SpaceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const isLight = theme === "light";
    const STAR_COLORS = isLight ? LIGHT_STARS : DARK_STARS;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars: Star[] = [];
    const meteors: Meteor[] = [];
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let scrollY = window.scrollY;
    let lastMeteorTime = performance.now();

    const seedStars = () => {
      stars.length = 0;
      const count = Math.min(185, Math.max(90, Math.floor((width * height) / 9200)));
      for (let i = 0; i < count; i++) {
        const depth = 0.25 + Math.random() * 0.95;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: (0.5 + Math.random() * 1.55) * depth,
          depth,
          alpha: 0.28 + Math.random() * 0.62,
          twinkleSpeed: 0.7 + Math.random() * 2.2,
          twinklePhase: Math.random() * Math.PI * 2,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        });
      }
    };

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / width - 0.5) * 28;
      targetPointerY = (e.clientY / height - 0.5) * 28;
    };

    const onScroll = () => {
      scrollY = Number.isFinite(window.scrollY) ? window.scrollY : 0;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;

    const renderFrame = (time: number) => {
      if (width <= 0 || height <= 0 || !Number.isFinite(width) || !Number.isFinite(height)) {
        if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const safeH = Math.max(1, height);
      const safeScroll = Number.isFinite(scrollY) ? scrollY : 0;
      const safePx = Number.isFinite(pointerX) ? pointerX : 0;
      const safePy = Number.isFinite(pointerY) ? pointerY : 0;

      ctx.clearRect(0, 0, width, safeH);

      // Vibrant Aurora Nebula clouds (or playful ink blobs in Butter Gold light theme)
      if (!isLight) {
        const g1y = safeH * 0.2 - ((safeScroll * 0.05) % safeH);
        const g1 = ctx.createRadialGradient(
          width * 0.14 - safePx * 0.4,
          g1y,
          10,
          width * 0.14 - safePx * 0.4,
          g1y,
          Math.max(width, safeH) * 0.52
        );
        g1.addColorStop(0, "rgba(255, 59, 154, 0.14)");
        g1.addColorStop(0.5, "rgba(168, 85, 247, 0.06)");
        g1.addColorStop(1, "rgba(8, 4, 20, 0)");
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, width, safeH);

        const g2y = safeH * 0.35 - ((safeScroll * 0.04) % Math.max(1, safeH * 0.7));
        const g2 = ctx.createRadialGradient(
          width * 0.86 + safePx * 0.35,
          g2y,
          20,
          width * 0.86 + safePx * 0.35,
          g2y,
          Math.max(width, safeH) * 0.5
        );
        g2.addColorStop(0, "rgba(0, 240, 255, 0.12)");
        g2.addColorStop(0.48, "rgba(74, 222, 128, 0.045)");
        g2.addColorStop(1, "rgba(8, 4, 20, 0)");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, width, safeH);

        const g3 = ctx.createRadialGradient(
          width * 0.48,
          safeH * 0.9,
          10,
          width * 0.48,
          safeH * 0.9,
          Math.max(width, safeH) * 0.46
        );
        g3.addColorStop(0, "rgba(255, 122, 24, 0.1)");
        g3.addColorStop(0.55, "rgba(250, 204, 21, 0.035)");
        g3.addColorStop(1, "rgba(8, 4, 20, 0)");
        ctx.fillStyle = g3;
        ctx.fillRect(0, 0, width, safeH);
      }

      pointerX += (targetPointerX - pointerX) * 0.045;
      pointerY += (targetPointerY - pointerY) * 0.045;

      const t = time * 0.001;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = ((s.x - safePx * s.depth) % width + width) % width;
        const py =
          ((s.y - safeScroll * 0.14 * s.depth - safePy * s.depth) % safeH + safeH) %
          safeH;
        const twinkle = prefersReduced
          ? 1
          : 0.65 + 0.35 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);

        ctx.globalAlpha = isLight ? s.alpha * 0.32 : s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.size, 0, Math.PI * 2);
        ctx.fill();

        if (s.size > 1.3) {
          ctx.globalAlpha = s.alpha * twinkle * 0.28;
          ctx.beginPath();
          ctx.arc(px, py, s.size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!isLight && !prefersReduced && time - lastMeteorTime > 3800 + Math.random() * 3200) {
        lastMeteorTime = time;
        meteors.push({
          x: Math.random() * width * 0.85,
          y: Math.random() * safeH * 0.4,
          vx: 8 + Math.random() * 4,
          vy: 4 + Math.random() * 2.5,
          life: 0,
          maxLife: 44 + Math.random() * 20,
          length: 85 + Math.random() * 65,
          color: METEOR_COLORS[Math.floor(Math.random() * METEOR_COLORS.length)],
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;

        const progress = m.life / m.maxLife;
        const opacity = Math.sin(progress * Math.PI) * 0.82;

        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * (m.length / 10),
          m.y - m.vy * (m.length / 10)
        );
        grad.addColorStop(0, `${m.color}${opacity})`);
        grad.addColorStop(0.5, `rgba(250, 204, 21, ${opacity * 0.45})`);
        grad.addColorStop(1, "rgba(8, 4, 20, 0)");

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * (m.length / 10), m.y - m.vy * (m.length / 10));
        ctx.stroke();

        if (m.life >= m.maxLife) meteors.splice(i, 1);
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [theme]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="orbital-grid absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)]" />
      <div
        className={`absolute inset-0 ${
          theme === "light"
            ? "bg-[radial-gradient(circle_at_top,transparent_35%,rgba(255,216,0,0.45)_100%)]"
            : "bg-[radial-gradient(circle_at_top,transparent_28%,rgba(8,4,20,0.82)_100%)]"
        }`}
      />
    </div>
  );
}
