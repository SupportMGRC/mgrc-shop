"use client";

import { useState, useSyncExternalStore } from "react";
import { getProduct } from "@/lib/products";
import { activePromo, isPromoRunning } from "@/lib/promo";
import { BundleCard, Segmented, TIERS, TestCard, byPrice, noop, type Tier } from "@/components/pricing/PricingShowcase";

// Product page bottom: "Pair it with Dtect PGx" bundles and the other tests, in the same
// card styles as the Our Products page (one Package switch prices both).

export default function ProductMore({ id }: { id: string }) {
  const running = useSyncExternalStore(noop, isPromoRunning, () => !!activePromo);
  const [tier, setTier] = useState<Tier>("Essential");
  const pgx = getProduct("dtect-pgx")!;
  const origene = getProduct("origene")!;
  const little = getProduct("littlegeneius")!;
  const isPgx = id === "dtect-pgx";
  const bundles = isPgx ? ["origene", "littlegeneius"] : [id];
  const others = byPrice.filter((p) => p.id !== id);

  const tierSwitch = (
    <Segmented<Tier> legend="Package" value={tier} onChange={setTier} options={TIERS.map((t) => ({ value: t, label: t }))} />
  );

  return (
    <div className="pr">
      <div className="pr-bg" aria-hidden="true">
        <span className="is-a" />
        <span className="is-b" />
      </div>

      <section id="pair" aria-labelledby="pd-pair" className="pr-section scroll-mt-24">
        <div className="pr-top">
          <h2 id="pd-pair" className="pr-title is-sm">
            {isPgx ? (
              <>
                <span>Bundle it with</span> {origene.name} or {little.name}
              </>
            ) : (
              <>
                <span>Pair it with</span> {pgx.name}
              </>
            )}
          </h2>
          {tierSwitch}
        </div>
        <p className="pr-sub">
          {isPgx
            ? `Add ${pgx.name} to ${origene.name} or ${little.name} at a special bundle price.`
            : `Also find out how your genes affect your medicines. Bundle ${pgx.name} with ${getProduct(id)!.name} at a special price.`}{" "}
          You receive 2 separate reports from 1 cheek swab.
        </p>
        <div className={`pr-bgrid${bundles.length === 1 ? " is-one" : ""}`}>
          {bundles.map((b, i) => (
            <BundleCard key={b} baseId={b} tier={tier} dark={i === 1 || bundles.length === 1} promoOn={running} />
          ))}
        </div>
      </section>

      <section aria-labelledby="pd-others" className="pr-section is-bundles">
        <div className="pr-top">
          <h2 id="pd-others" className="pr-title is-sm">
            <span>You may</span> also like
          </h2>
        </div>
        <div className="pr-cards is-two">
          {others.map((p) => (
            <TestCard key={p.id} p={p} tier={tier} promoOn={running} dark={false} />
          ))}
        </div>
      </section>
    </div>
  );
}
