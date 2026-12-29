"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { SHOWCASE_SLIDES, type ShowcaseSlide } from "@/data/portfolio";
import { ArrowUpRightIcon, SparklesIcon } from "./Icons";
import { SectionHeader } from "./SectionHeader";

gsap.registerPlugin(ScrollTrigger);

const ACCENT_MAP: Record<
  ShowcaseSlide["accent"],
  { border: string; badge: string; glow: string; chip: string; indexText: string }
> = {
  cyan: {
    border: "border-cyan-300/35 hover:border-cyan-200/75",
    badge: "border-cyan-300/40 bg-cyan-400/15 text-cyan-200",
    glow: "from-cyan-400/25 via-violet-500/10 to-transparent",
    chip: "border-cyan-300/30 bg-cyan-400/12 text-cyan-100",
    indexText: "text-cyan-300/35",
  },
  violet: {
    border: "border-pink-400/35 hover:border-pink-300/75",
    badge: "border-pink-400/40 bg-pink-500/15 text-pink-200",
    glow: "from-pink-500/25 via-violet-500/12 to-transparent",
    chip: "border-pink-400/30 bg-pink-500/12 text-pink-100",
    indexText: "text-pink-400/35",
  },
  sky: {
    border: "border-amber-300/35 hover:border-amber-200/75",
    badge: "border-amber-300/40 bg-amber-400/15 text-amber-200",
    glow: "from-amber-400/22 via-orange-500/12 to-transparent",
    chip: "border-amber-300/30 bg-amber-400/12 text-amber-100",
    indexText: "text-amber-300/35",
  },
  mint: {
    border: "border-emerald-300/35 hover:border-emerald-200/75",
    badge: "border-emerald-300/40 bg-emerald-400/15 text-emerald-200",
    glow: "from-emerald-400/22 via-cyan-400/12 to-transparent",
    chip: "border-emerald-300/30 bg-emerald-400/12 text-emerald-100",
    indexText: "text-emerald-300/35",
  },
};

export function HorizontalShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    if (!section || !track) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".h-slide-card", track);
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - section.clientWidth + 96);

      const skewTo = gsap.quickTo(cards, "skewX", {
        duration: 0.35,
        ease: "power3.out",
      });

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getScrollAmount() + 260}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progress) {
              progress.style.transform = `scaleX(${self.progress})`;
            }
            const clamped = gsap.utils.clamp(-5, 5, self.getVelocity() / -420);
            skewTo(clamped);
          },
          onLeave: () => skewTo(0),
          onLeaveBack: () => skewTo(0),
        },
      });

      // Individual sway-in depth rotation as each card crosses the viewport
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: i % 2 === 0 ? 28 : -20, rotate: i % 2 === 0 ? -1.4 : 1.4 },
          {
            y: i % 2 === 0 ? -12 : 16,
            rotate: i % 2 === 0 ? 1 : -1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative z-10 overflow-hidden py-20 md:flex md:h-screen md:min-h-[700px] md:max-h-[960px] md:flex-col md:justify-center md:pt-24 md:pb-10"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            label="Orbital Glide"
            title="Scroll down to drift through what I build."
            description="Vertical scroll smoothly translates sideways across the four pillars of my GenAI engineering craft."
            accent="violet"
          />
          <div className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-cyan-300/80 uppercase md:flex">
            <span>Glide Horizontally</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 rotate-45" />
          </div>
        </div>
      </div>

      {/* Horizontal track */}
      <div className="mt-8 w-full overflow-x-auto px-6 pb-3 md:mt-7 md:overflow-visible md:px-10 lg:px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 md:w-max md:snap-none md:gap-8"
        >
          {SHOWCASE_SLIDES.map((slide) => {
            const style = ACCENT_MAP[slide.accent];
            return (
              <article
                key={slide.id}
                className={`h-slide-card space-card group relative flex w-[84vw] max-w-[430px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-colors duration-300 sm:p-7 md:w-[420px] ${style.border}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${style.glow}`}
                  aria-hidden="true"
                />

                <div className="relative">
                  <div className="flex items-start justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium tracking-[0.16em] uppercase ${style.badge}`}
                    >
                      <SparklesIcon className="h-3 w-3" />
                      {slide.tag}
                    </span>
                    <span
                      className={`font-display text-5xl font-bold leading-none ${style.indexText}`}
                    >
                      {slide.index}
                    </span>
                  </div>

                  <h3 className="mt-8 font-display text-2xl font-bold leading-tight text-slate-50 sm:text-[1.7rem]">
                    {slide.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {slide.description}
                  </p>
                </div>

                <div className="relative mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-5">
                  {slide.highlights.map((h) => (
                    <span
                      key={h}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium ${style.chip}`}
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Horizontal rail progress indicator */}
      <div className="mx-auto mt-8 hidden w-full max-w-6xl px-6 sm:px-10 md:block">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-pink-500 via-amber-300 via-emerald-400 to-cyan-400 shadow-[0_0_14px_rgba(255,59,154,0.85)]"
          />
        </div>
      </div>
    </section>
  );
}
