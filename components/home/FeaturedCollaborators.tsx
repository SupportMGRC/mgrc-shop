import Image from "next/image";

// Logo slider at the top of the "Why MGRC" section (right under the homepage hero),
// styled after the logo row on laravel.com: a fixed label on the left, logos in
// bordered boxes sliding sideways on a loop. It sits on the dark lab video.
// 10 logos, shown in white (one colour), the usual way on dark backgrounds. The full list (lib/collaborations.ts) has 31,
// so the wording says "30+ ... including".
// w/h = display size in px, balanced so wide and square logos look about the same weight.
// To add one: put the file in public/images/collaborations/ and add a line below.
// keep: "white" = turned plain white by CSS; "as-is" = file used as it is (Harvard and every *-white file are already white).
const logos = [
  { name: "Harvard Medical School", src: "/images/collaborations/harvard-white.svg", w: 128, h: 36, keep: "as-is" },
  { name: "AstraZeneca", src: "/images/collaborations/astrazeneca.svg", w: 128, h: 33, keep: "white" },
  { name: "Novartis", src: "/images/collaborations/novartis.svg", w: 128, h: 19, keep: "white" },
  { name: "Universiti Malaya", src: "/images/collaborations/um-white.png", w: 128, h: 40, keep: "as-is" },
  { name: "MOSTI", src: "/images/collaborations/mosti.png", w: 110, h: 39, keep: "white" },
  { name: "Sime Darby", src: "/images/collaborations/sime-darby-white.png", w: 52, h: 49, keep: "as-is" },
  { name: "Universiti Putra Malaysia", src: "/images/collaborations/upm-white.png", w: 106, h: 49, keep: "as-is" },
  { name: "SIRIM", src: "/images/collaborations/sirim-white.png", w: 42, h: 52, keep: "as-is" },
  { name: "MARDI", src: "/images/collaborations/mardi-white.png", w: 52, h: 52, keep: "as-is" },
  { name: "FGV", src: "/images/collaborations/fgv.svg", w: 66, h: 52, keep: "white" },
];

// Repeat the logos so one copy is wider than any screen.
// Loop is 80s (was 40s with 5 logos): twice the logos = twice the distance, so same speed.
const REPEAT = 3;
const row = Array.from({ length: REPEAT }, () => logos).flat();

function LogoRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0" aria-hidden={hidden || undefined}>
      {row.map((l, i) => (
        <li
          key={`${l.name}-${i}`}
          className="flex h-24 w-48 shrink-0 items-center justify-center border-r border-white/15 md:h-28 md:w-56"
        >
          <Image
            src={l.src}
            alt={hidden || i >= logos.length ? "" : l.name}
            width={l.w}
            height={l.h}
            className={`w-auto ${l.keep === "white" ? "opacity-85 brightness-0 invert" : "opacity-95"}`}
            style={{ height: l.h }}
          />
        </li>
      ))}
    </ul>
  );
}

export default function FeaturedCollaborators() {
  return (
    <div className="flex flex-col border-b border-white/15 md:flex-row">
      {/* Label box — its left edge lines up with the page content above */}
      <div className="flex shrink-0 items-center justify-center border-b border-white/15 px-4 py-5 md:justify-start md:border-r md:border-b-0 md:py-0 md:pr-10 md:pl-[max(1rem,calc((100vw-72rem)/2+1rem))]">
        <h2
          id="featured-collab-title"
          className="max-w-[14rem] text-center text-xs leading-relaxed font-semibold tracking-[0.14em] text-white/70 uppercase md:text-left"
        >
          Collaborating with 30+ institutions, including
        </h2>
      </div>

      {/* Sliding logos (second copy makes the loop seamless) */}
      <div className="logo-slide-wrap relative min-w-0 flex-1 overflow-hidden">
        <div className="logo-slide flex w-max" style={{ animationDuration: "80s" }}>
          <LogoRow />
          <LogoRow hidden />
        </div>
      </div>
    </div>
  );
}
