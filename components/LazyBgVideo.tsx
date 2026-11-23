"use client";

import { useEffect, useRef } from "react";

// Muted, looping background video that only downloads once its section is close to
// the screen, and only plays while it's visible (saves data and battery on phones).
// Smaller file on phones. Visitors with "reduce motion" just see the poster image.
type Props = {
  src: string; // desktop file
  mobileSrc: string; // phone file (below 768px)
  poster: string;
  className?: string;
};

export default function LazyBgVideo({ src, mobileSrc, poster, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true; // React doesn't write the muted attribute into static HTML
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let loaded = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!loaded) {
            video.src = window.matchMedia("(min-width: 768px)").matches ? src : mobileSrc;
            loaded = true;
          }
          video.play().catch(() => {});
        } else if (loaded) {
          video.pause();
        }
      },
      // Start loading a little before the section scrolls into view
      { rootMargin: "300px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src, mobileSrc]);

  return (
    <video
      ref={ref}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}
