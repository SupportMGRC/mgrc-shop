"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { activePromo, isPromoRunning, promoFromPrice, buy2Rows } from "@/lib/promo";
import { getProduct } from "@/lib/products";
import { whatsappLink } from "@/lib/site";
import ChristmasPopup from "@/components/christmas/ChristmasPopup";

// Promo popup (text and prices in lib/promo.ts; styles under "Promo popup" in globals.css).
// - Opens a few seconds after the page loads, only while the promo is running.
// - Shows once per visit: after it is closed it stays closed while the visitor clicks around,
//   and shows again next time they open the site in a new tab or window (sessionStorage).
// - Close with ×, Esc, or a click outside. Not shown on the sample reports and legal pages.

const DELAY_MS = 2500;
const SKIP_PATHS = ["/sample-reports", "/terms", "/refund-policy", "/disclaimer"];
const PRODUCTS = [
  { id: "origene", tag: "For you" },
  { id: "littlegeneius", tag: "For your child" },
];

const num = (s: string) => Number(s.replace(/[^\d]/g, ""));
const RM = (n: number) => `RM${n.toLocaleString("en-MY")}`;

// Live countdown to the promo end (from lib/promo.ts, so a new promo needs no change here).
function Countdown({ end }: { end: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Date.parse(end) - now);
  const parts = [
    { n: Math.floor(left / 86400000), l: "d" },
    { n: Math.floor(left / 3600000) % 24, l: "h" },
    { n: Math.floor(left / 60000) % 60, l: "m" },
    { n: Math.floor(left / 1000) % 60, l: "s" },
  ];
  const days = parts[0].n;
  return (
    <p className="pb-count">
      <span className="sr-only">{days > 0 ? `Ends in ${days} ${days === 1 ? "day" : "days"}` : "Ends today"}</span>
      <span aria-hidden="true">Ends in</span>
      {parts.map((x) => (
        <b key={x.l} aria-hidden="true">
          {String(x.n).padStart(2, "0")}
          <small>{x.l}</small>
        </b>
      ))}
    </p>
  );
}

const storageKey = (id: string) => `mgrc-promo-closed:${id}`;

function Helix({ className, style }: { className: string; style?: React.CSSProperties }) {
  const rungs = [40, 75, 110, 190, 225, 260, 340, 375, 410, 490, 525, 560];
  return (
    <svg viewBox="0 0 120 600" className={`pointer-events-none absolute ${className}`} style={style} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M60 0 C120 50 120 100 60 150 S0 250 60 300 S120 400 60 450 S0 550 60 600" />
        <path d="M60 0 C0 50 0 100 60 150 S120 250 60 300 S0 400 60 450 S120 550 60 600" />
      </g>
      <g stroke="currentColor" strokeWidth="1.2" opacity="0.7">
        {rungs.map((y, i) => (
          <line key={y} x1={i % 3 === 1 ? 12 : 22} y1={y} x2={i % 3 === 1 ? 108 : 98} y2={y} />
        ))}
      </g>
    </svg>
  );
}

export default function PromoPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    if (activePromo) {
      try {
        sessionStorage.setItem(storageKey(activePromo.id), "1");
      } catch {}
    }
    (lastFocus.current as HTMLElement | null)?.focus?.();
  }, []);

  // Decide whether to open (once per visit, after a short delay)
  useEffect(() => {
    if (!activePromo || !isPromoRunning()) return;
    if (SKIP_PATHS.some((p) => pathname.startsWith(p))) return;
    try {
      if (sessionStorage.getItem(storageKey(activePromo.id))) return;
    } catch {}
    const t = setTimeout(() => {
      lastFocus.current = document.activeElement;
      setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(t);
  }, [pathname]);

  // While open: Esc closes, page behind doesn't scroll, focus starts on the close button
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus({ focusVisible: false } as FocusOptions);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open, close]);

  if (!open || !activePromo) return null;
  // Christmas promo: candy-cane popup with three test cards (components/christmas/ChristmasPopup.tsx)
  if (activePromo.theme === "christmas") return <ChristmasPopup close={close} closeRef={closeRef} />;
  const p = activePromo;
  const items = PRODUCTS.flatMap(({ id, tag }) => {
    const product = getProduct(id);
    const from = promoFromPrice(id);
    if (!product || !from) return [];
    const now = num(from);
    const was = Math.min(...product.packages.map((pkg) => num(pkg.price)));
    return [{ id, tag, product, now, was, buy2: buy2Rows(id)[0] }];
  });
  const maxSave = Math.max(0, ...items.map((x) => x.was - x.now));

  return (
    <div
      className="promo-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="promo-title" className="pb-pop">
        <button ref={closeRef} type="button" onClick={close} aria-label="Close promotion" className="pb-close">
          <FiX aria-hidden />
        </button>

        {/* Left (phone: top) panel — accent colour, report covers, biggest saving */}
        <div className="pb-art">
          <Helix className="pb-helix -top-10 -left-6 w-[110px]" style={{ transform: "rotate(18deg)" }} />
          <Helix className="pb-helix -right-8 -bottom-24 w-[130px]" style={{ transform: "rotate(-16deg)" }} />
          <div className="pb-covers">
            {items.map((x, i) => (
              <Image key={x.id} src={x.product.image} alt="" width={480} height={679} className={`pb-cover pb-cover-${i}`} />
            ))}
          </div>
          {maxSave > 0 && (
            <p className="pb-save">
              Save up to
              <b>{RM(maxSave)}</b>
            </p>
          )}
        </div>

        <div className="pb-body">
          <p className="pb-eyebrow">{p.popup.eyebrow}</p>
          <div id="promo-title">
            <p className="pb-title">{p.popup.title}</p>
            <p className="pb-sub">{p.popup.subtitle}</p>
          </div>
          <Countdown end={p.end} />

          <ul className="pb-list">
            {items.map((x) => (
              <li key={x.id}>
                <div className="min-w-0">
                  <span className="pb-tag">{x.tag}</span>
                  <p className="pb-name">{x.product.name}</p>
                  {x.buy2 && (
                    <p className="pb-buy2">
                      Buy 2 <b>{RM(num(x.buy2.price))}</b>
                    </p>
                  )}
                </div>
                <div className="pb-price">
                  <s>
                    <span className="sr-only">Was </span>
                    {RM(x.was)}
                  </s>
                  <span>
                    <small>from</small> {RM(x.now)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <a
            href={whatsappLink(`Hi MGRC, I'd like to claim the ${p.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="pb-btn"
          >
            <FaWhatsapp aria-hidden />
            Claim via WhatsApp
          </a>
          <div className="pb-foot">
            <Link href="/products/#pricing" onClick={close}>
              See all promo prices
            </Link>
            <span>Ends {p.endLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
