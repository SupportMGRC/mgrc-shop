"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowRight, FiArrowUpRight, FiFileText, FiPackage, FiSend, FiShoppingBag } from "react-icons/fi";
import { getProduct, type Package } from "@/lib/products";
import { activePromo, promoBundlePrice, promoPrice } from "@/lib/promo";
import { steps } from "@/lib/steps";
import { legalLinks, site, whatsappLink } from "@/lib/site";
import ChristmasEffects from "./ChristmasEffects";
import { Countdown, SleighTeam, Snowflake, Star } from "./shared";

// Christmas landing page (/landing/ while the Christmas promo runs — see app/landing/page.tsx).
// Made for the promo blast: the offer first, then everything a buyer needs to order.
// The cartoon art stays in the red top banner; the rest keeps the MGRC shop look.
// Product wording and prices: lib/products.ts and lib/promo.ts. Styles: app/christmas.css.

const SHOP = "/";
const IDS = ["origene", "littlegeneius", "dtect-pgx"] as const;
const STEP_ICONS = { order: FiShoppingBag, swab: FiPackage, return: FiSend, report: FiFileText };
const LOGOS = [
  { name: "Harvard Medical School", src: "/images/collaborations/harvard.svg", w: 112 },
  { name: "AstraZeneca", src: "/images/collaborations/astrazeneca.svg", w: 116 },
  { name: "Novartis", src: "/images/collaborations/novartis.svg", w: 104 },
  { name: "Universiti Malaya", src: "/images/collaborations/um.png", w: 110 },
  { name: "MOSTI", src: "/images/collaborations/mosti.png", w: 96 },
  { name: "Universiti Putra Malaysia", src: "/images/collaborations/upm.png", w: 84 },
  { name: "SIRIM", src: "/images/collaborations/sirim.png", w: 36 },
  { name: "MARDI", src: "/images/collaborations/mardi.svg", w: 44 },
];

const rm = (s: string) => Number(s.replace(/[^\d]/g, ""));
const RM = (n: number) => `RM${n.toLocaleString("en-MY")}`;

// One price line: Essential / Premium, normal price crossed out, promo price in red
function TierRow({ pkg, promo }: { pkg: Package; promo: string | null }) {
  return (
    <div className="xl-tier">
      <dt>
        {pkg.tier}
        <small>{pkg.includes}</small>
      </dt>
      <dd>
        {promo ? (
          <>
            <s>
              <span className="sr-only">Was </span>
              {RM(rm(pkg.price))}
            </s>
            <b>
              <span className="sr-only">Now </span>
              {RM(rm(promo))}
            </b>
          </>
        ) : (
          <b>{RM(rm(pkg.price))}</b>
        )}
      </dd>
    </div>
  );
}

