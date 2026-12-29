"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { PROFILE } from "@/data/portfolio";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SendIcon,
} from "./Icons";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const TOPICS = ["GenAI Role", "Collaboration", "Side Project", "Just Saying Hi"] as const;
const HOLD_DURATION_MS = 1000;

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Live form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "preview" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  // Hold-to-confirm button state
  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [isHolding, setIsHolding] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);
  const holdRafRef = useRef<number>(0);
  const holdStartRef = useRef<number>(0);
  const holdCompletedRef = useRef<boolean>(false);
  const earlyTimerRef = useRef<number>(0);

  // Bulletproof reveal animation (never stuck at opacity: 0 on MacBook/Safari)
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const ensureVisible = () => {
      gsap.to(card, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.75,
        ease: "power3.out",
        overwrite: "auto",
        clearProps: "transform",
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.style.opacity = "1";
      return;
    }

    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      card.style.opacity = "1";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(card, { y: 32, scale: 0.98, opacity: 0.01 });
      ScrollTrigger.create({
        trigger: card,
        start: "top 95%",
        once: true,
        onEnter: ensureVisible,
      });
    }, card);

    // Secondary native IntersectionObserver fallback for Safari/trackpad/pinned offsets
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting || entry?.boundingClientRect.top < window.innerHeight) {
          ensureVisible();
          io.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(card);

    return () => {
      io.disconnect();
      ctx.revert();
      card.style.opacity = "1";
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const submitForm = useCallback(async () => {
    setSubmitting(true);
    setStatus({ type: "idle", text: "" });
    setReleasedEarly(false);

    // Silent honeypot check
    if (website.trim().length > 0) {
      setSubmitting(false);
      setStatus({ type: "success", text: "Message received!" });
      return;
    }

    const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();

    try {
      if (web3Key) {
        const formData = new FormData();
        formData.append("access_key", web3Key);
        formData.append("name", name.trim());
        formData.append("email", email.trim());
        formData.append("subject", `[Portfolio · ${topic}] New message from ${name.trim()}`);
        formData.append("message", message.trim());
        formData.append("from_name", "Portfolio Contact Form");

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });

        const rawText = await res.text();
        let data: { success?: boolean; message?: string } = {};
        try {
          data = JSON.parse(rawText) as { success?: boolean; message?: string };
        } catch {
          setStatus({
            type: "error",
            text: "Email service returned an unexpected response. Please try direct email below.",
          });
          return;
        }

        if (!res.ok || !data.success) {
          setStatus({
            type: "error",
            text:
              data.message ||
              "Could not send message. Please check your key or try direct email.",
          });
        } else {
          setStatus({
            type: "success",
            text: "Transmission delivered! Rahul will get back to you shortly.",
          });
          setName("");
          setEmail("");
          setMessage("");
        }
        return;
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, website }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        mode?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus({
          type: "error",
          text: data.error || "Something went wrong. Please try direct email.",
        });
      } else {
        setStatus({
          type: data.mode === "delivered" ? "success" : "preview",
          text: data.message || "Message sent! Rahul will get back to you soon.",
        });
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error — please check your connection or email directly below.",
      });
    } finally {
      setSubmitting(false);
      setHoldProgress(0);
    }
  }, [email, message, name, topic, website]);

  const cancelHold = useCallback((showHint = true) => {
    cancelAnimationFrame(holdRafRef.current);
    setIsHolding(false);
    if (!holdCompletedRef.current) {
      setHoldProgress((prev) => {
        if (prev > 0.08 && showHint) {
          setReleasedEarly(true);
          window.clearTimeout(earlyTimerRef.current);
          earlyTimerRef.current = window.setTimeout(() => setReleasedEarly(false), 1800);
        }
        return 0;
      });
    }
  }, []);

  const startHold = useCallback(() => {
    if (submitting || isHolding) return;
    // Validate inputs immediately so user never holds only to see a validation error
    if (formRef.current && !formRef.current.reportValidity()) {
      return;
    }

    holdCompletedRef.current = false;
    setReleasedEarly(false);
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);

      if (pct >= 1) {
        holdCompletedRef.current = true;
        setIsHolding(false);
        void submitForm();
        return;
      }
      holdRafRef.current = requestAnimationFrame(step);
    };

    holdRafRef.current = requestAnimationFrame(step);
  }, [isHolding, submitForm, submitting]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(holdRafRef.current);
      window.clearTimeout(earlyTimerRef.current);
    };
  }, []);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Submission is gated by the hold-to-confirm button
    e.preventDefault();
  };

  const handleButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleButtonKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      cancelHold(true);
    }
  };

  const pctDisplay = Math.round(holdProgress * 100);
  const buttonLabel = submitting
    ? "Transmitting..."
    : isHolding
      ? `Hold to confirm · ${pctDisplay}%`
      : releasedEarly
        ? "Hold for 1s to send"
        : "Hold to Send Message";

  return (
    <section
      id="contact"
      className="relative z-10 px-6 pb-16 pt-24 sm:px-10 lg:pt-32"
    >
      <div className="mx-auto max-w-6xl">
        <div
          ref={cardRef}
          className="prism-border relative overflow-hidden rounded-3xl p-7 sm:p-11 lg:p-14"
        >
          {/* Colorful aurora corner blooms */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/22 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-1/3 bottom-0 h-52 w-52 rounded-full bg-amber-400/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid gap-10 lg:grid-cols-12">
            {/* Left info column */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.18em] text-emerald-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(74,222,128,0.95)]" />
                  Open Transmission
                </div>

                <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-fuchsia-50 sm:text-4xl">
                  Let&apos;s build something{" "}
                  <span className="text-gradient-space">unforgettable</span>.
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Hiring a GenAI Software Engineer, teaming up on an AI experiment,
                  or just saying hi? Drop a message via the live form or reach out
                  directly.
                </p>

                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#080414]/75 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <MailIcon className="h-4 w-4 shrink-0 text-pink-300" />
                      <span className="truncate font-mono text-xs text-slate-100">
                        {PROFILE.email}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-white/12 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-cyan-200 transition hover:border-cyan-300/60"
                      aria-label="Copy email address"
                    >
                      {copied ? (
                        <>
                          <CheckIcon className="h-3 w-3 text-emerald-300" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={PROFILE.phoneHref}
                    className="flex items-center justify-between rounded-xl border border-white/12 bg-[#080414]/75 px-4 py-3 transition hover:border-amber-300/50"
                  >
                    <span className="flex items-center gap-3">
                      <PhoneIcon className="h-4 w-4 text-amber-300" />
                      <span className="font-mono text-xs text-slate-100">
                        {PROFILE.phone}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5 text-slate-500" />
                  </a>

                  <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#080414]/75 px-4 py-3">
                    <MapPinIcon className="h-4 w-4 text-cyan-300" />
                    <span className="font-mono text-xs text-slate-300">
                      {PROFILE.location} · {PROFILE.timezone}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href={PROFILE.resumeUrl}
                  download="Rahul_Sharma_Resume.pdf"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-cyan-400/10 px-4 py-2.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                >
                  <DownloadIcon className="h-4 w-4" />
                  <span>Resume PDF</span>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#080414]/75 px-4 py-2.5 font-mono text-xs text-slate-100 transition hover:border-pink-400/50 hover:text-pink-200"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#080414]/75 px-4 py-2.5 font-mono text-xs text-slate-100 transition hover:border-cyan-300/50 hover:text-cyan-200"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>

            {/* Right: Live Contact Form with Hold-to-Confirm */}
            <form
              ref={formRef}
              onSubmit={handleFormSubmit}
              className="space-y-4 rounded-2xl border border-white/12 bg-[#080414]/75 p-5 backdrop-blur-md sm:p-7 lg:col-span-7"
            >
              {/* Hidden honeypot for spam protection */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-white/15 bg-[#120a28]/85 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#120a28]/85 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>
              </div>

              <div>
                <span className="mb-2 block font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase">
                  Topic
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => {
                    const active = topic === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition ${
                          active
                            ? "border-transparent bg-gradient-to-r from-pink-500 via-orange-400 to-amber-300 font-bold text-slate-950"
                            : "border-white/12 bg-white/[0.04] text-slate-300 hover:border-pink-400/40 hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the role, project, or cool AI idea you want to chat about..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-[#120a28]/85 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/25"
                />
              </div>

              {status.type !== "idle" && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    status.type === "error"
                      ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                      : status.type === "success"
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                        : "border-amber-300/40 bg-amber-400/15 text-amber-100"
                  }`}
                >
                  {status.text}
                  {status.type === "preview" && (
                    <a
                      href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`[Portfolio · ${topic}]`)}`}
                      className="ml-2 underline hover:text-white"
                    >
                      Open mail app →
                    </a>
                  )}
                </div>
              )}

              {/* Hold-to-Confirm Submit Button */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled={submitting}
                  onPointerDown={startHold}
                  onPointerUp={() => cancelHold(true)}
                  onPointerLeave={() => cancelHold(true)}
                  onPointerCancel={() => cancelHold(false)}
                  onKeyDown={handleButtonKeyDown}
                  onKeyUp={handleButtonKeyUp}
                  aria-label="Hold for 1 second to send message"
                  className={`relative w-full touch-none select-none overflow-hidden rounded-xl border border-pink-400/45 bg-[#140a2c] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_-10px_rgba(255,59,154,0.75)] transition-transform duration-150 ${
                    isHolding ? "scale-[0.99] border-cyan-300/75" : "hover:border-pink-300/80"
                  } cursor-pointer disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {/* Animated liquid fill bar */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-pink-500 via-orange-400 via-amber-300 to-cyan-400 transition-[width] duration-75 ease-linear"
                    style={{
                      width: `${submitting ? 100 : Math.round(holdProgress * 100)}%`,
                    }}
                  />
                  {/* Subtle baseline idle gradient wash */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-pink-500/20 via-orange-400/15 to-cyan-400/20"
                  />

                  <span
                    className={`relative z-10 inline-flex items-center justify-center gap-2 transition-colors duration-150 ${
                      holdProgress > 0.42 || submitting ? "text-slate-950" : "text-fuchsia-50"
                    }`}
                  >
                    <SendIcon className={`h-4 w-4 ${isHolding ? "animate-pulse" : ""}`} />
                    <span>{buttonLabel}</span>
                  </span>
                </button>
                <p className="text-center font-mono text-[10px] tracking-[0.12em] text-slate-400 uppercase">
                  Press &amp; hold (or hold Space/Enter) for 1s to confirm
                </p>
              </div>
            </form>
          </div>
        </div>

        <footer className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row">
          <p className="font-mono">
            © 2026 {PROFILE.name} · Built with Next.js, Three.js, GSAP, Motion &amp;
            Lenis
          </p>
          <button
            type="button"
            onClick={() => scrollTo("#home")}
            className="cursor-pointer font-mono tracking-[0.16em] text-pink-300 uppercase transition hover:text-amber-300"
          >
            Back to launch ↑
          </button>
        </footer>
      </div>
    </section>
  );
}
