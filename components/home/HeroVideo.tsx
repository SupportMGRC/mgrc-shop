"use client";

import { useEffect, useRef } from "react";

// Background video for the homepage hero.
// - Smaller file on phones, full HD-ish on desktop (see public/videos/hero/)
// - Always muted + inline so browsers allow autoplay (iPhone included)
// - Respects "reduce motion": shows the still poster image instead of playing
// Bump this when you replace the video files, so browsers don't keep the old cached copy
const VERSION = "2";

export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React doesn't write the `muted` attribute into static HTML, so set it here
    video.muted = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reduce.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      poster={`/videos/hero/hero-banner-poster.jpg?v=${VERSION}`}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
    >
      <source src={`/videos/hero/hero-banner.mp4?v=${VERSION}`} type="video/mp4" media="(min-width: 768px)" />
      <source src={`/videos/hero/hero-banner-mobile.mp4?v=${VERSION}`} type="video/mp4" />
    </video>
  );
}
