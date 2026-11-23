"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { getProduct } from "@/lib/products";
import { whatsappLink } from "@/lib/site";
import Roll from "@/components/pricing/Roll";

// Our Products: "More ways to order" — Combo Package and Personalised Supplements.
// Layout idea: "Choice" pricing hero (Oversight Supply), adapted. Nothing is priced here:
// the visitor builds the combination and the button opens WhatsApp with it typed in.
// (The Dtect PGx bundles live in the pricing showcase above.)

type Way = "combo" | "supplements";
const REPORT_IDS = ["origene", "littlegeneius", "dtect-pgx"] as const;
type ReportId = (typeof REPORT_IDS)[number];
const MAX = 6; // per report type
const SUPP_IMG = "/images/products/personalised-supplements.jpg";

export default function MoreWaysToOrder() {
  const uid = useId();
  const reports = REPORT_IDS.map((id) => getProduct(id)!);
  const origene = reports[0];

  const [way, setWay] = useState<Way>("combo");
  const [counts, setCounts] = useState<Record<ReportId, number>>({ origene: 1, littlegeneius: 1, "dtect-pgx": 0 });
  const [people, setPeople] = useState(1);

  const total = REPORT_IDS.reduce((n, id) => n + counts[id], 0);
  const picked = reports.filter((r) => counts[r.id as ReportId] > 0);
  const mix = picked.map((r) => `${counts[r.id as ReportId]}× ${r.name}`).join(" + ");
  const comboReady = total >= 2;

  const step = (id: ReportId, d: number) =>
    setCounts((c) => ({ ...c, [id]: Math.min(MAX, Math.max(0, c[id] + d)) }));

  const message =
    way === "combo"
      ? `Hi MGRC, I'd like a Combo Package price for: ${mix} (${total} reports).`
      : `Hi MGRC, I'd like to ask about Personalised Supplements with ${origene.name} for ${people} ${people === 1 ? "person" : "people"}.`;

  // report covers shown on the left, one per report picked (fanned out)
  const covers = picked.flatMap((r) =>
    Array.from({ length: counts[r.id as ReportId] }, (_, i) => ({ key: `${r.id}-${i}`, src: r.image, name: r.name })),
  );
  const shown = covers.slice(0, 7);

  const ready = way === "supplements" || comboReady;
  const announce =
    way === "combo"
      ? comboReady
        ? `Combo Package: ${mix}, ${total} reports.`
        : "Combo Package: pick at least 2 reports."
      : `Personalised Supplements with ${origene.name} for ${people} ${people === 1 ? "person" : "people"}.`;

  return (
    <section className="mw" aria-labelledby={`${uid}-h`}>
      <div className="mw-aurora" aria-hidden="true">
        <span className="is-a" />
        <span className="is-b" />
        <span className="is-c" />
      </div>

      <div className="mw-wrap">
        {/* left: heading + what you're ordering */}
        <div className="mw-intro">
          <p className="mw-kicker">Order your way</p>
          <h2 id={`${uid}-h`} className="mw-h">
            More ways to order
          </h2>
          <p className="mw-lede">
            Mix and match reports for yourself and your family at a special combo price, or personalise your
            supplements with your {origene.name} results.
          </p>

          <div className="mw-stage" aria-hidden="true">
            {way === "combo" ? (
              <div key="combo" className="mw-fan">
                {shown.map((c, i) => {
                  const mid = (shown.length - 1) / 2;
                  return (
                    <span
                      key={c.key}
                      className="mw-cover"
                      style={{ "--x": `${(i - mid) * 3.4}rem`, "--r": `${(i - mid) * 7}deg`, "--y": `${Math.abs(i - mid) * 0.5}rem`, zIndex: 10 - Math.round(Math.abs(i - mid)) } as CSSProperties}
                    >
                      <Image src={c.src} alt="" width={480} height={679} />
                    </span>
                  );
                })}
                {covers.length === 0 && <span className="mw-empty">Pick your reports</span>}
                {covers.length > shown.length && <span className="mw-more">+{covers.length - shown.length}</span>}
              </div>
            ) : (
              <div key="supp" className="mw-bottle">
                <Image src={SUPP_IMG} alt="" width={600} height={600} />
              </div>
            )}
          </div>
        </div>

        {/* right: the picker card */}
        <div className="mw-card">
          <h3 className="mw-title">How would you like to order?</h3>

          <fieldset className="mw-ways">
            <legend className="sr-only">Way to order</legend>

            {/* Combo Package */}
            <div className={`mw-way${way === "combo" ? " is-on" : ""}`}>
              <label className="mw-way-top">
                <input type="radio" name={`${uid}-way`} checked={way === "combo"} onChange={() => setWay("combo")} />
                <span className="mw-tile is-combo" aria-hidden="true">
                  <Image src={reports[1].image} alt="" width={480} height={679} />
                  <Image src={origene.image} alt="" width={480} height={679} />
                </span>
                <span className="mw-way-text">
                  <span className="mw-eyebrow">2 or more reports</span>
                  <span className="mw-way-name">Combo Package</span>
                </span>
                <span className="mw-way-tag">Special pricing</span>
                <span className="mw-radio" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M4 8.3 6.8 11 12 5.4" pathLength={1} />
                  </svg>
                </span>
              </label>
              <div className="mw-way-body" inert={way !== "combo"}>
                <div className="mw-way-inner">
                  <p className="mw-note" style={{ "--i": 0 } as CSSProperties}>
                    Mix and match any reports for yourself and your family.
                  </p>
                  {reports.map((r, i) => {
                    const id = r.id as ReportId;
                    return (
                      <div key={id} className="mw-row" style={{ "--i": i + 1 } as CSSProperties}>
                        <span className="mw-row-cover" aria-hidden="true">
                          <Image src={r.image} alt="" width={480} height={679} />
                        </span>
                        <span className="mw-row-text">
                          <b>{r.name}</b>
                          <span>{r.audience}</span>
                        </span>
                        <span className="mw-stepper" role="group" aria-label={`${r.name} reports`}>
                          <button type="button" onClick={() => step(id, -1)} disabled={counts[id] <= 0} aria-label={`One ${r.name} report fewer`}>
                            −
                          </button>
                          <output aria-live="off">{counts[id]}</output>
                          <button type="button" onClick={() => step(id, 1)} disabled={counts[id] >= MAX} aria-label={`One ${r.name} report more`}>
                            +
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Personalised Supplements */}
            <div className={`mw-way${way === "supplements" ? " is-on" : ""}`}>
              <label className="mw-way-top">
                <input type="radio" name={`${uid}-way`} checked={way === "supplements"} onChange={() => setWay("supplements")} />
                <span className="mw-tile is-supp" aria-hidden="true">
                  <Image src={SUPP_IMG} alt="" width={600} height={600} />
                </span>
                <span className="mw-way-text">
                  <span className="mw-eyebrow">{origene.name} add-on</span>
                  <span className="mw-way-name">Personalised Supplements</span>
                </span>
                <span className="mw-way-tag">Add-on</span>
                <span className="mw-radio" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M4 8.3 6.8 11 12 5.4" pathLength={1} />
                  </svg>
                </span>
              </label>
              <div className="mw-way-body" inert={way !== "supplements"}>
                <div className="mw-way-inner">
                  {[
                    ["Personal", "Recommendations based on your genetic profile"],
                    ["Tailored", "To your nutritional needs"],
                    ["Only with", `Available with ${origene.name} only`],
                  ].map(([k, v], i) => (
                    <div key={k} className="mw-fact" style={{ "--i": i } as CSSProperties}>
                      <b>{k}</b>
                      <span>{v}</span>
                    </div>
                  ))}
                  <div className="mw-fact" style={{ "--i": 3 } as CSSProperties}>
                    <b>People</b>
                    <span className="mw-stepper" role="group" aria-label="Number of people">
                      <button type="button" onClick={() => setPeople((p) => Math.max(1, p - 1))} disabled={people <= 1} aria-label="One person fewer">
                        −
                      </button>
                      <output aria-live="off">{people}</output>
                      <button type="button" onClick={() => setPeople((p) => Math.min(MAX, p + 1))} disabled={people >= MAX} aria-label="One person more">
                        +
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </fieldset>

          {/* summary */}
          <p className="mw-section">Your request</p>
          <div className="mw-sum">
            <span className="mw-sum-num">
              {way === "combo" ? (
                <>
                  <Roll value={total} />
                  <small>{total === 1 ? "report" : "reports"}</small>
                </>
              ) : (
                <>
                  <Roll value={people} />
                  <small>{people === 1 ? "person" : "people"}</small>
                </>
              )}
            </span>
            <span className="mw-sum-side">
              <span key={`${way}-${mix}-${people}`} className="mw-swap">
                {way === "combo" ? (comboReady ? mix : "Pick at least 2 reports") : `${origene.name} + supplements`}
              </span>
              {way === "combo" && comboReady && <em className="mw-pop">Special combo pricing</em>}
              {way === "supplements" && <em className="mw-pop">Personalised to you</em>}
            </span>
          </div>

          <p className="mw-terms">Opens WhatsApp with your request typed in. Our team replies with your price.</p>

          {ready ? (
            <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="mw-btn">
              <span key={way} className="mw-swap">
                <FaWhatsapp aria-hidden />
                {way === "combo" ? "Ask for combo price" : "Enquire via WhatsApp"}
              </span>
            </a>
          ) : (
            <button type="button" className="mw-btn" disabled>
              <span className="mw-swap">Pick at least 2 reports</span>
            </button>
          )}

          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
        </div>
      </div>
    </section>
  );
}
