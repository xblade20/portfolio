"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/data/portfolio";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  SparklesIcon,
  TerminalIcon,
} from "./Icons";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { WarpFieldHero, type HeroMode } from "./WarpFieldHero";

gsap.registerPlugin(ScrollTrigger);

const HERO_MODES: Array<{ id: HeroMode; label: string; hint: string }> = [
  { id: "letters", label: "Letter Storm", hint: "AI Glyphs" },
  { id: "keycaps", label: "Keycap Drift", hint: "3D Keys" },
  { id: "warp", label: "Prism Warp", hint: "Hyperspace" },
];

const SIGNAL_LINES = [
  { cmd: "status", out: "Building GenAI tools & multi-agent workflows" },
  { cmd: "stack", out: "Python · FastAPI · LangGraph · Azure · AWS" },
  { cmd: "vibe", out: "Exploring new AI trends & neon side builds" },
];

export function Hero() {
  const [heroMode, setHeroMode] = useState<HeroMode>("letters");
  const [signalIdx, setSignalIdx] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const id = window.setInterval(() => {
      setSignalIdx((prev) => (prev + 1) % SIGNAL_LINES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-enter", {
        y: 38,
        x: -16,
        rotation: -1.1,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".hero-panel", {
        y: 44,
        x: 24,
        rotation: 1.8,
        scale: 0.95,
        opacity: 0,
        duration: 1.0,
        delay: 0.2,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.to(grid, {
        y: -75,
        scale: 0.96,
        opacity: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom 20%",
          scrub: 0.75,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const currentSignal = SIGNAL_LINES[signalIdx];

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden px-6 pb-20 pt-28 sm:px-10 lg:pt-32"
    >
      {/* Full-bleed Three.js interactive WebGL backdrop */}
      <WarpFieldHero mode={heroMode} />

      <div
        ref={gridRef}
        className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left: Editorial colorful display column */}
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="hero-enter inline-flex items-center gap-2 rounded-full border border-pink-400/40 bg-[#120829]/80 px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-pink-200 uppercase shadow-[0_0_26px_-8px_rgba(255,59,154,0.75)] backdrop-blur-md">
            <SparklesIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>{PROFILE.availability}</span>
          </div>

          <h1 className="hero-enter mt-6 font-display text-5xl font-bold leading-[1.01] tracking-tight sm:text-6xl lg:text-[4.85rem]">
            <span className="text-fuchsia-50">Hey, I&apos;m </span>
            <br className="hidden sm:block" />
            <span className="text-gradient-space text-glow-cyan">{PROFILE.name}</span>
          </h1>

          <p className="hero-enter mt-4 inline-flex items-center gap-2.5 font-mono text-sm font-semibold tracking-[0.14em] uppercase sm:text-base">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-pink-400 to-cyan-300 shadow-[0_0_12px_rgba(255,59,154,0.9)]" />
            <span className="text-gradient-aurora">{PROFILE.role}</span>
          </p>

          <p className="hero-enter mt-6 max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
            {PROFILE.tagline}
          </p>

          {/* Primary action row */}
          <div className="hero-enter mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollTo("#showcase")}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_32px_-6px_rgba(255,59,154,0.85)] transition duration-200 hover:scale-[1.03] hover:shadow-[0_0_40px_-4px_rgba(255,122,24,0.9)]"
            >
              <span>Explore My Craft</span>
              <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <a
              href={PROFILE.resumeUrl}
              download="Rahul_Sharma_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/45 bg-[#0e0724]/80 px-5 py-3.5 text-sm font-semibold text-cyan-200 shadow-[0_0_24px_-10px_rgba(0,240,255,0.7)] backdrop-blur-md transition duration-200 hover:scale-[1.02] hover:border-cyan-200 hover:bg-cyan-400/15"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>Resume PDF</span>
            </a>

            <button
              type="button"
              onClick={() => scrollTo("#contact")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-violet-400/35 bg-violet-500/15 px-5 py-3.5 text-sm font-medium text-violet-100 backdrop-blur-md transition duration-200 hover:border-pink-400/55 hover:bg-pink-500/20"
            >
              <MailIcon className="h-4 w-4 text-pink-300" />
              <span>Let&apos;s Talk</span>
            </button>
          </div>

          <div className="hero-enter mt-8 flex flex-wrap items-center gap-3 text-xs font-mono text-slate-300">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#120829]/80 px-4 py-2 text-slate-100 backdrop-blur-md transition hover:border-cyan-300/60 hover:text-cyan-200"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>{PROFILE.githubHandle}</span>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#120829]/80 px-4 py-2 text-slate-100 backdrop-blur-md transition hover:border-pink-400/60 hover:text-pink-200"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>

            <span className="rounded-full border border-white/10 bg-[#120829]/65 px-4 py-2 text-slate-400 backdrop-blur-md">
              {PROFILE.location}
            </span>
          </div>
        </div>

        {/* Right: Prismatic Live Console + 3D Mode Switcher */}
        <div className="hero-panel flex flex-col gap-4 lg:col-span-5">
          <div className="prism-border rounded-3xl p-6 shadow-[0_24px_70px_-20px_rgba(255,59,154,0.3)]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.9)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.8)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(74,222,128,0.85)]" />
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-cyan-200 uppercase">
                <TerminalIcon className="h-3.5 w-3.5 text-pink-300" />
                live_signal.py
              </span>
            </div>

            <div className="mt-5 min-h-[78px] font-mono text-xs sm:text-[13px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSignal.cmd}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32 }}
                  className="space-y-2"
                >
                  <div className="text-pink-300">
                    <span className="text-amber-300">❯</span> get_{currentSignal.cmd}()
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#080414]/80 px-3.5 py-2.5 leading-relaxed text-cyan-200">
                    &quot;{currentSignal.out}&quot;
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Quick Snapshot Bento */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-pink-400/25 bg-pink-500/10 p-3 text-center">
                <div className="font-display text-xl font-bold text-pink-200">2.5+</div>
                <div className="mt-0.5 font-mono text-[9px] tracking-wider text-slate-300 uppercase">
                  Yrs GenAI
                </div>
              </div>
              <div className="rounded-xl border border-amber-300/25 bg-amber-400/10 p-3 text-center">
                <div className="font-display text-xl font-bold text-amber-200">2</div>
                <div className="mt-0.5 font-mono text-[9px] tracking-wider text-slate-300 uppercase">
                  GCP Certs
                </div>
              </div>
              <div className="rounded-xl border border-cyan-300/25 bg-cyan-400/10 p-3 text-center">
                <div className="font-display text-xl font-bold text-cyan-200">8+</div>
                <div className="mt-0.5 font-mono text-[9px] tracking-wider text-slate-300 uppercase">
                  GH Repos
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 3D Hero Backdrop Switcher */}
          <div className="space-card rounded-2xl p-3">
            <div className="mb-2 flex items-center justify-between px-1.5">
              <span className="font-mono text-[10px] tracking-[0.18em] text-slate-300 uppercase">
                3D Scene Mode
              </span>
              <span className="font-mono text-[10px] text-pink-300">
                Move cursor · Scroll
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Switch 3D background mode">
              {HERO_MODES.map((m) => {
                const active = heroMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setHeroMode(m.id)}
                    className={`relative cursor-pointer rounded-xl px-2.5 py-2 text-center ${
                      active
                        ? "text-slate-950"
                        : "border border-white/10 bg-[#080414]/65 text-slate-300 transition-colors hover:border-pink-400/40 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-mode-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-0 rounded-xl bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-300 shadow-[0_0_20px_-6px_rgba(255,59,154,0.85)]"
                      />
                    )}
                    <span className="relative z-10 block font-mono text-[10px] font-bold">
                      {m.label}
                    </span>
                    <span
                      className={`relative z-10 block font-mono text-[9px] ${
                        active ? "text-slate-800" : "text-slate-500"
                      }`}
                    >
                      {m.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={() => scrollTo("#about")}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-1.5 text-slate-300 transition hover:text-amber-300 sm:flex"
        aria-label="Scroll down to About section"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase">
          Scroll to explore
        </span>
        <span className="animate-bounce">
          <ArrowDownIcon className="h-4 w-4" />
        </span>
      </button>
    </section>
  );
}
