"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface ScrollContextValue {
  scrollTo: (target: string | number) => void;
  scrollProgress: number;
}

const ScrollContext = createContext<ScrollContextValue>({
  scrollTo: () => {},
  scrollProgress: 0,
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const onScroll = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;

    const onLenisScroll = ({ progress }: { progress: number }) => {
      setScrollProgress(progress);
      ScrollTrigger.update();
    };
    lenis.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Keep ScrollTrigger measurements accurate across fonts, images, resize, & bfcache
    let refreshTimeout = 0;
    const scheduleRefresh = (delay = 140) => {
      window.clearTimeout(refreshTimeout);
      refreshTimeout = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, delay);
    };

    const rafId = requestAnimationFrame(() => scheduleRefresh(120));
    const onLoad = () => scheduleRefresh(120);
    const onPageShow = () => scheduleRefresh(120);

    window.addEventListener("load", onLoad);
    window.addEventListener("pageshow", onPageShow);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleRefresh(80)).catch(() => {});
    }

    const resizeObserver = new ResizeObserver(() => {
      scheduleRefresh(180);
    });
    resizeObserver.observe(document.body);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(refreshTimeout);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pageshow", onPageShow);
      resizeObserver.disconnect();
      gsap.ticker.remove(tick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: typeof target === "string" ? -72 : 0,
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      return;
    }

    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
      return;
    }

    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const value = useMemo(
    () => ({ scrollTo, scrollProgress }),
    [scrollTo, scrollProgress]
  );

  return (
    <MotionConfig reducedMotion="user">
      <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
    </MotionConfig>
  );
}
