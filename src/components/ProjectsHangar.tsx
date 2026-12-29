"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { ArrowUpRightIcon, GitHubIcon, PlayIcon, SparklesIcon } from "./Icons";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES: ProjectCategory[] = [
  "All",
  "GenAI & AI",
  "Games & Fun",
  "Automation & Web",
];

const ACCENT_STYLE: Record<
  ProjectItem["accent"],
  { badge: string; glowColor: string; halo: string }
> = {
  cyan: {
    badge: "border-cyan-400/35 bg-cyan-400/10 text-cyan-200",
    glowColor: "rgba(34, 211, 238, 0.16)",
    halo: "bg-cyan-400/30",
  },
  violet: {
    badge: "border-violet-400/35 bg-violet-400/10 text-violet-200",
    glowColor: "rgba(168, 85, 247, 0.18)",
    halo: "bg-pink-500/30",
  },
  mint: {
    badge: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
    glowColor: "rgba(52, 211, 153, 0.16)",
    halo: "bg-emerald-400/30",
  },
  sky: {
    badge: "border-sky-400/35 bg-sky-400/10 text-sky-200",
    glowColor: "rgba(56, 189, 248, 0.16)",
    halo: "bg-orange-400/30",
  },
};

function ProjectCard({ project }: { project: ProjectItem }) {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const style = ACCENT_STYLE[project.accent];

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.94, y: 24, rotate: -0.8 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 12 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className="project-sway-card space-card space-card-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 sm:p-7"
    >
      {/* Buttermax-inspired expanding color halo circle on hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-2xl opacity-0 scale-50 transition-all duration-500 ease-[cubic-bezier(0.22,1.4,0.36,1)] group-hover:opacity-100 group-hover:scale-[1.75] ${style.halo}`}
      />

      {/* Subtle hover marquee title drifting behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-[0.07]"
      >
        <div className="card-marquee-track flex w-max gap-8 whitespace-nowrap font-display text-6xl font-black uppercase tracking-tight">
          <span>{project.title}</span>
          <span>{project.title}</span>
          <span>{project.title}</span>
          <span>{project.title}</span>
        </div>
      </div>

      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${spot.x}px ${spot.y}px, ${style.glowColor}, transparent 62%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] uppercase ${style.badge}`}
        >
          {project.featured && <SparklesIcon className="h-3 w-3" />}
          {project.badge}
        </span>

        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
            aria-label={`View ${project.title} on GitHub`}
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
        )}
      </div>

      <h3 className="relative mt-5 font-display text-xl font-bold text-slate-50 transition-colors group-hover:text-white">
        {project.title}
      </h3>
      <p className="relative mt-1 font-mono text-[11px] text-slate-400">
        {project.subtitle}
      </p>

      <p className="relative mt-4 flex-1 text-sm leading-relaxed text-slate-300">
        {project.description}
      </p>

      <div className="relative mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-slate-300"
          >
            {tag}
          </span>
        ))}
      </div>

      {(project.liveUrl || project.githubUrl) && (
        <div className="relative mt-4 flex flex-wrap items-center gap-2.5">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 px-3.5 py-2 font-mono text-[11px] font-bold text-slate-950 shadow-[0_0_20px_-6px_rgba(255,59,154,0.75)] transition duration-200 hover:scale-[1.03] hover:shadow-[0_0_26px_-4px_rgba(255,122,24,0.9)]"
            >
              <PlayIcon className="h-3 w-3" />
              <span>Try it Live</span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 font-mono text-[11px] font-medium text-cyan-200 transition hover:border-cyan-300/55 hover:text-cyan-100"
            >
              <span>Code</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
}

export function ProjectsHangar() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("All");
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".filter-bar-sway", {
        x: 32,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const filtered =
    activeCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 px-6 py-24 sm:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            label="Projects"
            title="AI builds & fun weekend launches."
            description="Open-source experiments, multi-agent systems, test automation, and playful side builds straight from GitHub."
            accent="mint"
          />

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="filter-bar-sway flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#070d1e]/80 p-1.5 backdrop-blur-md"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative cursor-pointer rounded-xl px-3.5 py-2 font-mono text-[11px] font-medium transition-colors duration-200 ${
                    isActive ? "text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 -z-0 rounded-xl bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 shadow-[0_0_22px_-6px_rgba(255,59,154,0.85)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
