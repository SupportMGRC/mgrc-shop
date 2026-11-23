"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import FinaleChat from "@/components/home/story/FinaleChat";

// "Not sure which test is right for you?" — the closing section on every inner page.
// Same look as the end of the homepage scroll story: dark report photo, headline on the
// left, the example WhatsApp chat on the right (it starts playing when it scrolls into view).
export default function CtaBand() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-night text-white">
      <Image
        src="/images/how-it-works/receive-your-report.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover brightness-[0.45] saturate-[0.9]"
      />
      <div className="cta-shade absolute inset-0 -z-10" aria-hidden />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-[1fr_minmax(0,24rem)] md:gap-12 md:py-28">
        <div>
          <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.16em] text-gold uppercase">
            <span className="h-2 w-2 bg-gold" aria-hidden /> Ready when you are
          </p>
          <h2
            id="cta-title"
            className="mt-4 max-w-3xl font-display text-[2.2rem] leading-[1.04] font-semibold tracking-[-0.02em] md:text-6xl"
          >
            Not sure which test
            <span className="block text-gold">is right for you?</span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 md:text-lg">
            Tell us what you&apos;d like to know, and our team will recommend a test. Try the chat, then continue on WhatsApp.
          </p>
        </div>
        <FinaleChat active={active} />
      </div>
    </section>
  );
}