export default function ChristmasLanding() {
  const p = activePromo;
  const products = IDS.map((id) => getProduct(id)!);
  const bundles = getProduct("dtect-pgx")?.bundles ?? [];
  const pct = Math.max(
    0,
    ...products.flatMap((x) =>
      x.packages.map((pkg) => {
        const pr = promoPrice(x.id, pkg.tier);
        return pr ? Math.round((1 - rm(pr) / rm(pkg.price)) * 100) : 0;
      }),
    ),
  );
  const promoName = p?.name ?? "Christmas Promo";
  const endLabel = p?.endLabel ?? "";

  return (
    <div className="xl promo-only">
      <ChristmasEffects santa={false} />

      {/* ───── Red banner ───── */}
      <section className="xl-hero" aria-labelledby="xl-title">
        <div className="xl-hero-art" aria-hidden="true">
          <Image src="/images/christmas/moon.webp" alt="" width={428} height={442} priority className="xl-moon" />
          <Snowflake className="xl-flake" style={{ left: "3%", top: "62%", width: "clamp(46px, 6vw, 92px)" } as CSSProperties} />
          <Snowflake className="xl-flake" style={{ left: "44%", top: "10%", width: "clamp(26px, 3vw, 46px)" } as CSSProperties} />
          <Snowflake className="xl-flake" style={{ right: "3%", top: "8%", width: "clamp(40px, 5vw, 80px)" } as CSSProperties} />
          <Snowflake className="xl-flake" style={{ right: "6%", bottom: "16%", width: "clamp(30px, 3.6vw, 58px)" } as CSSProperties} />
          <Snowflake className="xl-flake is-faint" style={{ left: "52%", bottom: "20%", width: "clamp(22px, 2.4vw, 36px)" } as CSSProperties} />
          <Star className="xl-star" style={{ left: "38%", top: "16%" }} />
          <Star className="xl-star is-sm" style={{ left: "8%", top: "44%" }} />
        </div>

        <header className="xl-nav">
          <Link href={SHOP} className="xl-brand" aria-label="MGRC Shop home">
            <Image src="/images/mgrc-logo-white.png" alt="MGRC Malaysian Genomics Resource Centre" width={472} height={193} priority />
          </Link>
          <nav className="xl-links" aria-label="On this page">
            <a href="#offers">Offers</a>
            <a href="#bundles">Bundles</a>
            <a href="#how">How to order</a>
          </nav>
          <Link href={SHOP} className="xl-nav-cta">
            Visit shop <FiArrowUpRight aria-hidden />
          </Link>
        </header>

        <div className="xl-hero-in">
          <div className="xl-hero-team">
            <SleighTeam className="xl-team" priority />
          </div>
          <div className="xl-hero-copy">
            <h1 id="xl-title">
              <span className="xl-script">
                Merry
                <br />
                Christmas
              </span>
              <span className="xl-ribbon">
                <span>{pct > 0 ? `Up to ${pct}% off` : promoName}</span>
              </span>
            </h1>
            <p className="xl-lead">
              Up to 50% off every MGRC genetic test: ORIGENE®, LittleGENEius and Dtect® PGx, bundles included. Until {endLabel}.
            </p>
            {p && <Countdown end={p.end} className="xl-count" />}
            <div className="xl-hero-actions">
              <a href="#offers" className="xl-btn is-gold">
                See Christmas prices <FiArrowRight aria-hidden />
              </a>
              <a href={whatsappLink(`Hi MGRC, I'd like to know more about the ${promoName}.`)} target="_blank" rel="noopener noreferrer" className="xl-btn is-line">
                <FaWhatsapp aria-hidden /> Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
        <svg className="xl-hero-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60V34c60-14 120-20 180-12s110 22 190 16 120-28 200-26 130 24 210 22 120-26 200-26 130 22 210 20 100-14 130-12 70 8 120 0V60Z" />
        </svg>
      </section>

      {/* ───── Tests ───── */}
      <section id="offers" className="xl-sec" aria-labelledby="xl-offers-h">
        <div className="xl-head">
          <p className="xl-eyebrow">
            {promoName} · until {endLabel}
          </p>
          <h2 id="xl-offers-h">Up to 50% off every test</h2>
          <p>A simple cheek swab at home. Choose Essential (digital report) or Premium (digital report plus a printed or hardcover copy).</p>
        </div>
        <div className="xl-grid">
          {products.map((x) => (
            <article key={x.id} className="xl-card" aria-labelledby={`xl-${x.id}`}>
              {pct > 0 && <span className="xl-badge">Up to {pct}% off</span>}
              <div className="xl-card-top">
                <Image src={x.image} alt="" width={480} height={679} className="xl-cover" />
                <div>
                  <span className="xl-tag">{x.audience}</span>
                  <h3 id={`xl-${x.id}`}>{x.name}</h3>
                  <p>{x.tagline}</p>
                </div>
              </div>
              <dl className="xl-tiers">
                {x.packages.map((pkg) => (
                  <TierRow key={pkg.tier} pkg={pkg} promo={promoPrice(x.id, pkg.tier)} />
                ))}
              </dl>
              <div className="xl-card-actions">
                <a href={whatsappLink(`Hi MGRC, I'd like to order ${x.name} (${promoName}).`)} target="_blank" rel="noopener noreferrer" className="xl-order">
                  <FaWhatsapp aria-hidden /> Order via WhatsApp
                </a>
                <Link href={`/products/${x.id}/`} className="xl-more">
                  Details <FiArrowUpRight aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* ───── Bundles ───── */}
        {bundles.length > 0 && (
          <div id="bundles" className="xl-bundles" aria-labelledby="xl-bundles-h">
            <div className="xl-head is-small">
              <h2 id="xl-bundles-h">Bundles with Dtect® PGx</h2>
              <p>Two separate reports, one order.</p>
            </div>
            <div className="xl-bgrid">
              {bundles.map((b) => (
                <article key={b.withId} className="xl-bcard" aria-labelledby={`xl-b-${b.withId}`}>
                  <div className="xl-bcard-head">
                    <h3 id={`xl-b-${b.withId}`}>{b.label}</h3>
                    {pct > 0 && <span className="xl-badge is-inline">Up to {pct}% off</span>}
                  </div>
                  <dl className="xl-tiers">
                    {b.packages.map((pkg) => (
                      <TierRow key={pkg.tier} pkg={pkg} promo={promoBundlePrice(b.withId, pkg.tier)} />
                    ))}
                  </dl>
                  <a href={whatsappLink(`Hi MGRC, I'd like to order the ${b.label} bundle (${promoName}).`)} target="_blank" rel="noopener noreferrer" className="xl-order is-line">
                    <FaWhatsapp aria-hidden /> Order bundle
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
        <p className="xl-fine">Prices in Malaysian Ringgit (RM), one-time. {promoName} prices until {endLabel}.</p>
      </section>

      {/* ───── How to order ───── */}
      <section id="how" className="xl-sec is-white" aria-labelledby="xl-how-h">
        <div className="xl-head">
          <h2 id="xl-how-h">How to order</h2>
        </div>
        <ol className="xl-steps">
          {steps.map((s, i) => {
            const Icon = STEP_ICONS[s.icon];
            return (
              <li key={s.title}>
                <span className="xl-step-ico">
                  <Icon aria-hidden />
                  <b>{i + 1}</b>
                </span>
                <h3>{s.title}</h3>
                <p>{s.short}</p>
              </li>
            );
          })}
        </ol>
        <div className="xl-proof">
          <p>Collaborating with 30+ institutions, including</p>
          <div className="xl-logos">
            {LOGOS.map((l) => (
              <Image key={l.name} src={l.src} alt={l.name} width={l.w * 2} height={80} style={{ width: l.w }} />
            ))}
          </div>
        </div>
      </section>

      {/* ───── Visit the shop ───── */}
      <section className="xl-end" aria-labelledby="xl-end-h">
        <Snowflake className="xl-flake" style={{ left: "4%", top: "18%", width: 64 } as CSSProperties} />
        <Snowflake className="xl-flake" style={{ right: "5%", bottom: "14%", width: 48 } as CSSProperties} />
        <h2 id="xl-end-h">Explore the full MGRC shop</h2>
        <p>Sample reports, FAQs and full details for every test.</p>
        <div className="xl-hero-actions is-center">
          <Link href={SHOP} className="xl-btn is-gold">
            Visit the shop <FiArrowUpRight aria-hidden />
          </Link>
          <a href={whatsappLink(`Hi MGRC, I'd like to order (${promoName}).`)} target="_blank" rel="noopener noreferrer" className="xl-btn is-line">
            <FaWhatsapp aria-hidden /> Order on WhatsApp
          </a>
        </div>
      </section>

      <footer className="xl-foot">
        <p>
          © {new Date().getFullYear()} {site.company} ({site.regNo})
        </p>
        <nav aria-label="Legal">
          {legalLinks.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
