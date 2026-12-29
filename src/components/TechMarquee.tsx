"use client";

import { MARQUEE_ROW_1, MARQUEE_ROW_2 } from "@/data/portfolio";

const DOT_PALETTE_1 = [
  "bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.9)]",
  "bg-amber-300 shadow-[0_0_10px_rgba(253,224,71,0.9)]",
  "bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]",
  "bg-emerald-400 shadow-[0_0_10px_rgba(74,222,128,0.9)]",
];

const DOT_PALETTE_2 = [
  "bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.9)]",
  "bg-violet-400 shadow-[0_0_10px_rgba(192,132,252,0.9)]",
  "bg-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.9)]",
  "bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]",
];

function MarqueeTrack({
  items,
  direction,
  palette,
}: {
  items: readonly string[];
  direction: "left" | "right";
  palette: string[];
}) {
  const repeated = [...items, ...items];

  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className={`flex shrink-0 items-center gap-5 pr-5 ${
          direction === "left" ? "animate-marquee-left" : "animate-marquee-right"
        }`}
      >
        {repeated.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/12 bg-[#140a2c]/80 px-4 py-2 font-mono text-xs tracking-wider text-fuchsia-50 whitespace-nowrap"
          >
            <span className={`h-2 w-2 rounded-full ${palette[idx % palette.length]}`} />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TechMarquee() {
  return (
    <div
      className="marquee-wrapper relative z-10 flex flex-col gap-3.5 border-y border-pink-400/20 bg-[#0d0620]/75 py-6 backdrop-blur-sm"
      aria-label="Core technologies marquee"
    >
      <MarqueeTrack items={MARQUEE_ROW_1} direction="left" palette={DOT_PALETTE_1} />
      <MarqueeTrack items={MARQUEE_ROW_2} direction="right" palette={DOT_PALETTE_2} />
    </div>
  );
}
