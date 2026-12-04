"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { activePromo, isPromoRunning } from "@/lib/promo";

// Shared pieces for the Christmas look (theme: "christmas" in lib/promo.ts).
// Styles: app/christmas.css. Pictures: public/images/christmas/.

const noop = () => () => {};

// true while a Christmas promo is running (checked in the visitor's browser).
// `atBuild` = what the static HTML should assume before the browser checks.
export function useChristmas(atBuild = false) {
  const running = useSyncExternalStore(noop, isPromoRunning, () => atBuild);
  return running && activePromo?.theme === "christmas";
}

export const isChristmasBuild = activePromo?.theme === "christmas";

// Visitors who turned on "reduce motion" get no falling snow or flying Santa.
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(REDUCE).matches, () => true);
}

export function Snowflake({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0 0V-44M0-17-10-27M0-17 10-27M0-31-7-38M0-31 7-38" />
        ))}
      </g>
    </svg>
  );
}

const STAR = "M0-10 2.9-4 9.5-3.1 4.7 1.5 5.9 8.1 0 5-5.9 8.1-4.7 1.5-9.5-3.1-2.9-4Z";

export function Star({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-10 -10 20 20" className={className} style={style} aria-hidden="true">
      <path d={STAR} fill="currentColor" />
    </svg>
  );
}

// Live countdown to the promo end
export function Countdown({ end, className = "" }: { end: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  const left = Math.max(0, Date.parse(end) - (now ?? Date.parse(end)));
  const parts = [
    { n: Math.floor(left / 86400000), l: "days" },
    { n: Math.floor(left / 3600000) % 24, l: "hrs" },
    { n: Math.floor(left / 60000) % 60, l: "min" },
    { n: Math.floor(left / 1000) % 60, l: "sec" },
  ];
  const days = parts[0].n;
  return (
    <div className={`xm-count ${className}`}>
      <span className="sr-only">{days > 0 ? `Ends in ${days} ${days === 1 ? "day" : "days"}` : "Ends today"}</span>
      <span className="xm-count-label" aria-hidden="true">
        Ends in
      </span>
      {parts.map((x) => (
        <span key={x.l} className="xm-count-cell" aria-hidden="true">
          <b>{now === null ? "--" : String(x.n).padStart(2, "0")}</b>
          <small>{x.l}</small>
        </span>
      ))}
    </div>
  );
}

// Santa's sleigh pulled by three reindeer, harness lines and wind trails.
// Everything is placed on a 1000 × 440 grid, so it scales as one piece.
const TEAM = [
  { src: "/images/christmas/reindeer-3.webp", w: 378, h: 347, x: 34.5, y: 34, size: 21.5, cls: "xm-deer xm-deer-3" },
  { src: "/images/christmas/reindeer-2.webp", w: 341, h: 331, x: 55.5, y: 19, size: 20.5, cls: "xm-deer xm-deer-2" },
  { src: "/images/christmas/reindeer-1.webp", w: 307, h: 364, x: 77, y: 2, size: 19, cls: "xm-deer xm-deer-1" },
];

export function SleighTeam({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <div className={`xm-team ${className}`} aria-hidden="true">
      <svg className="xm-team-lines" viewBox="0 0 1000 440" preserveAspectRatio="none">
        <g className="xm-trails" fill="none" stroke="currentColor" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <path d="M-60 300C20 270 80 286 120 300" strokeWidth="5" />
          <path d="M-90 345C0 318 70 330 110 348" strokeWidth="4" />
          <path d="M-40 392C30 372 80 380 118 394" strokeWidth="3" />
        </g>
        <g fill="none" stroke="#4a2414" strokeWidth="3" strokeLinecap="round">
          <path d="M318 318Q400 300 480 262" vectorEffect="non-scaling-stroke" />
          <path d="M318 330Q400 318 480 270" vectorEffect="non-scaling-stroke" />
          <path d="M520 255Q600 230 670 196" vectorEffect="non-scaling-stroke" />
          <path d="M705 190Q790 160 862 132" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <Star className="xm-team-star" style={{ left: "30%", top: "6%", width: "3.2%" }} />
      <Star className="xm-team-star" style={{ left: "50%", top: "2%", width: "2.2%" }} />
      <Star className="xm-team-star" style={{ left: "70%", top: "70%", width: "2.6%" }} />
      <Image
        src="/images/christmas/santa-sleigh.webp"
        alt=""
        width={450}
        height={387}
        priority={priority}
        className="xm-sleigh"
        style={{ left: "0%", top: "34%", width: "33%" }}
      />
      {TEAM.map((d) => (
        <Image
          key={d.src}
          src={d.src}
          alt=""
          width={d.w}
          height={d.h}
          priority={priority}
          className={d.cls}
          style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.size}%` }}
        />
      ))}
    </div>
  );
}
