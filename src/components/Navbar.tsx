"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { NAV_ITEMS, PROFILE } from "@/data/portfolio";
import { CloseIcon, DownloadIcon, MenuIcon, RocketIcon } from "./Icons";
import { useSmoothScroll } from "./SmoothScrollProvider";

export function Navbar() {
  const { scrollTo } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -50% 0px", threshold: [0.1, 0.35, 0.65] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-6">
      <motion.div
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl border px-4 py-2.5 transition-all duration-300 sm:px-5 ${
          scrolled
            ? "border-pink-400/25 bg-[#0e0722]/88 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.9),0_0_28px_-14px_rgba(255,59,154,0.5)] backdrop-blur-xl"
            : "border-white/12 bg-[#0e0722]/55 backdrop-blur-md"
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="group flex cursor-pointer items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 via-orange-400 to-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(255,59,154,0.75)] transition-transform duration-300 group-hover:scale-105">
            <RocketIcon className="h-4 w-4" />
          </span>
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-fuchsia-50 sm:text-[13px]">
            {PROFILE.shortMark}
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.filter((i) => i.id !== "home").map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium tracking-wide transition-colors duration-200 ${
                  isActive ? "text-amber-200" : "text-slate-200 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-pink-400/35 bg-gradient-to-r from-pink-500/20 via-orange-400/15 to-cyan-400/20"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={PROFILE.resumeUrl}
            download="Rahul_Sharma_Resume.pdf"
            className="hidden items-center gap-1.5 rounded-lg border border-cyan-300/40 bg-cyan-400/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition hover:border-cyan-200 hover:bg-cyan-400/20 sm:inline-flex"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-100 transition hover:border-pink-400/50 hover:text-pink-200 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            aria-label="Mobile navigation"
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-pink-400/25 bg-[#0e0722]/96 p-3 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm transition ${
                    activeId === item.id
                      ? "border border-pink-400/30 bg-pink-500/15 text-amber-200"
                      : "text-slate-200 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-pink-400 to-cyan-300" />
                </button>
              ))}
              <a
                href={PROFILE.resumeUrl}
                download="Rahul_Sharma_Resume.pdf"
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 py-2.5 font-mono text-xs font-bold text-slate-950"
              >
                <DownloadIcon className="h-4 w-4" />
                <span>Download Resume PDF</span>
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
