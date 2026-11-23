"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FaPlay } from "react-icons/fa";
import { videoTestimonials } from "@/lib/testimonials";
import { products } from "@/lib/products";
import { clamp, lerp, scrollTrackTo, useScrollStory } from "@/components/home/story/useScrollStory";

// Homepage testimonials as a pinned, scroll-driven strip: as the visitor scrolls, the
// strip slides to the next video and the focused one is biggest, its neighbours smaller
// (a "fisheye"). Videos show their thumbnail and only play when pressed. Click any card, or use ← →, to bring it to the centre.
// Motion idea adapted from "Florilegium" (Oversight Supply); content is MGRC's own.
// Visitors with "reduce motion" on get a plain sideways-scrolling row instead.

// Video testimonials only (lib/testimonials.ts). Add a video there and it appears here;
// the strip gets longer automatically.
const ITEMS = videoTestimonials.map((v) => ({
  src: v.src,
  poster: v.poster,
  product: products.find((p) => p.id === v.product)?.name ?? v.product,
  by: v.by ?? v.title,
}));
const N = ITEMS.length;
const RATIO = 0.62; // card width / height (close to a phone video)
// progress → focused card (a little hold at the start and end)
const focusOf = (p: number) => clamp((p - 0.04) / 0.92) * (N - 1);

