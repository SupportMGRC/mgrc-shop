"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { FiArrowUpRight, FiArrowRight } from "react-icons/fi";
import { getProduct } from "@/lib/products";
import { activePromo, promoFromPrice, promoPrice } from "@/lib/promo";
import type { Package } from "@/lib/products";
import LandingShader from "./LandingShader";

// Landing page (/landing/) — for the "Shop" tab on mgrc.com.my and for ads.
// One full screen, no page scroll, light mode. Three views switched by the address (#tests, #pricing),
// like the "Fastshot" concept (PrettySites). Every "Shop with us" button goes to the shop homepage.
// Product wording and prices come from lib/products.ts and lib/promo.ts.

const SHOP = "/";
const IDS = ["origene", "littlegeneius", "dtect-pgx"] as const;
type View = "home" | "tests" | "pricing";
const LOGOS = [
  { name: "Harvard Medical School", src: "/images/collaborations/harvard.svg", w: 112 },
  { name: "AstraZeneca", src: "/images/collaborations/astrazeneca.svg", w: 116 },
  { name: "Novartis", src: "/images/collaborations/novartis.svg", w: 104 },
  { name: "Universiti Malaya", src: "/images/collaborations/um.png", w: 110 },
  { name: "MOSTI", src: "/images/collaborations/mosti.png", w: 96 },
  { name: "Sime Darby", src: "/images/collaborations/sime-darby.png", w: 40 },
  { name: "Universiti Putra Malaysia", src: "/images/collaborations/upm.png", w: 84 },
  { name: "SIRIM", src: "/images/collaborations/sirim.png", w: 36 },
  { name: "MARDI", src: "/images/collaborations/mardi.svg", w: 44 },
  { name: "FGV", src: "/images/collaborations/fgv.svg", w: 46 },
];

const rm = (s: string) => Number(s.replace(/[^\d]/g, ""));
const RM = (n: number) => `RM ${n.toLocaleString("en-MY")}`;

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readView = (): View => (location.hash === "#tests" ? "tests" : location.hash === "#pricing" ? "pricing" : "home");

function FromPrice({ id }: { id: string }) {
  const p = getProduct(id)!;
  const normal = Math.min(...p.packages.map((x) => rm(x.price)));
  const promo = promoFromPrice(id);
  if (!promo) return <>{RM(normal)}</>;
  return (
    <>
      <span className="promo-off">{RM(normal)}</span>
      <span className="promo-only">{RM(rm(promo))}</span>
    </>
  );
}

function TierPrice({ id, pkg }: { id: string; pkg: Package }) {
  const promo = promoPrice(id, pkg.tier);
  if (!promo) return <>{RM(rm(pkg.price))}</>;
  return (
    <>
      <span className="promo-off">{RM(rm(pkg.price))}</span>
      <span className="promo-only lp-was">
        <s>
          <span className="sr-only">Was </span>
          {RM(rm(pkg.price))}
        </s>
        <span className="sr-only">Now </span>
        {RM(rm(promo))}
      </span>
    </>
  );
}

