"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { SKILL_GROUPS, type SkillGroup } from "@/data/portfolio";
import {
  CloudIcon,
  CodeIcon,
  CpuIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TerminalIcon,
} from "./Icons";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

function GroupIcon({ id }: { id: string }) {
  switch (id) {
    case "genai":
      return <CpuIcon className="h-5 w-5" />;
    case "backend":
      return <CodeIcon className="h-5 w-5" />;
    case "cloud":
      return <CloudIcon className="h-5 w-5" />;
    case "devops":
      return <TerminalIcon className="h-5 w-5" />;
    case "testing":
      return <ShieldCheckIcon className="h-5 w-5" />;
    default:
      return <SparklesIcon className="h-5 w-5" />;
  }
}

const ACCENT_STYLES: Record<
  SkillGroup["accent"],
  { icon: string; pillHover: string; border: string; glow: string }
> = {
  cyan: {
    icon: "border-cyan-300/40 bg-cyan-400/15 text-cyan-200",
    pillHover: "hover:border-cyan-300/55 hover:text-cyan-100",
    border: "group-hover:border-cyan-300/50",
    glow: "from-cyan-400/20 via-transparent to-transparent",
  },
  violet: {
    icon: "border-pink-400/40 bg-pink-500/15 text-pink-200",
    pillHover: "hover:border-pink-400/55 hover:text-pink-100",
    border: "group-hover:border-pink-400/50",
    glow: "from-pink-500/20 via-violet-500/10 to-transparent",
  },
  mint: {
    icon: "border-emerald-300/40 bg-emerald-400/15 text-emerald-200",
    pillHover: "hover:border-emerald-300/55 hover:text-emerald-100",
    border: "group-hover:border-emerald-300/50",
    glow: "from-emerald-400/20 via-transparent to-transparent",
  },
  sky: {
    icon: "border-amber-300/40 bg-amber-400/15 text-amber-200",
    pillHover: "hover:border-amber-300/55 hover:text-amber-100",
    border: "group-hover:border-amber-300/50",
    glow: "from-amber-400/20 via-orange-500/10 to-transparent",
  },
};

export function SkillsConstellation() {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".skill-sway-card", grid);
      cards.forEach((card, i) => {
        const col = i % 3;
        gsap.from(card, {
          x: col === 0 ? -36 : col === 2 ? 36 : 0,
          y: 44,
          rotation: col === 0 ? -2.2 : col === 2 ? 2.2 : 0.8,
          scale: 0.94,
          opacity: 0,
          duration: 0.82,
          delay: (i % 3) * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, grid);

    return () => ctx.revert();
  }, []);

  return (
    <section id="skills" className="relative z-10 px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Tech Constellation"
          title="Tools wired for AI, backend, and cloud velocity."
          description="From parsing repositories with Tree-sitter to shipping FastAPI services and multi-agent systems across Azure and AWS."
          accent="cyan"
        />

        <div
          ref={gridRef}
          className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {SKILL_GROUPS.map((group) => {
            const style = ACCENT_STYLES[group.accent];
            return (
              <div
                key={group.id}
                className={`skill-sway-card space-card space-card-hover group relative overflow-hidden rounded-2xl p-6 ${style.border}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${style.glow}`}
                  aria-hidden="true"
                />

                <div className="relative flex items-center justify-between gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${style.icon}`}
                  >
                    <GroupIcon id={group.id} />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-slate-500">
                    {group.code}
                  </span>
                </div>

                <h3 className="relative mt-5 font-display text-lg font-semibold text-slate-50">
                  {group.category}
                </h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-slate-400">
                  {group.description}
                </p>

                <div className="relative mt-5 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className={`rounded-lg border border-white/10 bg-[#050914]/70 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors duration-200 ${style.pillHover}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
