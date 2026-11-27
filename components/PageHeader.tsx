import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";

type Crumb = { href: string; label: string };

// Dark title banner used at the top of every inner page, over a wide DNA banner image
// (public/images/page-header-dna.jpg, 2400×800, dark on the left where the text sits).
// Pass `image` to use a different banner on one page.
const DEFAULT_IMAGE = "/images/page-header-dna.jpg";
export default function PageHeader({
  title,
  intro,
  crumbs = [],
  badge,
  image = DEFAULT_IMAGE,
  imagePosition = "right center",
}: {
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  badge?: string; // small gold label under the intro, e.g. "New"
  image?: string; // background photo
  imagePosition?: string; // CSS object-position, e.g. "center 30%"
}) {
  return (
    <section className="page-header relative isolate overflow-hidden border-b-4 border-gold bg-night text-white">
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
        style={{ objectPosition: imagePosition }}
      />
      <div className="page-header-shade absolute inset-0 -z-10" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-16 md:pt-16 md:pb-20">
        <nav aria-label="Breadcrumb" className="enter">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-white/50">
            <li>
              <Link href="/" className="hover:text-gold">Home</Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1">
                <FiChevronRight aria-hidden />
                <Link href={c.href} className="hover:text-gold">{c.label}</Link>
              </li>
            ))}
            <li className="flex items-center gap-1" aria-current="page">
              <FiChevronRight aria-hidden />
              <span className="text-white/80">{title}</span>
            </li>
          </ol>
        </nav>
        <h1 style={{ "--d": "90ms" } as CSSProperties} className="enter mt-6 font-display text-5xl leading-[1.05] font-semibold md:text-7xl">{title}</h1>
        {intro && <p style={{ "--d": "180ms" } as CSSProperties} className="enter mt-5 max-w-2xl text-lg leading-relaxed text-white/70">{intro}</p>}
        {badge && (
          <p className="mt-5 inline-flex rounded-full bg-gold px-3 py-1 text-xs font-bold tracking-wide text-ink uppercase">
            {badge}
          </p>
        )}
      </div>
    </section>
  );
}
