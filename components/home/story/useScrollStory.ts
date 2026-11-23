"use client";

import { useEffect, type RefObject } from "react";

// Shared helpers for the homepage scroll stories (Why MGRC, testimonials).
// A "track" is a tall section with a sticky stage inside; progress goes 0 → 1 as the
// visitor scrolls through it. Progress is smoothed each frame so motion feels soft.

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** fade in over [a, b], fade out over [c, d] */
export const win = (p: number, a: number, b: number, c = 2, d = 3) => smooth(a, b, p) * (1 - smooth(c, d, p));

/** how far through the track the page is scrolled, 0 → 1 */
export function trackProgress(track: HTMLElement) {
  const r = track.getBoundingClientRect();
  const span = r.height - window.innerHeight;
  return span > 0 ? clamp(-r.top / span) : 0;
}

/** scroll the page so the track sits at progress p */
export function scrollTrackTo(track: HTMLElement, p: number, smoothScroll = true) {
  const top = track.getBoundingClientRect().top + window.scrollY;
  const span = track.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + span * clamp(p), behavior: smoothScroll ? "smooth" : "auto" });
}

/**
 * Runs `apply(progress, dt, velocity)` every frame while the track is on screen.
 * velocity = smoothed change in progress, in px per frame (for a little skew).
 * With "reduce motion" on, or on a phone, `onReduced` is called instead so the caller can show a static layout.
 */
export function useScrollStory(
  trackRef: RefObject<HTMLElement | null>,
  apply: (p: number, dt: number, velocityPx: number) => void,
  onReduced?: () => void,
) {
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Phones (and "reduce motion") get the simple layout: long scroll stories feel slow on a small screen.
    if (window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)").matches) {
      onReduced?.();
      return;
    }
    let cur = trackProgress(track);
    let prev = cur;
    apply(cur, 0, 0);

    let raf = 0;
    let last = performance.now();
    let running = false;
    let inView = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = trackProgress(track);
      cur = cur + (t - cur) * (1 - Math.exp(-dt * 7));
      if (Math.abs(t - cur) < 0.0002) cur = t;
      const span = track.offsetHeight - window.innerHeight;
      apply(cur, dt, (cur - prev) * span);
      prev = cur;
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
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
    // apply/onReduced are stable for the lifetime of the section
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
