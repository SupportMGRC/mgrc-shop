"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiArrowDown } from "react-icons/fi";
import { steps } from "@/lib/steps";
import { DnaGlyphField, type Scene } from "./DnaGlyphField";
import { envelope, helix, phone, report, swab } from "./shapes";
import FinaleChat from "./FinaleChat";
import { FiArrowRight } from "react-icons/fi";
import Link from "next/link";

// Phones get a short, normal-scrolling version (HowItWorksMobile); the scroll story is for tablets and up.
const PHONE = "(max-width: 767px)";

// Homepage scroll story: "How it works" told in one pinned section.
// While the visitor scrolls, glowing DNA letters (A, T, C, G) form a helix, then a phone,
// a swab, an envelope and a report — one shape per step — over the step photos, then
// drift away to reveal the "Not sure which test is right for you?" call to action.
// Motion idea adapted from "Signal & Soil" (Oversight Supply); content is MGRC's own.
// No extra libraries: scroll position is read directly and smoothed each frame.

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// chapter 0 = helix (intro), 1–4 = the four steps; release = letters drift away
const chapterOf = (p: number) => [1, 2, 3, 4].reduce((sum, i) => sum + smooth(0.2 * i - 0.13, 0.2 * i - 0.03, p), 0);
const releaseOf = (p: number) => smooth(0.84, 0.95, p);
/** fade in over [a, b], fade out over [c, d] */
const win = (p: number, a: number, b: number, c = 2, d = 3) => smooth(a, b, p) * (1 - smooth(c, d, p));
// resting points: intro, steps 1–4, finale
const STOPS = [0, 0.22, 0.42, 0.62, 0.82, 1];

const photos = steps.map((s) => s.image);

