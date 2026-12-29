"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useState, useEffect, useRef, type FormEvent } from "react";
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

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const cardRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(card, {
        y: 48,
        scale: 0.96,
        rotation: -0.6,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 86%",
          once: true,
        },
      });
    }, card);

    return () => ctx.revert();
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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "idle", text: "" });

    // Silent honeypot check
    if (website.trim().length > 0) {
      setSubmitting(false);
      setStatus({ type: "success", text: "Message received!" });
      return;
    }

    const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();

    try {
      // Official Web3Forms free-tier path: submit directly from the browser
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
            text: data.message || "Could not send message. Please check your key or try direct email.",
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

      // Fallback: server-side API route (for Resend or preview mode)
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
    }
  };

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

          <div className="relative grid gap-10 lg:grid-cols-12">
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

            {/* Right: Live Contact Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-white/12 bg-[#080414]/70 p-5 backdrop-blur-md sm:p-7 lg:col-span-7"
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

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-orange-400 to-cyan-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_32px_-8px_rgba(255,59,154,0.85)] transition duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <SendIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span>{submitting ? "Transmitting..." : "Send Message"}</span>
              </button>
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
