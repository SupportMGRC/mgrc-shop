"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiBookOpen, FiChevronRight, FiClock, FiDroplet, FiExternalLink, FiFileText, FiGlobe, FiLayers, FiUsers, FiArrowRight } from "react-icons/fi";
import { getProduct, pgxAddOn, type Product } from "@/lib/products";
import { activePromo, buy2Rows, isPromoRunning, promoBundleFrom } from "@/lib/promo";
import { whatsappLink } from "@/lib/site";
import { Price, Segmented, TIERS, noop, promoPct, quote, type Tier } from "@/components/pricing/PricingShowcase";

// Product page top: dark hero with the product story on the left and a License-style buy card on the right.
// Same switches, rolling prices, promo and Buy 2 logic as the Our Products pricing cards.
// All wording comes from lib/products.ts and lib/promo.ts.

export default function ProductHero({ id }: { id: string }) {
  const p = getProduct(id) as Product;
  const uid = useId();
  const running = useSyncExternalStore(noop, isPromoRunning, () => !!activePromo);
  const [view, setView] = useState<"normal" | "promo">("promo");
  const [tier, setTier] = useState<Tier>("Essential");
  const [two, setTwo] = useState(false);
  const promoOn = running && view === "promo";
  const canBuy2 = promoOn && buy2Rows(p.id).length > 0;
  const onPromo = promoOn && !!activePromo?.prices[p.id];
  const hasPromo = !!activePromo?.prices[p.id] || buy2Rows(p.id).length > 0;
  const q = quote(p, tier, promoOn, two && canBuy2);
  const order = `Hi MGRC, I'd like to order ${p.name} (${tier}${q.buy2 ? ", Buy 2" : ""}${onPromo && activePromo ? `, ${activePromo.name}` : ""}).`;

  const pgx = getProduct("dtect-pgx")!;
  const addOn = p.id === "dtect-pgx" ? null : pgxAddOn(p.id);
  // "Bundle from RM…": the promo bundle price while the promo is on, otherwise the normal one
  const bundleFrom = addOn ? (promoOn ? promoBundleFrom(p.id) : null) ?? addOn.from : null;
  const short = p.name.replace("®", "");

  const facts = [
    p.coverage && { icon: <FiLayers />, label: "Covers", value: p.coverage },
    { icon: <FiUsers />, label: "Age group", value: p.forWho },
    { icon: <FiDroplet />, label: "Sample", value: `${p.sampleType}, at home` },
    { icon: <FiClock />, label: "Results", value: p.turnaround },
    { icon: <FiGlobe />, label: "Report language", value: p.languages },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string }[];

  return (
    <section className="pd-hero" aria-labelledby={`${uid}-h`}>
      <div className="pd-aurora" aria-hidden="true">
        <span className="is-a" />
        <span className="is-b" />
      </div>

      <div className="pd-wrap">
        <div className="pd-story">
          <nav aria-label="Breadcrumb" className="pd-crumbs">
            <Link href="/">Home</Link>
            <FiChevronRight aria-hidden />
            <Link href="/products/">Our Products</Link>
            <FiChevronRight aria-hidden />
            <span aria-current="page">{p.name}</span>
          </nav>
          <p className="pd-kicker">{p.audience}</p>
          <h1 id={`${uid}-h`} className="pd-h">
            {p.name}
          </h1>
          <p className="pd-tag">{p.tagline}.</p>
          <p className="pd-desc">{p.description}</p>

          <dl className="pd-facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>
                  <span aria-hidden="true">{f.icon}</span>
                  {f.label}
                </dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="pd-links">
            <Link href={`/sample-reports/#${p.sampleReportId}`}>
              <FiFileText aria-hidden /> See sample report
            </Link>
            {p.brochures.map((b) => (
              <a key={b.href} href={b.href} target="_blank" rel="noopener noreferrer">
                <FiBookOpen aria-hidden /> Brochure ({b.label})<span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            ))}
            {p.website && (
              <a href={p.website} target="_blank" rel="noopener noreferrer">
                {short} website <FiExternalLink aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>

        {/* buy card */}
        <div className="pr pd-buy">
          <article className="pr-card" aria-label={`Order ${p.name}`}>
            <div className="pr-panel">
              <div className="pd-switches">
                {running && hasPromo && activePromo && (
                  <Segmented<"normal" | "promo">
                    legend="Price"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "normal", label: "Normal" },
                      { value: "promo", label: "Promo", tag: promoPct ? `Up to ${promoPct}%` : undefined },
                    ]}
                  />
                )}
                <Segmented<Tier> legend="Package" value={tier} onChange={setTier} options={TIERS.map((t) => ({ value: t, label: t }))} />
              </div>

              <div className="pr-head">
                <span className="pr-name">
                  <span>{tier} package</span>
                </span>
                {onPromo && activePromo ? (
                  <span className="pr-promo">
                    <span>{activePromo.name}</span>
                  </span>
                ) : null}
              </div>
              <div className="pr-cover" aria-hidden="true">
                <Image src={p.image} alt="" width={480} height={679} className="pr-cover-img" />
                <p className="pr-tagline">{q.includes}</p>
              </div>
              <Price value={q.price} was={q.was} per={q.buy2 ? "for 2 reports" : "one-time"} />
              {onPromo && activePromo && <p className="pr-note">Promo prices until {activePromo.endLabel}</p>}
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
              <div className="pr-actions is-one">
                <a href={whatsappLink(order)} target="_blank" rel="noopener noreferrer" className="pr-btn is-gold">
                  <FaWhatsapp aria-hidden /> Order via WhatsApp
                </a>
              </div>
              {addOn && (
                <a href="#pair" className="pd-upsell">
                  <Image src={pgx.image} alt="" width={480} height={679} />
                  <span>
                    <b>Add {pgx.name}</b>
                    Bundle from {bundleFrom}, as a separate report
                  </span>
                  <FiArrowRight aria-hidden />
                </a>
              )}
            </div>
          </article>
          <p className="pd-disclaimer">
            Genetic screening shows your genetic predisposition. It is not a medical diagnosis. Please discuss your results
            with your doctor before making any health or medication decisions.
          </p>
        </div>
      </div>
    </section>
  );
}