function HowItWorksDesktop() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<DnaGlyphField | null>(null);
  const progressRef = useRef(0);
  const [finaleOn, setFinaleOn] = useState(false);
  const finaleSeen = useRef(false);

  /* ------------------------------------------------ engine + scroll story */
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;
    if (window.matchMedia(PHONE).matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // where each shape sits: right of centre on desktop, upper middle on phones
    const box = (hFrac: number) => (w: number, h: number, m: boolean) =>
      m
        ? { cx: w * 0.5, cy: h * 0.36, w: w * 0.86, h: h * hFrac * 0.62 }
        : { cx: w * 0.69, cy: h * 0.53, w: w * 0.42, h: h * hFrac * 0.94 };
    const scenes: Scene[] = [
      { source: helix(), threshold: 0.3, rect: box(0.8) },
      { source: phone(), threshold: 0.3, rect: box(0.72) },
      { source: swab(), threshold: 0.3, rect: box(0.72) },
      { source: envelope(), threshold: 0.3, rect: box(0.6) },
      { source: report(), threshold: 0.3, rect: box(0.72) },
    ];
    const field = new DnaGlyphField(canvas, scenes);
    field.reduced = reduced;
    fieldRef.current = field;
    field.resize(stage.clientWidth, stage.clientHeight);

    // overlay elements, looked up once
    const q = <T extends Element>(s: string) => Array.from(stage.querySelectorAll<T & HTMLElement>(s));
    const bgs = q("[data-bg]");
    const bgWrap = stage.querySelector<HTMLElement>("[data-bg-wrap]");
    const intro = stage.querySelector<HTMLElement>("[data-intro]");
    const stepEls = q("[data-step]");
    const dots = q("[data-dot]");
    const dotsWrap = stage.querySelector<HTMLElement>("[data-dots]");
    const finale = stage.querySelector<HTMLElement>("[data-finale]");
    const hint = stage.querySelector<HTMLElement>("[data-hint]");

    const show = (el: HTMLElement | null, o: number, lift = 14) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.transform = `translateY(${(1 - o) * lift}px)`;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    };

    const apply = (p: number) => {
      progressRef.current = p;
      const ch = chapterOf(p);
      field.setStory(ch, releaseOf(p));
      if (bgWrap) bgWrap.style.transform = `scale(${1.08 - 0.08 * p})`;
      // photos: one per step, fading in as each step's shape forms; the last one comes into focus
      bgs.forEach((el) => {
        const i = Number(el.dataset.bg);
        el.style.opacity = String(i === 0 ? 1 : i === 5 ? smooth(0.84, 0.94, p) : smooth(0.2 * i - 0.12, 0.2 * i - 0.04, p));
      });
      show(intro, 1 - smooth(0.04, 0.09, p), -14);
      stepEls.forEach((el) => {
        const i = Number(el.dataset.step);
        show(el, win(p, 0.2 * i - 0.07, 0.2 * i - 0.03, i === 4 ? 0.82 : 0.2 * i + 0.06, i === 4 ? 0.86 : 0.2 * i + 0.1));
      });
      const stepsOn = win(p, 0.12, 0.17, 0.82, 0.86);
      if (dotsWrap) dotsWrap.style.opacity = String(stepsOn);
      const active = Math.round(ch);
      dots.forEach((el) => el.setAttribute("data-on", String(Number(el.dataset.dot) <= active)));
      show(hint, 1 - smooth(0.8, 0.86, p), 0);
      const f = smooth(0.9, 0.96, p);
      show(finale, f, 30);
      if (finale) finale.style.pointerEvents = f > 0.5 ? "auto" : "none";
      if (f > 0.6 && !finaleSeen.current) {
        finaleSeen.current = true;
        setFinaleOn(true); // starts the example chat (once)
      }
    };

    // scroll position → story progress (0 at the top of the section, 1 at the end)
    const target = () => {
      const r = track.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
      if (!reduced) return p;
      // reduce motion: jump between resting points instead of animating in between
      return p > 0.91 ? 1 : p > 0.72 ? STOPS[4] : p > 0.52 ? STOPS[3] : p > 0.32 ? STOPS[2] : p > 0.12 ? STOPS[1] : 0;
    };
    let cur = target();
    apply(cur);

    let raf = 0;
    let last = performance.now();
    let running = false;
    let inView = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = target();
      cur = reduced ? t : cur + (t - cur) * (1 - Math.exp(-dt * 7));
      if (Math.abs(t - cur) < 0.0005) cur = t;
      apply(cur);
      field.step(dt);
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      const want = inView && !document.hidden;
      if (want && !running) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
      if (!want && running) cancelAnimationFrame(raf);
      running = want;
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(track);
    document.addEventListener("visibilitychange", sync);

    let rw = stage.clientWidth;
    const ro = new ResizeObserver(() => {
      // ignore the phone address bar sliding in and out; rebuild on real resizes
      if (Math.abs(stage.clientWidth - rw) < 2 && field.mobile) return;
      rw = stage.clientWidth;
      field.resize(stage.clientWidth, stage.clientHeight);
    });
    ro.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      fieldRef.current = null;
    };
  }, []);

  /* ------------------------------------------------ pointer: push the letters around */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const local = (x: number, y: number) => {
      const r = stage.getBoundingClientRect();
      return { x: x - r.left, y: y - r.top };
    };
    const onUi = (t: EventTarget | null) => t instanceof Element && !!t.closest("button, a");
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const p = local(e.clientX, e.clientY);
      fieldRef.current?.pointer(p.x, p.y);
    };
    const down = (e: PointerEvent) => {
      if (onUi(e.target)) return;
      const p = local(e.clientX, e.clientY);
      fieldRef.current?.pulse(p.x, p.y);
    };
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || onUi(e.target)) return;
      const p = local(t.clientX, t.clientY);
      fieldRef.current?.pointer(p.x, p.y);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") fieldRef.current?.leave();
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("touchmove", touch, { passive: true });
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("touchmove", touch);
    };
  }, []);

  const scrollToProgress = (p: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const span = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * p, behavior: "smooth" });
  };
  const next = () => scrollToProgress(STOPS.find((s) => s > progressRef.current + 0.02) ?? 1);

  return (
    <section ref={trackRef} data-no-reveal aria-labelledby="story-title" className="story-track relative bg-night">
      <div
        ref={stageRef}
        className="story-stage sticky top-0 isolate h-screen overflow-hidden bg-night text-white select-none"
      >
        {/* Photos behind the letters: one per step, softened; the last one comes into focus */}
        <div data-bg-wrap aria-hidden className="absolute -inset-[2%] will-change-transform">
          <Image data-bg="0" src="/videos/why-us/mgrc-lab-poster.jpg" alt="" fill sizes="100vw" className="story-bg object-cover" />
          {photos.map((src, i) => (
            <Image key={src} data-bg={i + 1} src={src} alt="" fill sizes="100vw" className="story-bg object-cover opacity-0" />
          ))}
          <Image data-bg="5" src={photos[3]} alt="" fill sizes="100vw" className="story-bg story-bg--sharp object-cover opacity-0" />
        </div>
        <div className="story-shade pointer-events-none absolute inset-0" aria-hidden />

        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Glowing DNA letters forming a DNA helix, then a phone, a cheek swab, an envelope and a report"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Step dots */}
        <ol data-dots aria-hidden className="absolute top-28 left-1/2 z-10 hidden -translate-x-1/2 gap-2 opacity-0 md:flex">
          {steps.map((s, i) => (
            <li key={s.title} data-dot={i + 1} className="story-dot h-1.5 w-8 rounded-full bg-white/20" />
          ))}
        </ol>

        {/* Text side */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="relative mx-auto h-full max-w-6xl px-4">
            <div data-intro className="story-copy">
              <p className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">How it works</p>
              <h2 id="story-title" className="mt-4 font-display text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.02em] md:text-6xl">
                Your DNA, read in
                <span className="block text-gold">four simple steps.</span>
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">
                From ordering on WhatsApp to your report in your inbox. Scroll to follow along.
              </p>
            </div>

            {steps.map((s, i) => (
              <div key={s.title} data-step={i + 1} className="story-copy invisible opacity-0">
                <p className="font-display text-6xl font-semibold text-gold tabular-nums md:text-7xl">0{i + 1}</p>
                <h3 className="mt-2 font-display text-4xl leading-tight font-semibold md:text-5xl">{s.title}</h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">{s.short}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hint + next button */}
        <div data-hint className="absolute inset-x-0 bottom-6 z-10 md:bottom-10">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-4">
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-night/40 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
            >
              Next step <FiArrowDown aria-hidden />
            </button>
          </div>
        </div>

        {/* Finale: the call to action, with an example WhatsApp chat */}
        <div data-finale className="story-finale invisible absolute inset-0 z-20 flex items-end opacity-0 md:items-center">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-4 px-4 pt-24 pb-5 md:grid-cols-[1fr_minmax(0,24rem)] md:gap-12 md:pt-16 md:pb-10">
            {/* text first on phones too (above the chat), like the chat band on the other pages */}
            <div>
              <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.16em] text-gold uppercase">
                <span className="h-2 w-2 bg-gold" aria-hidden /> Ready when you are
              </p>
              <h2 className="mt-2 max-w-3xl font-display text-[1.9rem] leading-[1.04] font-semibold tracking-[-0.02em] md:mt-4 md:text-6xl lg:text-7xl">
                Not sure which test
                <span className="block text-gold">is right for you?</span>
              </h2>
              <p className="finale-lede mt-3 max-w-lg text-[15px] leading-relaxed text-white/80 md:mt-5 md:text-lg">
                Tell us what you&apos;d like to know, and our team will recommend a test. Try the chat, then continue on WhatsApp.
              </p>
            </div>
            <div>
              <FinaleChat active={finaleOn} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------ phone version */
function HowItWorksMobile() {
  const chatRef = useRef<HTMLDivElement>(null);
  const [chatOn, setChatOn] = useState(false);
  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setChatOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="story-title-m" className="bg-night px-4 pt-12 pb-12 text-white md:hidden">
      <p className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">How it works</p>
      <h2 id="story-title-m" className="mt-3 font-display text-[2.1rem] leading-[1.05] font-semibold tracking-[-0.02em]">
        Your DNA, read in
        <span className="block text-gold">four simple steps.</span>
      </h2>
      <ol className="mt-6 space-y-2.5">
        {steps.map((s, i) => (
          <li key={s.title} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
            <Image src={s.image} alt="" width={160} height={160} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.14em] text-gold">STEP {String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-0.5 text-base leading-snug font-semibold">{s.title}</h3>
              <p className="mt-0.5 text-sm leading-snug text-white/70">{s.short}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/how-it-works/" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold underline underline-offset-4">
        See the full guide <FiArrowRight aria-hidden />
      </Link>

      <div className="mt-10">
        <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.16em] text-gold uppercase">
          <span className="h-2 w-2 bg-gold" aria-hidden /> Ready when you are
        </p>
        <h2 className="mt-2 font-display text-[1.9rem] leading-[1.05] font-semibold tracking-[-0.02em]">
          Not sure which test
          <span className="block text-gold">is right for you?</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-white/80">
          Tell us what you&apos;d like to know, and our team will recommend a test. Try the chat, then continue on WhatsApp.
        </p>
        <div ref={chatRef} className="mt-6">
          <FinaleChat active={chatOn} />
        </div>
      </div>
    </section>
  );
}

export default function HowItWorksStory() {
  return (
    <>
      <div className="hidden md:block">
        <HowItWorksDesktop />
      </div>
      <HowItWorksMobile />
    </>
  );
}
