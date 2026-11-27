"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { Profile } from "@/lib/profiles";
import { shortText } from "@/lib/profiles";

// Apple-store-style slider of one report's profiles (e.g. ORIGENE: Derma, Wellness…).
// First card introduces the report; each profile card has "Learn more" (its own page)
// and "Read report" (Sample Reports page). Swipe / scroll sideways, or use ‹ › (one card per click).

type Props = {
  productId: string;
  productName: string; // e.g. "ORIGENE®"
  tagline: string; // grey text after the gold title
  coverage: string; // e.g. "249 traits in 9 profiles"
  cover: string; // report cover image
  reportHref: string; // Sample Reports link
  profiles: Profile[];
  introNote?: string; // small line on the first card
  flush?: boolean; // less top padding when it follows another slider
};

export default function ProfileSlider({
  productId,
  productName,
  tagline,
  coverage,
  cover,
  reportHref,
  profiles,
  introNote = "One cheek swab, one report. Swipe to explore each profile.",
  flush = false,
}: Props) {
  const railRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const titleId = `profiles-${productId}`;
  const shortName = productName.replace("®", "");

  const update = useCallback(() => {
    const r = railRef.current;
    if (!r) return;
    const max = r.scrollWidth - r.clientWidth;
    setAtStart(r.scrollLeft <= 4);
    setAtEnd(r.scrollLeft >= max - 4);
  }, []);

  useEffect(() => {
    const r = railRef.current;
    if (!r) return;
    update();
    r.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      r.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // ‹ › move one card at a time, with a gentle eased slide (~0.7s) so each card can be seen
  const animRef = useRef(0);
  const move = (dir: 1 | -1) => {
    const r = railRef.current;
    if (!r) return;
    const cards = Array.from(r.querySelectorAll<HTMLElement>("li"));
    if (!cards.length) return;
    const pad = cards[0].offsetLeft; // rail's left padding
    // index of the card currently lined up at the left, then the next/previous one
    const current = cards.reduce(
      (best, c, i) => (Math.abs(c.offsetLeft - pad - r.scrollLeft) < Math.abs(cards[best].offsetLeft - pad - r.scrollLeft) ? i : best),
      0,
    );
    const target = Math.max(0, Math.min(cards.length - 1, current + dir));
    const max = r.scrollWidth - r.clientWidth;
    const to = Math.max(0, Math.min(max, cards[target].offsetLeft - pad));
    const from = r.scrollLeft;
    if (Math.abs(to - from) < 1) return;
    cancelAnimationFrame(animRef.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      r.scrollLeft = to;
      return;
    }
    const duration = 700;
    const start = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3); // ease-out
    r.style.scrollSnapType = "none"; // snapping would fight the animation
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      r.scrollLeft = from + (to - from) * ease(t);
      if (t < 1) animRef.current = requestAnimationFrame(step);
      else r.style.scrollSnapType = "";
    };
    animRef.current = requestAnimationFrame(step);
  };

  return (
    <section aria-labelledby={titleId} className={`relative overflow-hidden bg-night text-white ${flush ? "pt-4 pb-20 max-sm:pb-10 md:pb-28" : "py-20 max-sm:py-12 md:py-28"}`}>
      <div className="mx-auto max-w-6xl px-4">
        <h2 id={titleId} className="font-display text-3xl leading-tight font-semibold tracking-[-0.02em] max-sm:text-[1.6rem] md:text-5xl">
          <span className="text-gold">{shortName}.</span> <span className="text-white/55">{tagline}</span>
        </h2>
      </div>

      {/* The rail: starts near the left edge of the screen, runs off the edge on the right */}
      <ul
        ref={railRef}
        className="profile-rail mt-10 max-sm:mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 md:mt-12"
        aria-label={`${shortName} profiles`}
      >
        {/* Intro card: the report itself */}
        <li className="profile-card shrink-0 snap-start">
          <Link
            href={`/products/${productId}/`}
            className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-gold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <div className="p-7 max-sm:p-5 md:p-8">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase opacity-70">{productName} report</p>
              <p className="mt-3 font-display text-3xl leading-[1.1] font-semibold tracking-[-0.01em] max-sm:mt-2 max-sm:text-2xl">{coverage}.</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/75">{introNote}</p>
            </div>
            <div className="relative mt-auto flex flex-1 items-end justify-center overflow-hidden bg-night/90 pt-8">
              <Image
                src={cover}
                alt={`${productName} report cover`}
                width={480}
                height={679}
                sizes="220px"
                className="w-[58%] max-sm:w-[46%] translate-y-6 rounded-sm shadow-[0_30px_60px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:translate-y-3"
              />
              <span className="absolute right-5 bottom-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink transition-transform group-hover:scale-110">
                <FiArrowUpRight className="h-5 w-5" aria-hidden />
                <span className="sr-only">View {productName}</span>
              </span>
            </div>
          </Link>
        </li>

        {profiles.map((p) => (
          <li key={p.slug} className="profile-card shrink-0 snap-start">
            <article className="group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl bg-night-light">
              <Image
                src={p.image!}
                alt=""
                fill
                sizes="(min-width: 768px) 320px, 78vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" aria-hidden />
              <div className="relative p-6 max-sm:p-5">
                <h3 className="font-display text-2xl leading-tight font-semibold max-sm:text-xl">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/85">{shortText(p)}</p>
                <div className="mt-5 max-sm:mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href={`/products/${p.product}/${p.slug}/`}
                    className="rounded-full bg-white px-3 py-2.5 text-center text-sm font-semibold text-ink transition-colors hover:bg-gold"
                    aria-label={`Learn more about ${p.title}`}
                  >
                    Learn more
                  </Link>
                  <Link
                    href={reportHref}
                    className="rounded-full border border-white/70 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold"
                    aria-label={`Read the ${shortName} sample report`}
                  >
                    Read report
                  </Link>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {/* ‹ › */}
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-end gap-6 px-4 max-sm:hidden">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={atStart}
            aria-label="Previous profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10"
          >
            <FiChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={atEnd}
            aria-label="Next profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10"
          >
            <FiChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