export default function TestimonialStrip() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const captionRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const [isStatic, setIsStatic] = useState(false);
  const lastActive = useRef(0);
  const skew = useRef(0);

  useScrollStory(
    trackRef,
    (p, _dt, velocity) => {
      const stage = stageRef.current;
      if (!stage) return;
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      const mobile = vw < 700;
      const f = focusOf(p);
      const H0 = Math.min(vh * (mobile ? 0.52 : 0.6), (vw * (mobile ? 0.68 : 0.28)) / RATIO, 620);
      const gap = Math.max(12, vw * 0.018);
      const centerY = vh * (mobile ? 0.52 : 0.55);

      // sizes fall off around the focused card; cards are packed left to right
      const X: number[] = [];
      const W: number[] = [];
      const H: number[] = [];
      let acc = 0;
      for (let i = 0; i < N; i++) {
        const d = i - f;
        const s = 0.42 + 0.58 * Math.exp(-(d * d) / 0.7);
        H[i] = H0 * s;
        W[i] = H[i] * RATIO;
        X[i] = acc + W[i] / 2;
        acc += W[i] + gap;
      }
      const i0 = Math.floor(f);
      const i1 = Math.min(N - 1, i0 + 1);
      const offset = vw / 2 - lerp(X[i0], X[i1], f - i0);
      skew.current = lerp(skew.current, clamp(velocity * 0.08, -5, 5), 0.1);

      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        const x = X[i] + offset;
        el.style.width = `${W[i]}px`;
        el.style.height = `${H[i]}px`;
        el.style.transform = `translate3d(${x - W[i] / 2}px, ${centerY - H[i] / 2}px, 0) skewX(${skew.current.toFixed(2)}deg)`;
      });
      if (captionRef.current) captionRef.current.style.top = `${centerY + H0 / 2 + 18}px`;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${f / (N - 1)})`;

      const idx = Math.round(f);
      if (idx !== lastActive.current) {
        lastActive.current = idx;
        setActive(idx);
        setPlaying(null); // moving on stops the video
      }
    },
    () => setIsStatic(true),
  );

  // stop the video when the section scrolls off screen
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setPlaying(null);
    });
    io.observe(track);
    return () => io.disconnect();
  }, []);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    scrollTrackTo(track, 0.04 + (clamp(i, 0, N - 1) / (N - 1)) * 0.92);
  };

  // ← → step through the cards while the strip fills the screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const track = trackRef.current;
      if (!track || isStatic) return;
      const r = track.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
      if ((e.target as HTMLElement).closest("input, textarea, video")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(lastActive.current + 1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(lastActive.current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isStatic]);

  const item = ITEMS[active];

  return (
    <section
      ref={trackRef}
      data-no-reveal
      data-static={isStatic || undefined}
      aria-labelledby="testimonials-title"
      className="tstrip-track relative bg-night text-white"
      style={{ height: isStatic ? undefined : `${N * 70 + 90}vh` }}
    >
      <div ref={stageRef} className="tstrip-stage sticky top-0 isolate h-screen overflow-hidden">
        {/* Lab still, dark and soft, so it matches the sections around it */}
        <Image
          src="/videos/why-us/mgrc-lab-poster.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover opacity-60 blur-md brightness-50"
        />
        <div className="tstrip-overlay absolute inset-0 -z-10" aria-hidden />

        {/* Heading */}
        <div className="tstrip-head absolute inset-x-0 top-20 z-10 md:top-24">
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.14em] text-gold uppercase">
                <FaPlay className="text-[0.6rem]" aria-hidden /> Testimonials
              </p>
              <h2 id="testimonials-title" className="mt-2 font-display text-3xl leading-tight font-semibold md:text-5xl">
                Hear it from parents
              </h2>
            </div>
            <p className="hidden max-w-xs text-right text-sm leading-relaxed text-white/60 md:block">
              Real families share what they learned from their child&apos;s LittleGENEius report.
            </p>
          </div>
        </div>

        {/* The strip */}
        <div className="tstrip-strip absolute inset-0">
          {ITEMS.map((it, i) => {
            const isActive = i === active;
            return (
              <div
                key={i}
                ref={(el) => {
                  cardsRef.current[i] = el;
                }}
                role={isActive ? undefined : "button"}
                tabIndex={isActive ? -1 : 0}
                aria-label={isActive ? undefined : `Show video from ${it.by}`}
                onClick={() => !isActive && goTo(i)}
                onKeyDown={(e) => {
                  if (!isActive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    goTo(i);
                  }
                }}
                className={`tstrip-card absolute top-0 left-0 overflow-hidden rounded-3xl bg-night ${isActive ? "is-active" : "cursor-pointer"}`}
                style={{ containerType: "inline-size" } as CSSProperties}
              >
                {playing === i ? (
                  <video
                    className="absolute inset-0 h-full w-full bg-black object-cover"
                    src={it.src}
                    poster={it.poster}
                    controls
                    autoPlay
                    playsInline
                    aria-label={`${it.product} video testimonial from ${it.by}`}
                  />
                ) : (
                  <>
                    <Image src={it.poster} alt="" fill sizes="(min-width: 700px) 30vw, 70vw" className="tstrip-img object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" aria-hidden />
                    {isActive && (
                      <button
                        type="button"
                        onClick={() => setPlaying(i)}
                        aria-label={`Play video testimonial from ${it.by}`}
                        className="absolute top-1/2 left-1/2 flex h-[22cqw] w-[22cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-ink shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        <FaPlay className="ml-[1.2cqw] h-[7cqw] w-[7cqw]" aria-hidden />
                      </button>
                    )}
                    <span className="absolute inset-x-[7cqw] bottom-[7cqw] text-[4.4cqw] font-semibold tracking-[0.12em] text-white uppercase">
                      Video · {it.product}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Caption under the focused card */}
        <div ref={captionRef} aria-live="polite" className="tstrip-caption absolute inset-x-0 z-10 flex flex-col items-center gap-1.5 text-center">
          <span className="text-xs font-semibold tracking-[0.16em] text-white/50 uppercase tabular-nums">
            {String(active + 1).padStart(2, "0")} / {N}
          </span>
          <span key={active} className="tstrip-roll text-base font-semibold text-white md:text-lg">
            {item.by}
          </span>
        </div>

        {/* Progress line + hint */}
        <div className="tstrip-foot absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-3 md:bottom-8">
          <span className="relative block h-px w-40 overflow-hidden bg-white/20 md:w-56">
            <i ref={fillRef} className="absolute inset-0 origin-left scale-x-0 bg-gold" />
          </span>
          <p className="text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">
            <span className="md:hidden">Scroll · Tap to play</span>
            <span className="hidden md:inline">Scroll to browse · ← → to step · Click a video to play</span>
          </p>
        </div>
      </div>
    </section>
  );
}
