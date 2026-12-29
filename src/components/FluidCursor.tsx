"use client";

import { useEffect, useRef } from "react";

interface Drop {
  x: number;
  y: number;
  r: number;
}

export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Skip on touch devices and reduced-motion setups
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const TRAIL_LEN = 12;
    const trail: Drop[] = Array.from({ length: TRAIL_LEN }, () => ({
      x: -200,
      y: -200,
      r: 0,
    }));

    let targetX = -200;
    let targetY = -200;
    let active = false;
    let hovering = false;
    let lastMoveTime = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      lastMoveTime = performance.now();
      if (!active) {
        active = true;
        for (let i = 0; i < TRAIL_LEN; i++) {
          trail[i].x = targetX;
          trail[i].y = targetY;
        }
      }
      const el = e.target as HTMLElement | null;
      hovering = Boolean(
        el?.closest("a, button, input, textarea, [data-pop], article")
      );
    };

    const onPointerLeave = () => {
      active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      if (!active) return;

      const idleMs = now - lastMoveTime;
      const baseRadius = hovering ? 30 : 18;
      const fadeShrink = idleMs > 1800 ? 0.65 : 1;

      // Smooth spring-chain liquid ribbon
      trail[0].x += (targetX - trail[0].x) * 0.34;
      trail[0].y += (targetY - trail[0].y) * 0.34;
      trail[0].r += (baseRadius * fadeShrink - trail[0].r) * 0.22;

      for (let i = 1; i < TRAIL_LEN; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const follow = Math.max(0.2, 0.44 - i * 0.018);
        curr.x += (prev.x - curr.x) * follow;
        curr.y += (prev.y - curr.y) * follow;

        const dist = Math.hypot(prev.x - curr.x, prev.y - curr.y);
        const targetR =
          Math.max(0, baseRadius * (1 - i / (TRAIL_LEN + 1.5))) *
          fadeShrink *
          Math.min(1.15, 0.72 + dist * 0.016);
        curr.r += (targetR - curr.r) * 0.28;
      }

      // Draw pure white droplets — mix-blend-mode: difference auto-inverts every color underneath
      ctx.fillStyle = "#ffffff";
      for (let i = TRAIL_LEN - 1; i >= 0; i--) {
        const d = trail[i];
        if (d.r < 0.7) continue;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] mix-blend-difference"
    />
  );
}
