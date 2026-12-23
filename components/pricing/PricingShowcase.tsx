"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, useSyncExternalStore, type CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowRight, FiBookOpen } from "react-icons/fi";
import Roll from "./Roll";
import { products, getProduct, type Package, type Product } from "@/lib/products";

import { activePromo, buy2Rows, isPromoRunning, promoBundlePrice, promoPrice } from "@/lib/promo";
import { whatsappLink } from "@/lib/site";

// Test cards run from lowest to highest price (Essential, normal price). The middle card is the dark one.
const rmNum = (s: string) => Number(s.replace(/[^\d.]/g, ""));
export const byPrice = [...products].sort((a, b) => rmNum(a.packages[0].price) - rmNum(b.packages[0].price));

// Our Products: test cards + bundles, priced live by two switches at the top.
//   • Package: Essential / Premium (rolls every price on the page)
//   • Price:   Normal / promo (only while a promo runs; starts on the promo)
// Cards (top) follow the "License" pricing hero; bundles + "every test includes" follow
// "Studio" (both by Oversight Supply). All names, prices and wording come from
// lib/products.ts and lib/promo.ts — edit those, not this file.

export type Tier = Package["tier"];
export const TIERS: Tier[] = ["Essential", "Premium"];
export const rm = (s: string) => Number(s.replace(/[^\d]/g, ""));
export const RM = (n: number) => `RM${n.toLocaleString("en-MY")}`;
const short = (name: string) => name.replace("®", "");
export const noop = () => () => {};

// biggest promo saving, for the switch label ("up to 18% off")
export const promoPct = activePromo
  ? Math.max(
      ...products.flatMap((p) =>
        p.packages.map((pkg) => {
          const pr = activePromo!.prices[p.id]?.[pkg.tier];
          return pr ? Math.round((1 - rm(pr) / rm(pkg.price)) * 100) : 0;
        }),
      ),
    )
  : 0;

export function quote(p: Product, tier: Tier, promoOn: boolean, two: boolean) {
  const pkg = p.packages.find((x) => x.tier === tier)!;
  const normal = rm(pkg.price);
  if (promoOn && two) {
    const b = buy2Rows(p.id).find((r) => r.tier === tier);
    if (b) return { price: rm(b.price), was: rm(b.was), includes: pkg.includes, buy2: true };
  }
  const promo = promoOn ? promoPrice(p.id, tier) : null;
  return { price: promo ? rm(promo) : normal, was: promo ? normal : null, includes: pkg.includes, buy2: false };
}

/* ───────────────────────── small pieces ───────────────────────── */
export const Check = () => (
  <svg viewBox="0 0 18 18" className="pr-check" aria-hidden="true">
    <circle cx="9" cy="9" r="8" />
    <path d="M5.6 9.2 7.9 11.4 12.4 6.8" />
  </svg>
);

export function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string; short?: string; tag?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const uid = useId();
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset className="pr-seg" style={{ "--i": i } as CSSProperties}>
      <legend className="sr-only">{legend}</legend>
      <span className="pr-seg-pill" aria-hidden="true" />
      {options.map((o) => (
        <label key={o.value} className={`pr-seg-opt${value === o.value ? " is-on" : ""}`}>
          <input type="radio" name={uid} checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.short ? (
            <>
              <span className="sm:hidden">{o.short}</span>
              <span className="hidden sm:inline">{o.label}</span>
            </>
          ) : (
            o.label
          )}
          {o.tag && <em>{o.tag}</em>}
        </label>
      ))}
    </fieldset>
  );
}

export function Price({ value, was, per }: { value: number; was: number | null; per: string }) {
  return (
    <div className="pr-price-wrap">
      {was !== null && (
        <p className="pr-was">
          <s>{RM(was)}</s>
          <span className="pr-save">Save {RM(was - value)}</span>
        </p>
      )}
      <p className="pr-price">
        <span className="pr-cur">RM</span>
        <Roll value={value} />
        <span className="pr-per">
          <span key={per} className="pr-swap">
            {per}
          </span>
        </span>
      </p>
      <span className="sr-only">{`${RM(value)}${was !== null ? `, was ${RM(was)}` : ""}, ${per}`}</span>
    </div>
  );
}

