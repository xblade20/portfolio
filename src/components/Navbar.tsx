"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { NAV_ITEMS, PROFILE } from "@/data/portfolio";
import { CloseIcon, DownloadIcon, MenuIcon, MoonIcon, RocketIcon, SunIcon } from "./Icons";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { useTheme } from "./ThemeProvider";

export function Navbar() {
  const { scrollTo } = useSmoothScroll();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const suppressUntilRef = useRef<number>(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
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
        if (Date.now() < suppressUntilRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -48% 0px", threshold: [0.08, 0.25, 0.55] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    setActiveId(id);
    // Lock observer briefly while Lenis glides so the pill glides straight to target
    suppressUntilRef.current = Date.now() + 950;
    scrollTo(`#${id}`);
  };

  const navLinks = NAV_ITEMS.filter((i) => i.id !== "home");

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-6">
      <motion.div
        initial={{ y: -22, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`liquid-glass-nav mx-auto flex max-w-6xl items-center justify-between overflow-hidden rounded-full px-3.5 py-2 transition-all duration-300 sm:px-4 ${
          scrolled ? "liquid-glass-nav-scrolled" : ""
        }`}
      >
        {/* Subtle refractive liquid sheen across top bar */}
        <span
          aria-hidden="true"
          className="liquid-glass-sheen pointer-events-none absolute inset-0 opacity-65"
        />

        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="group relative z-10 flex cursor-pointer items-center gap-2.5 rounded-full pr-2 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-orange-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_-4px_rgba(255,59,154,0.85)] transition-transform duration-300 group-hover:scale-105">
            <RocketIcon className="h-4 w-4" />
          </span>
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-fuchsia-50 sm:text-[13px]">
            {PROFILE.shortMark}
          </span>
        </button>

        {/* Desktop Liquid Glass Pill Track */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredId(null)}
          className="relative z-10 hidden items-center gap-0.5 rounded-full border border-white/14 bg-white/[0.04] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] lg:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeId === item.id;
            const isHovered = hoveredId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                onMouseEnter={() => setHoveredId(item.id)}
                className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide ${
                  isActive
                    ? "nav-item-active-text text-white"
                    : isHovered
                      ? "text-fuchsia-100"
                      : "text-slate-200/85"
                }`}
              >
                {isHovered && !isActive && (
                  <motion.span
                    layoutId="nav-hover-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                    className="absolute inset-0 rounded-full bg-white/10"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 340, damping: 28, mass: 0.7 }}
                    className="liquid-pill-active absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="relative z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to Butter Gold light theme" : "Switch to Cosmic Prism dark theme"}
            title={theme === "dark" ? "Light theme (Butter Gold)" : "Dark theme (Cosmic Prism)"}
            className="pop-float flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:border-amber-200/70"
          >
            {theme === "dark" ? (
              <SunIcon className="h-4 w-4 text-amber-300" />
            ) : (
              <MoonIcon className="h-4 w-4 text-[#101010]" />
            )}
          </button>

          <a
            href={PROFILE.resumeUrl}
            download="Rahul_Sharma_Resume.pdf"
            className="pop-float hidden items-center gap-1.5 rounded-full border border-cyan-200/45 bg-cyan-400/12 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:border-cyan-100 hover:bg-cyan-400/22 sm:inline-flex"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.26)] transition hover:border-pink-400/55 hover:text-pink-100 lg:hidden"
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
            className="liquid-glass-nav liquid-glass-nav-scrolled mx-auto mt-2.5 max-w-6xl rounded-3xl p-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative flex cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-left text-sm ${
                      isActive ? "nav-item-active-text text-white" : "text-slate-200 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-nav-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="liquid-pill-active absolute inset-0 rounded-2xl"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                    <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-gradient-to-r from-pink-400 to-cyan-300" />
                  </button>
                );
              })}
              <a
                href={PROFILE.resumeUrl}
                download="Rahul_Sharma_Resume.pdf"
                className="mt-1.5 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 py-2.5 font-mono text-xs font-bold text-slate-950"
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
