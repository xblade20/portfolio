"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { EXPERIENCES } from "@/data/portfolio";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function ExperienceTimeline() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const beam = beamRef.current;
    if (!timeline || !beam) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beam,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timeline,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.7,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".exp-sway-card", timeline).forEach((card, idx) => {
        gsap.from(card, {
          x: idx % 2 === 0 ? 48 : -36,
          y: 34,
          rotation: idx % 2 === 0 ? 1.5 : -1.5,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, timeline);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="relative z-10 px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Experience"
          title="Building real-world GenAI engineering workflows."
          description="Generalised highlights from my role designing LLM-powered developer tooling, automation pipelines, and cloud deployments."
          accent="violet"
        />

        <div ref={timelineRef} className="relative mt-14 pl-8 sm:pl-12">
          <div
            className="absolute bottom-2 left-[11px] top-2 w-[2px] rounded-full bg-white/10 sm:left-[15px]"
            aria-hidden="true"
          />
          <div
            ref={beamRef}
            className="absolute bottom-2 left-[11px] top-2 w-[3px] origin-top rounded-full bg-gradient-to-b from-pink-500 via-amber-300 via-emerald-400 to-cyan-400 shadow-[0_0_18px_rgba(255,59,154,0.85)] sm:left-[15px]"
            aria-hidden="true"
          />

          <div className="space-y-10">
            {EXPERIENCES.map((exp) => {
              const isCyan = exp.accent === "cyan";
              const nodeColor = isCyan
                ? "border-cyan-300 bg-cyan-400/25 shadow-[0_0_18px_rgba(34,211,238,0.85)]"
                : "border-violet-300 bg-violet-400/25 shadow-[0_0_18px_rgba(168,85,247,0.85)]";
              const badgeColor = isCyan
                ? "border-cyan-400/35 bg-cyan-400/10 text-cyan-200"
                : "border-violet-400/35 bg-violet-400/10 text-violet-200";
              const bulletDot = isCyan ? "bg-cyan-400" : "bg-violet-400";

              return (
                <article key={exp.id} className="exp-sway-card relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-8 top-7 flex h-6 w-6 items-center justify-center rounded-full border-2 sm:-left-12 sm:h-8 sm:w-8 ${nodeColor}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCyan ? "bg-cyan-200" : "bg-violet-200"
                      }`}
                    />
                  </span>

                  <div className="space-card space-card-hover rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.16em] uppercase ${badgeColor}`}
                          >
                            {exp.badge}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {exp.period}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-2xl font-bold text-slate-50">
                          {exp.role}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-cyan-300/90">
                          {exp.organization} ·{" "}
                          <span className="text-slate-400">{exp.location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-white/10 bg-[#050914]/65 p-4">
                      <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-200 uppercase">
                        {exp.focusTitle}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {exp.focusSubtitle}
                      </p>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]"
                        >
                          <span
                            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${bulletDot}`}
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
