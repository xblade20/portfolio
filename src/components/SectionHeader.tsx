"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export function SectionHeader({
  label,
  title,
  description,
  accent = "cyan",
}: {
  label: string;
  title: string;
  description?: string;
  accent?: "cyan" | "violet" | "mint";
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".sh-reveal"), {
        y: 28,
        x: -10,
        rotation: -0.7,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
      });
    }, el);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting || entry?.boundingClientRect.top < window.innerHeight) {
          gsap.to(el.querySelectorAll(".sh-reveal"), {
            opacity: 1,
            y: 0,
            x: 0,
            rotation: 0,
            duration: 0.55,
            overwrite: "auto",
          });
          io.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, []);

  const accentText =
    accent === "violet"
      ? "text-pink-200 border-pink-400/35 bg-pink-500/12"
      : accent === "mint"
        ? "text-amber-200 border-amber-300/35 bg-amber-400/12"
        : "text-cyan-200 border-cyan-300/35 bg-cyan-400/12";

  return (
    <div ref={ref} className="max-w-2xl">
      <div
        className={`sh-reveal inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.18em] uppercase ${accentText}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        <span>{label}</span>
      </div>
      <h2 className="sh-reveal mt-4 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
        {title}
      </h2>
      {description && (
        <p className="sh-reveal mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
