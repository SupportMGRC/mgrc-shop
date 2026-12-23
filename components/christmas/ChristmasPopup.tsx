"use client";

import Image from "next/image";
import Link from "next/link";
import type { RefObject } from "react";
import { FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { activePromo, promoFromPrice } from "@/lib/promo";
import { getProduct } from "@/lib/products";
import { whatsappLink } from "@/lib/site";
import { Countdown, Snowflake } from "./shared";

// Christmas popup — candy-cane style, three test cards. Opened and closed by
// components/promo/PromoPopup.tsx (same timing and "once per visit" rules as before).
// Text comes from lib/promo.ts. Styles: "Christmas popup" in app/christmas.css.

const PRODUCTS = [
  { id: "origene", tag: "For you" },
  { id: "littlegeneius", tag: "For your child" },
  { id: "dtect-pgx", tag: "For your medicines" },
];

const num = (s: string) => Number(s.replace(/[^\d]/g, ""));
const RM = (n: number) => `RM${n.toLocaleString("en-MY")}`;

// Shows "50% off" or "Up to 50% off" (any "NN% off") in red inside the title
function Title({ text }: { text: string }) {
  const m = text.match(/(up to\s+)?\d+%\s*off/i);
  if (!m || m.index === undefined) return <>{text}</>;
  return (
    <>
      {text.slice(0, m.index)}
      <em>{m[0]}</em>
      {text.slice(m.index + m[0].length)}
    </>
  );
}

export default function ChristmasPopup({ close, closeRef }: { close: () => void; closeRef: RefObject<HTMLButtonElement | null> }) {
  if (!activePromo) return null;
  const p = activePromo;
  const items = PRODUCTS.flatMap(({ id, tag }) => {
    const product = getProduct(id);
    const from = promoFromPrice(id);
    if (!product || !from) return [];
    const was = Math.min(...product.packages.map((pkg) => num(pkg.price)));
    const now = num(from);
    return [{ id, tag, product, was, now, pct: Math.round((1 - now / was) * 100) }];
  });

  return (
    <div
      className="promo-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="promo-title" className="xp-pop">
        <div className="xp-stripe" aria-hidden="true" />
        <button ref={closeRef} type="button" onClick={close} aria-label="Close promotion" className="xp-close">
          <FiX aria-hidden />
        </button>
        <Snowflake className="xp-flake xp-flake-1" />
        <Snowflake className="xp-flake xp-flake-2" />
        <Snowflake className="xp-flake xp-flake-3" />

        <div className="xp-body">
          <p className="xp-script">{p.popup.eyebrow}</p>
          <p id="promo-title" className="xp-title">
            <Title text={p.popup.title} />
          </p>
          <p className="xp-sub">{p.popup.subtitle}</p>

          <ul className="xp-cards">
            {items.map((x) => (
              <li key={x.id}>
                <Link href={`/products/${x.id}/`} onClick={close} className="xp-card">
                  {x.pct > 0 && <span className="xp-badge">Up to {x.pct}%</span>}
                  <Image src={x.product.image} alt="" width={480} height={679} className="xp-cover" />
                  <span className="xp-tag">{x.tag}</span>
                  <span className="xp-name">{x.product.name}</span>
                  <s className="xp-was">
                    <span className="sr-only">Was </span>
                    {RM(x.was)}
                  </s>
                  <span className="xp-now">
                    <small>from</small> {RM(x.now)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Countdown end={p.end} className="xp-count" />

          <a
            href={whatsappLink(`Hi MGRC, I'd like to claim the ${p.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="xp-btn"
          >
            <FaWhatsapp aria-hidden />
            Claim via WhatsApp
          </a>
          <div className="xp-foot">
            <Link href="/products/#pricing" onClick={close}>
              All prices and bundles
            </Link>
            <span>Ends {p.endLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
