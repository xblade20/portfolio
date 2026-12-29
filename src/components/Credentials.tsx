"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { CERTIFICATIONS, EDUCATION } from "@/data/portfolio";
import { AwardIcon, GraduationCapIcon } from "./Icons";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function Credentials() {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(grid.querySelectorAll(".cred-sway-card"), {
        y: 42,
        x: (i: number) => (i === 0 ? -30 : i === 2 ? 30 : 0),
        rotation: (i: number) => (i === 0 ? -2 : i === 2 ? 2 : 0.6),
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: grid,
          start: "top 86%",
          once: true,
        },
      });
    }, grid);

    return () => ctx.revert();
  }, []);

  return (
    <section id="credentials" className="relative z-10 px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          label="Credentials"
          title="Verified flight clearances & foundation."
          description="Google Cloud certified in Gemini agent development and deployment, backed by a Computer Science & Engineering degree."
          accent="violet"
        />

        <div ref={gridRef} className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {CERTIFICATIONS.map((cert) => {
            const isCyan = cert.accent === "cyan";
            return (
              <div
                key={cert.id}
                className="cred-sway-card space-card space-card-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${
                    isCyan
                      ? "from-cyan-300 via-emerald-300 to-transparent"
                      : "from-pink-500 via-amber-300 to-transparent"
                  }`}
                />
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                        isCyan
                          ? "border-cyan-400/35 bg-cyan-400/10 text-cyan-300"
                          : "border-violet-400/35 bg-violet-400/10 text-violet-300"
                      }`}
                    >
                      <AwardIcon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-slate-300">
                      {cert.year}
                    </span>
                  </div>

                  <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                    {cert.issuer}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-slate-50">
                    {cert.title}
                  </h3>
                </div>

                <div className="mt-6 border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.18em] text-slate-500">
                  ID // {cert.code}
                </div>
              </div>
            );
          })}

          <div className="cred-sway-card space-card space-card-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-400 to-transparent" />
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-400/10 text-emerald-300">
                  <GraduationCapIcon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-slate-300">
                  {EDUCATION.year}
                </span>
              </div>

              <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                Education
              </p>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug text-slate-50">
                {EDUCATION.degree}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">{EDUCATION.institution}</p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.18em] text-slate-500">
              ID // {EDUCATION.code}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
