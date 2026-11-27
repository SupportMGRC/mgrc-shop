"use client";

import { useRef } from "react";
import LazyBgVideo from "@/components/LazyBgVideo";
import FeaturedCollaborators from "@/components/home/FeaturedCollaborators";
import { smooth, useScrollStory } from "@/components/home/story/useScrollStory";

// Homepage section right under the hero: the collaborator logo slider, then a pinned
// "Why MGRC" scroll story over a video of the MGRC lab:
//   1. the headline, on its own
//   2. the headline moves up and the seven reasons appear one by one as you scroll
//      (4 on top, 3 below)
// Visitors with "reduce motion" on just see step 2 finished (no pinning).
// The longer "Why Us" wording (with icons) is kept in components/home/WhyUs.tsx.
const reasons = [
  "Expertise Behind Every Insight",
  "Built for Asian Populations",
  "Fast and Efficient Processing",
  "Personalised Genetic Consultation Included",
  "Convenient Sample Collection",
  "Your Data Privacy Matters",
  "High Analytical Reliability",
];

// timeline (0 → 1 through the pinned track)
const INTRO_OUT = [0.14, 0.24]; // big headline leaves (after a short hold)
const HEAD_IN = [0.18, 0.28]; // smaller headline + grid area arrive
const BOX_START = 0.3; // first box starts appearing
const BOX_STEP = 0.085; // each next box starts this much later
const BOX_LEN = 0.07; // how long each box takes to appear

function Headline({ id, big = false }: { id?: string; big?: boolean }) {
  return (
    <>
      <p className="text-sm font-semibold tracking-[0.14em] text-gold uppercase">Why MGRC</p>
      <h2
        id={id}
        className={`mt-4 font-display leading-[1.08] font-semibold tracking-[-0.02em] text-white ${
          big ? "text-[2.4rem] sm:text-5xl md:text-7xl" : "text-[2rem] sm:text-4xl md:text-5xl"
        }`}
      >
        22 years of genomics science,
        <span className="block text-gold">now in a simple home DNA test.</span>
      </h2>
    </>
  );
}

export default function WhyMgrc() {
  const trackRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const gridItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useScrollStory(
    trackRef,
    (p) => {
      // 1. headline on its own, centred
      const intro = introRef.current;
      if (intro) {
        const t = smooth(INTRO_OUT[0], INTRO_OUT[1], p);
        intro.style.opacity = String(1 - t);
        intro.style.transform = `translateY(${-40 * t}px) scale(${1 - 0.04 * t})`;
      }
      // 2. smaller headline + grid area arrive, then the boxes appear one by one
      const h = smooth(HEAD_IN[0], HEAD_IN[1], p);
      const grid = gridRef.current;
      if (grid) {
        grid.style.visibility = h < 0.01 ? "hidden" : "visible";
        grid.style.pointerEvents = h > 0.5 ? "auto" : "none";
      }
      const head = headRef.current;
      if (head) {
        head.style.opacity = String(h);
        head.style.transform = `translateY(${(1 - h) * 40}px)`;
      }
      gridItemRefs.current.forEach((el, j) => {
        if (!el) return;
        const t = smooth(BOX_START + j * BOX_STEP, BOX_START + j * BOX_STEP + BOX_LEN, p);
        el.style.opacity = String(t);
        el.style.transform = `translateY(${(1 - t) * 40}px) scale(${0.94 + 0.06 * t})`;
      });
    },
    () => trackRef.current?.setAttribute("data-static", "true"),
  );

  return (
    <section aria-labelledby="why-mgrc-title" data-no-reveal className="relative bg-night text-white">
      <FeaturedCollaborators />

      <div ref={trackRef} className="why-track relative">
        <div className="why-stage sticky top-0 isolate h-screen overflow-hidden">
          {/* Lab video behind everything, darkened so the white text stays readable.
              Solid dark at the top, so it continues seamlessly from the logo row. */}
          <LazyBgVideo
            src="/videos/why-us/mgrc-lab.mp4?v=1"
            mobileSrc="/videos/why-us/mgrc-lab-mobile.mp4?v=1"
            poster="/videos/why-us/mgrc-lab-poster.jpg?v=1"
            className="-z-10"
          />
          <div className="why-overlay absolute inset-0 -z-10" aria-hidden />

          {/* 1. Headline on its own */}
          <div ref={introRef} className="why-intro absolute inset-0 flex items-center justify-center px-4 text-center">
            <div className="max-w-5xl">
              <Headline big />
            </div>
          </div>

          {/* 2. Headline (smaller) + the seven boxes, appearing one by one */}
          <div ref={gridRef} className="why-grid invisible absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-6xl px-4 pt-16">
              <div ref={headRef} className="mx-auto max-w-4xl text-center">
                <Headline id="why-mgrc-title" />
              </div>
              {/* 4 boxes on top, 3 centred below (desktop); 2 per row on phones */}
              <ul className="mt-8 flex flex-wrap justify-center gap-3 max-sm:mt-6 max-sm:gap-2 md:mt-14 md:gap-5">
                {reasons.map((title, j) => (
                  <li
                    key={title}
                    ref={(el) => {
                      gridItemRefs.current[j] = el;
                    }}
                    className="flex min-h-24 w-[calc((100%-0.75rem)/2)] items-center justify-center rounded-3xl border border-white/15 bg-white/10 p-4 max-sm:min-h-16 max-sm:w-[calc((100%-0.5rem)/2)] max-sm:rounded-2xl max-sm:p-3 text-center backdrop-blur-md transition-[background-color,border-color] duration-300 hover:border-gold/60 hover:bg-white/15 md:min-h-40 md:w-[calc((100%-3.75rem)/4)] md:p-7"
                  >
                    <h3 className="font-display text-base leading-snug font-semibold text-white max-sm:text-sm sm:text-lg md:text-2xl">{title}</h3>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
