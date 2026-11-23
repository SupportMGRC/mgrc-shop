import type { CSSProperties } from "react";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { whatsappLink } from "@/lib/site";
import HeroVideo from "@/components/home/HeroVideo";

// Short proof points under the headline (gold number + small caption)
const stats = [
  { value: "22", label: "Years in genomics" },
  { value: "249", label: "Traits in ORIGENE" },
  { value: "21", label: "Days to your report" },
];

export default function Hero() {
  return (
    <section className="hero-first-screen relative isolate flex items-center overflow-hidden bg-night text-white">
      <HeroVideo />

      {/* Dark gradient so white text stays readable over the bright footage */}
      <div className="absolute inset-0 bg-night/65 md:bg-transparent md:bg-gradient-to-r md:from-night/90 md:via-night/60 md:to-night/5" aria-hidden />
      {/* Bottom fades to solid dark, so it flows straight into the dark "Why MGRC" section */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-night via-night/60 to-transparent" aria-hidden />

      <div className="hero-inner relative mx-auto w-full max-w-6xl px-4 pt-28 pb-12 md:pt-32 md:pb-16">
        <div className="max-w-3xl">
          <h1
            style={{ "--d": "100ms" } as CSSProperties}
            className="enter font-display text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-6xl md:text-[4rem]"
          >
            Your DNA has a story.
            <span className="block text-gold">Read it.</span>
          </h1>

          <p style={{ "--d": "220ms" } as CSSProperties} className="enter mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            DNA tests built on Asian population data, for adults, kids and medication response. A simple cheek
            swab at home, no clinic visit, and an easy-to-read report in English or 中文.
          </p>

          <dl
            style={{ "--d": "320ms" } as CSSProperties}
            className="enter mt-8 grid max-w-lg grid-cols-3 gap-x-8 gap-y-6"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-3xl leading-none font-semibold text-gold md:text-4xl">{s.value}</dd>
                <dd className="mt-2 text-xs tracking-wide text-white/70 uppercase">{s.label}</dd>
              </div>
            ))}
          </dl>

          <div style={{ "--d": "440ms" } as CSSProperties} className="hero-cta enter mt-8 flex flex-wrap gap-3 md:mt-10">
            <Link
              href="/products/"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-ink md:px-8 md:py-4 transition-colors hover:bg-[#ffbb52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Shop DNA tests
              <FiArrowRight aria-hidden />
            </Link>
            <a
              href={whatsappLink("Hi MGRC, I'd like to know which genetic test suits me.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-night/30 px-7 py-3.5 font-semibold text-white md:px-8 md:py-4 backdrop-blur-sm transition-colors hover:border-white"
            >
              <FaWhatsapp className="text-lg text-[#25D366]" aria-hidden />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
