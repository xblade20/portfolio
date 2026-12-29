"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/data/portfolio";
import { useSmoothScroll } from "./SmoothScrollProvider";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });
  const { scrollTo } = useSmoothScroll();
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-28% 0px -45% 0px", threshold: [0.1, 0.35, 0.65] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/5">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-pink-500 via-amber-300 via-emerald-400 to-cyan-400 shadow-[0_0_16px_rgba(255,59,154,0.85)]"
          style={{ scaleX }}
        />
      </div>

      <nav
        aria-label="Section navigation dots"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 2xl:flex"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(`#${item.id}`)}
              className="group flex cursor-pointer items-center gap-2.5 py-0.5 focus-visible:outline-cyan-400"
              aria-label={`Scroll to ${item.label}`}
              aria-current={isActive ? "true" : undefined}
            >
              <span
                className={`font-mono text-[10px] tracking-[0.2em] uppercase transition-all duration-200 ${
                  isActive
                    ? "translate-x-0 text-cyan-300 opacity-100"
                    : "translate-x-1 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.95)]"
                    : "h-1.5 w-1.5 bg-slate-600 group-hover:bg-violet-400"
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
