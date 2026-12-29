"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { IMPACT_METRICS, PROFILE, type MetricItem } from "@/data/portfolio";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

const ACCENT_MAP: Record<MetricItem["accent"], { text: string; line: string; glow: string }> = {
  cyan: {
    text: "text-pink-300",
    line: "from-pink-500 via-orange-400 to-transparent",
    glow: "group-hover:border-pink-400/55",
  },
  mint: {
    text: "text-emerald-300",
    line: "from-emerald-400 via-cyan-300 to-transparent",
    glow: "group-hover:border-emerald-300/55",
  },
  violet: {
    text: "text-amber-300",
    line: "from-amber-300 via-orange-400 to-transparent",
    glow: "group-hover:border-amber-300/55",
  },
  sky: {
    text: "text-cyan-300",
    line: "from-cyan-300 via-violet-400 to-transparent",
    glow: "group-hover:border-cyan-300/55",
  },
};

export function AboutMetrics() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-sway-copy", {
        x: -34,
        y: 26,
        rotation: -1.1,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      });

      const cards = gsap.utils.toArray<HTMLElement>(".metric-sway-card", el);
      cards.forEach((card, i) => {
        gsap.from(card, {
          x: i % 2 === 0 ? 32 : 48,
          y: 36,
          rotation: i % 2 === 0 ? 2 : -2,
          scale: 0.94,
          opacity: 0,
          duration: 0.85,
          delay: i * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });

        // Subtle continuous sway drift as user scrolls past
        gsap.to(card, {
          y: i % 2 === 0 ? -14 : 12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          },
        });
      });

      // Count-up numbers driven by GSAP
      gsap.utils.toArray<HTMLElement>(".gsap-counter", el).forEach((numEl) => {
        const target = parseFloat(numEl.dataset.target || "0");
        const prefix = numEl.dataset.prefix || "";
        const suffix = numEl.dataset.suffix || "";
        const isDecimal = !Number.isInteger(target);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.35,
          ease: "power2.out",
          scrollTrigger: {
            trigger: numEl,
            start: "top 88%",
            once: true,
          },
          onUpdate: () => {
            numEl.textContent = `${prefix}${isDecimal ? obj.val.toFixed(1) : Math.round(obj.val)}${suffix}`;
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 px-6 py-24 sm:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <SectionHeader
              label="About"
              title="Turning ambiguous ideas into shipping AI software."
              accent="cyan"
            />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-300 sm:text-[17px]">
              {PROFILE.summaryParagraphs.map((paragraph, i) => (
                <p key={i} className="about-sway-copy">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="about-sway-copy mt-8 flex flex-wrap gap-3 font-mono text-xs text-slate-300">
              <span className="rounded-lg border border-white/10 bg-[#080f22]/75 px-3 py-1.5">
                BASE: <strong className="text-cyan-300">Noida, IN</strong>
              </span>
              <span className="rounded-lg border border-white/10 bg-[#080f22]/75 px-3 py-1.5">
                ROLE: <strong className="text-violet-300">Project Engineer</strong>
              </span>
              <span className="rounded-lg border border-white/10 bg-[#080f22]/75 px-3 py-1.5">
                FOCUS: <strong className="text-emerald-300">Production GenAI</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {IMPACT_METRICS.map((metric) => {
              const style = ACCENT_MAP[metric.accent];
              const isDecimal = !Number.isInteger(metric.value);
              return (
                <div
                  key={metric.label}
                  className={`metric-sway-card space-card space-card-hover group relative overflow-hidden rounded-2xl p-6 ${style.glow}`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.line} opacity-75`}
                  />
                  <div
                    className={`font-display text-4xl font-bold tracking-tight tabular-nums sm:text-[2.75rem] ${style.text}`}
                  >
                    <span
                      className="gsap-counter"
                      data-target={metric.value}
                      data-prefix={metric.prefix ?? ""}
                      data-suffix={metric.suffix}
                    >
                      {metric.prefix ?? ""}
                      {isDecimal ? metric.value.toFixed(1) : metric.value}
                      {metric.suffix}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-xs font-semibold tracking-[0.14em] text-slate-200 uppercase">
                    {metric.label}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {metric.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