/* ───────────────────────── test card (License style) ───────────────────────── */
export function TestCard({ p, tier, promoOn, dark }: { p: Product; tier: Tier; promoOn: boolean; dark: boolean }) {
  const uid = useId();
  const [more, setMore] = useState(false);
  const [two, setTwo] = useState(false);
  const canBuy2 = promoOn && buy2Rows(p.id).length > 0;
  const onPromo = promoOn && !!activePromo?.prices[p.id];
  const q = quote(p, tier, promoOn, two && canBuy2);
  const feats = [
    p.coverage ?? p.highlights[0],
    p.forWho,
    `${p.sampleType}, collected at home`,
    `Results ${p.turnaround.toLowerCase()}`,
    `Report in ${p.languages}`,
    "One-to-one online consultation",
  ];
  const order = `Hi MGRC, I'd like to order ${p.name} (${tier}${q.buy2 ? ", Buy 2" : ""}${onPromo && activePromo ? `, ${activePromo.name}` : ""}).`;

  return (
    <article className={`pr-card${dark ? " is-dark" : ""}${more ? " is-more" : ""}`} aria-labelledby={`${uid}-n`}>
      <div className="pr-panel">
        <div className="pr-head">
          <span className="pr-name">
            <span id={`${uid}-n`}>{p.name}</span>
            <span className="pr-audience">{p.audience}</span>
          </span>
          {onPromo && activePromo ? (
            <span className="pr-promo">
              <span>{activePromo.name}</span>
            </span>
          ) : null}
        </div>
        <div className="pr-cover" aria-hidden="true">
          <Image src={p.image} alt="" width={480} height={679} className="pr-cover-img" />
          <p className="pr-tagline">{p.tagline}</p>
        </div>
        <Price value={q.price} was={q.was} per={q.buy2 ? "for 2 reports" : "one-time"} />
        <p className="pr-note">
          <span key={`${tier}-${q.buy2}`} className="pr-swap">
            {q.buy2 ? `2 × ${tier} · ${q.includes}` : q.includes}
          </span>
        </p>
        {canBuy2 && (
          <label className={`pr-switch${two ? " is-on" : ""}`}>
            <input type="checkbox" role="switch" checked={two} onChange={(e) => setTwo(e.currentTarget.checked)} />
            <span className="pr-switch-track" aria-hidden="true">
              <span />
            </span>
            Buy 2 · same report
            <em>promo only</em>
          </label>
        )}
        <div className="pr-actions">
          <a href={whatsappLink(order)} target="_blank" rel="noopener noreferrer" className={`pr-btn ${dark ? "is-gold" : "is-dark"}`}>
            <FaWhatsapp aria-hidden /> Order
          </a>
          <Link href={`/products/${p.id}/`} className="pr-btn is-light">
            Learn more
          </Link>
        </div>
      </div>

      <ul className="pr-feats">
        {feats.map((f) => (
          <li key={f}>
            <Check />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {p.brochures.length > 0 && (
        <p className="pr-brochure">
          <FiBookOpen aria-hidden /> Brochure:
          {p.brochures.map((b) => (
            <a key={b.href} href={b.href} target="_blank" rel="noopener noreferrer">
              {b.label}
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          ))}
        </p>
      )}
      <div className="pr-more">
        <span className="pr-rule" aria-hidden="true" />
        <button type="button" className="pr-plus" aria-expanded={more} aria-controls={`${uid}-m`} onClick={() => setMore((m) => !m)}>
          <span className="sr-only">{more ? "Hide" : "Show"} what the report includes</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 3.5v9M3.5 8h9" />
          </svg>
          <span className="pr-plus-label" aria-hidden="true">
            {more ? "Show less" : "See all details"}
          </span>
        </button>
        <span className="pr-rule" aria-hidden="true" />
      </div>
      <div className={`pr-extra${more ? " is-open" : ""}`} id={`${uid}-m`} inert={!more}>
        <ul>
          {p.includes.map((m, i) => (
            <li key={m} style={{ "--i": i } as CSSProperties}>
              <Check />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* ───────────────────────── bundle card (Studio style) ───────────────────────── */
export function BundleCard({ baseId, tier, dark, promoOn }: { baseId: string; tier: Tier; dark: boolean; promoOn: boolean }) {
  const uid = useId();
  const pgx = getProduct("dtect-pgx")!;
  const base = getProduct(baseId)!;
  const bundle = pgx.bundles!.find((b) => b.withId === baseId)!;
  const pkg = bundle.packages.find((x) => x.tier === tier)!;
  // normal bundle price (lib/products.ts); while the promo runs it is crossed out and the promo price shows
  const normal = rm(pkg.price);
  const promoStr = promoOn ? promoBundlePrice(baseId, tier) : null;
  const price = promoStr ? rm(promoStr) : normal;
  const was = promoStr ? normal : null;
  return (
    <article className={`pr-bcard${dark ? " is-dark" : ""}`} aria-labelledby={`${uid}-n`}>
      <div className="pr-bpanel">
        <div className="pr-head">
          <h3 id={`${uid}-n`} className="pr-bname">
            {bundle.label}
          </h3>
          <span className="pr-pill">2 reports · 1 cheek swab</span>
        </div>
        <div className="pr-bcovers" aria-hidden="true">
          <Image src={base.image} alt="" width={480} height={679} />
          <span>+</span>
          <Image src={pgx.image} alt="" width={480} height={679} />
        </div>
        <p className="pr-lines">
          {short(base.tagline)}. <span>{pgx.tagline}.</span>
        </p>
        <div className="pr-bfoot">
          <div className="pr-buy">
            {was !== null && (
              <p className="pr-was">
                <s>{RM(was)}</s>
                <span className="pr-save">Save {RM(was - price)}</span>
              </p>
            )}
            <p className="pr-price">
              <span className="pr-cur">RM</span>
              <Roll value={price} />
              <span className="pr-per">bundle</span>
            </p>
            <span className="sr-only">{`${bundle.label} ${tier}: ${RM(price)}${was !== null ? `, was ${RM(was)}` : ""}.`}</span>
            <a
              href={whatsappLink(`Hi MGRC, I'd like to order the ${bundle.label} bundle (${tier}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className={`pr-btn ${dark ? "is-gold" : "is-dark"}`}
            >
              <FaWhatsapp aria-hidden /> Order bundle
            </a>
          </div>
        </div>
        <p className="pr-bnote">
          <span key={tier} className="pr-swap">
            {pkg.includes}
          </span>
          {was !== null && " · “Save” compares with the normal bundle price."}
        </p>
      </div>
    </article>
  );
}

/* ───────────────────────── section ───────────────────────── */
export default function PricingShowcase() {
  const [tier, setTier] = useState<Tier>("Essential");
  // Promo switch: starts on the promo while it is running (checked in the browser).
  const running = useSyncExternalStore(
    noop,
    isPromoRunning, // in the browser: has the promo started (and not ended)?
    () => !!activePromo, // at build time: is there a promo that hasn't ended?
  );
  const [view, setView] = useState<"normal" | "promo">("promo");
  const promoOn = running && view === "promo";

  const tierSwitch = (
    <Segmented<Tier>
      legend="Package"
      value={tier}
      onChange={setTier}
      options={TIERS.map((t) => ({ value: t, label: t }))}
    />
  );
  const pgx = getProduct("dtect-pgx")!;

  return (
    <div className="pr">
      <div className="pr-bg" aria-hidden="true">
        <span className="is-a" />
        <span className="is-b" />
      </div>

      {/* Tests */}
      <section id="pricing" aria-labelledby="pr-tests" className="pr-section scroll-mt-24">
        <div className="pr-top">
          <h2 id="pr-tests" className="pr-title">
            Pricing
          </h2>
          <div className="pr-switches">
            {running && activePromo && (
              <Segmented<"normal" | "promo">
                legend="Price"
                value={view}
                onChange={setView}
                options={[
                  { value: "normal", label: "Normal" },
                  { value: "promo", label: activePromo.name, short: "Promo", tag: promoPct ? `Up to ${promoPct}% off` : undefined },
                ]}
              />
            )}
            {tierSwitch}
          </div>
        </div>
        <p className="pr-sub">
          Every test comes in two packages: <b>Essential</b> (digital report) or <b>Premium</b> (digital report plus a printed or
          hardcover copy).
          {running && activePromo ? ` ${activePromo.name} prices until ${activePromo.endLabel}.` : ""}
        </p>
        <div className="pr-glow" aria-hidden="true" />
        <div className="pr-cards">
          {byPrice.map((p, i) => (
            <TestCard key={p.id} p={p} tier={tier} promoOn={promoOn} dark={i === 1} />
          ))}
        </div>
      </section>

      {/* Bundles + every test includes */}
      <section id="bundle-pgx" aria-labelledby="pr-bundles" className="pr-section is-bundles scroll-mt-24">
        <div className="pr-top">
          <h2 id="pr-bundles" className="pr-title is-sm">
            <span>Pair it with</span> {pgx.name}
          </h2>
          {tierSwitch}
        </div>
        <p className="pr-sub">
          {short(pgx.name)} can be ordered on its own, or bundled with {getProduct("origene")!.name} or{" "}
          {getProduct("littlegeneius")!.name} at a special price. You receive 2 separate reports.
        </p>
        <div className="pr-bgrid">
          <BundleCard baseId="origene" tier={tier} dark={false} promoOn={promoOn} />
          <BundleCard baseId="littlegeneius" tier={tier} dark promoOn={promoOn} />

          <article className="pr-bcard is-wide" aria-labelledby="pr-every">
            <div className="pr-bpanel">
              <div className="pr-wide-copy">
                <h3 id="pr-every" className="pr-bname">
                  Every test includes
                </h3>
                <p className="pr-lines is-big">
                  <span>A cheek swab at home.</span> Your report within 21 days.
                </p>
              </div>
              <div className="pr-wide-side">
                <ul className="pr-feats is-plain">
                  {[
                    "Home sample collection kit",
                    "Lab analysis at MGRC, Malaysia",
                    "Digital report by email",
                    "One-to-one online consultation",
                  ].map((f) => (
                    <li key={f}>
                      <Check />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/sample-reports/" className="pr-btn is-dark">
                  See sample reports <FiArrowRight aria-hidden />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