export default function Landing() {
  const view = useSyncExternalStore(subscribe, readView, () => "home" as View);
  const [pick, setPick] = useState<(typeof IDS)[number]>("origene");
  const [menu, setMenu] = useState(false);
  const products = IDS.map((id) => getProduct(id)!);
  const picked = getProduct(pick)!;

  const nav = (
    <>
      <a href="#tests" aria-current={view === "tests" ? "page" : undefined} onClick={() => setMenu(false)}>
        Our tests
      </a>
      <a href="#pricing" aria-current={view === "pricing" ? "page" : undefined} onClick={() => setMenu(false)}>
        Pricing
      </a>
    </>
  );

  return (
    <div className="lp">
      <LandingShader />
      <div className="lp-frame">
        <header className="lp-nav">
          <a href="#home" className="lp-brand" aria-label="MGRC — back to the start" onClick={() => setMenu(false)}>
            <Image src="/images/mgrc-logo.png" alt="MGRC Malaysian Genomics Resource Centre" width={240} height={66} priority />
          </a>
          <nav className="lp-links" aria-label="Landing page">
            {nav}
          </nav>
          <Link href={SHOP} className="lp-cta">
            Shop with us <FiArrowUpRight aria-hidden />
          </Link>
          <button type="button" className="lp-burger" aria-expanded={menu} aria-controls="lp-sheet" onClick={() => setMenu((m) => !m)}>
            <span className="sr-only">Menu</span>
            <svg viewBox="0 0 17 12" aria-hidden="true">
              <path d={menu ? "M2 1l13 10M2 11 15 1" : "M1 2h15M1 10h15"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <nav id="lp-sheet" className={`lp-sheet${menu ? " is-open" : ""}`} aria-label="Landing page menu" inert={!menu}>
          <div className="lp-sheet-panel">
            {nav}
            <Link href={SHOP} className="lp-cta is-full">
              Shop with us <FiArrowUpRight aria-hidden />
            </Link>
          </div>
        </nav>

        {/* ───── Home ───── */}
        {view === "home" && (
          <main className="lp-hero">
            {activePromo && (
              <a href="#pricing" className="lp-pill promo-only">
                <b>{activePromo.name}</b> until {activePromo.endLabel} <FiArrowRight aria-hidden />
              </a>
            )}
            <h1 className="lp-h1">
              <span>Your DNA has a story.</span>
              <span className="is-gold">Read it.</span>
            </h1>
            <p className="lp-sub">
              DNA tests built on Asian population data, for adults, kids and medication response. A simple cheek swab at
              home and an easy-to-read report.
            </p>

            <div className="lp-card" role="group" aria-label="Find your test">
              <p className="lp-card-line" aria-live="polite">
                <span key={pick} className="lp-swap">
                  <b>{picked.name}</b> · {picked.tagline}
                  {picked.coverage ? ` · ${picked.coverage}` : ""}
                </span>
              </p>
              <div className="lp-tools">
                <div className="lp-chips" role="radiogroup" aria-label="Who is it for?">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={pick === p.id}
                      className={`lp-chip${pick === p.id ? " is-on" : ""}`}
                      onClick={() => setPick(p.id as (typeof IDS)[number])}
                    >
                      <Image src={p.image} alt="" width={480} height={679} />
                      {p.audience}
                    </button>
                  ))}
                </div>
                <div className="lp-go">
                  <span className="lp-from">
                    from{" "}
                    <b key={pick} className="lp-swap">
                      <FromPrice id={pick} />
                    </b>
                  </span>
                  <Link href={`/products/${pick}/`} className="lp-send" aria-label={`See ${picked.name} in the shop`}>
                    <FiArrowUpRight aria-hidden />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lp-actions">
              <Link href={SHOP} className="lp-btn is-dark">
                Shop with us <FiArrowUpRight aria-hidden />
              </Link>
              <a href="#tests" className="lp-btn is-glass">
                Explore our tests
              </a>
            </div>
          </main>
        )}

        {/* ───── Our tests ───── */}
        {view === "tests" && (
          <main className="lp-view arrive" aria-labelledby="lp-tests-h">
            <div className="lp-head">
              <h1 id="lp-tests-h">
                Three tests.
                <br />
                One cheek swab.
              </h1>
              <p>For you, for your child and for your medicines. Collected at home, results within 21 days.</p>
            </div>
            <div className="lp-grid">
              {products.map((p, i) => (
                <article key={p.id} className="lp-win" style={{ "--o": i } as CSSProperties}>
                  <div className="lp-glass lp-test">
                    <div className="lp-test-top">
                      <Image src={p.image} alt="" width={480} height={679} className="lp-cover" />
                      <div>
                        <span className="lp-tag">{p.audience}</span>
                        <h2>{p.name}</h2>
                        <p className="lp-muted">{p.tagline}</p>
                      </div>
                    </div>
                    <ul>
                      {p.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                      <li>{p.forWho}</li>
                    </ul>
                    <Link href={`/products/${p.id}/`} className="lp-plan-btn">
                      Learn more in the shop <FiArrowUpRight aria-hidden />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </main>
        )}

        {/* ───── Pricing ───── */}
        {view === "pricing" && (
          <main className="lp-view arrive" aria-labelledby="lp-pricing-h">
            <div className="lp-head">
              <h1 id="lp-pricing-h">
                One-time price.
                <br />
                No subscription.
              </h1>
              <p>
                Every test comes as Essential (digital report) or Premium (digital report plus a printed or hardcover copy).
                {activePromo && <span className="promo-only"> {activePromo.name} prices until {activePromo.endLabel}.</span>}
              </p>
            </div>
            <div className="lp-grid">
              {products.map((p, i) => (
                <article key={p.id} className="lp-win" style={{ "--o": i } as CSSProperties}>
                  <div className={`lp-glass lp-plan${i === 1 ? " is-featured" : ""}`}>
                    <div className="lp-plan-top">
                      <h2>{p.name}</h2>
                      <span className="lp-tag">{p.audience}</span>
                    </div>
                    <p className="lp-muted">{p.tagline}</p>
                    <p className="lp-price">
                      <small>from</small>
                      <FromPrice id={p.id} />
                    </p>
                    <dl className="lp-tiers">
                      {p.packages.map((pkg) => (
                        <div key={pkg.tier}>
                          <dt>
                            {pkg.tier}
                            <small>{pkg.includes}</small>
                          </dt>
                          <dd>
                            <TierPrice id={p.id} pkg={pkg} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <Link href={`/products/${p.id}/`} className={`lp-plan-btn${i === 1 ? " is-primary" : ""}`}>
                      Shop {p.name} <FiArrowUpRight aria-hidden />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <p className="lp-fine">
              Prices in Malaysian Ringgit (RM), one-time. Order easily via WhatsApp from the shop.{" "}
              <Link href={SHOP}>Shop with us</Link>
            </p>
          </main>
        )}

        {view === "home" && (
          <footer className="lp-proof">
            <p>Collaborating with 30+ institutions, including</p>
            <div className="lp-logos">
              {LOGOS.map((l, i) => (
                <Image key={l.name} src={l.src} alt={l.name} width={l.w * 2} height={80} style={{ width: l.w, mixBlendMode: "multiply", "--i": i } as CSSProperties} />
              ))}
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
