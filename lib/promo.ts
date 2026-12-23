// ─────────────────────────────────────────────────────────────────────────────
// PROMOTIONS — the only file to edit for a promo.
//
// Normal prices stay in lib/products.ts. While a promo is running, the site shows:
//   • the promo bar at the top of every page
//   • the popup (once per visitor)
//   • slashed prices (normal price crossed out + promo price) for the packages listed below
//   • "Buy 2 (same report)" prices, if any
//
// It switches ON and OFF by itself at `start` and `end` (Malaysia time, +08:00), in the
// visitor's browser — no upload needed at midnight. Upload early and it waits for `start`.
// After it ends, the next build leaves it out of the site completely.
//
// New promo: change the values below (keep the same shape), then build and upload.
// No promo: set `export const promo: Promo | null = null;`
// ─────────────────────────────────────────────────────────────────────────────

import { getProduct, type Package } from "./products";

type Tier = Package["tier"];

export type Promo = {
  id: string; // change it for each new promo, so visitors who closed the last popup see the new one
  name: string; // e.g. "Grand Launch Promo"
  start: string; // "YYYY-MM-DDTHH:mm:ss+08:00"
  end: string; // the moment it stops, e.g. 1 Dec 00:00 = end of 30 Nov
  endLabel: string; // shown to customers, e.g. "30 November 2026"
  // Promo price per product id and package. Products / packages not listed keep their normal price.
  prices: Record<string, Partial<Record<Tier, string>>>;
  // "Buy 2" = two of the same report. The crossed-out price is 2 × the normal price.
  buy2: Record<string, Partial<Record<Tier, string>>>;
  // Dtect PGx bundles: promo price per base product id (the product it is bundled with) and package.
  // The crossed-out price is the normal bundle price in lib/products.ts.
  bundles: Record<string, Partial<Record<Tier, string>>>;
  bar: string; // text in the promo bar
  // Optional festive look. "christmas" = candy-cane popup, red promo bar, falling snow,
  // Santa flying past now and then, and the Christmas landing page (components/christmas/).
  // Leave it out for the normal look. Everything festive switches off by itself at `end`.
  theme?: "christmas";
  popup: {
    eyebrow: string;
    title: string; // last word is shown in shining gold
    subtitle: string;
    line: string; // short line under the product cards
  };
};

export const promo: Promo | null = {
  id: "christmas-2026",
  name: "Christmas Promo",
  theme: "christmas",
  // Start is already in the past, so the promo shows as soon as the site is uploaded.
  start: "2026-12-01T00:00:00+08:00",
  end: "2027-01-01T00:00:00+08:00",
  endLabel: "31 December 2026",
  // 50% off (normal prices in lib/products.ts), except ORIGENE Premium (about 45% off) and
  // LittleGENEius Premium (about 47% off), so the site says "up to 50% off".
  prices: {
    origene: { Essential: "RM1100", Premium: "RM1350" },
    littlegeneius: { Essential: "RM900", Premium: "RM1000" },
    "dtect-pgx": { Essential: "RM1250", Premium: "RM1300" },
  },
  buy2: {}, // no Buy 2 deal this time
  bundles: {
    origene: { Essential: "RM1500", Premium: "RM1625" },
    littlegeneius: { Essential: "RM1300", Premium: "RM1350" },
  },
  bar: "Up to 50% off ORIGENE®, LittleGENEius, Dtect® PGx and bundles",
  popup: {
    eyebrow: "Merry Christmas",
    title: "Up to 50% off everything", // "Up to 50% off" is shown in red
    subtitle: "Every MGRC genetic test, Essential and Premium. Bundles too.",
    line: "Up to 50% off until 31 December 2026.",
  },
};

// ── Helpers used by the components (no need to edit below) ─────────────────

const rm = (price: string) => Number(price.replace(/[^\d]/g, ""));

// The promo, if it hasn't ended by the time the site is built. (Whether it has
// *started* is checked in the visitor's browser, so an early upload works.)
export const activePromo: Promo | null = promo && Date.now() < Date.parse(promo.end) ? promo : null;

export function promoPrice(productId: string, tier: Tier): string | null {
  return activePromo?.prices[productId]?.[tier] ?? null;
}

// Promo price of a Dtect PGx bundle (baseId = "origene" or "littlegeneius")
export function promoBundlePrice(baseId: string, tier: Tier): string | null {
  return activePromo?.bundles[baseId]?.[tier] ?? null;
}

// Lowest promo bundle price for "Bundle from RM…" (baseId = "origene" or "littlegeneius")
export function promoBundleFrom(baseId: string): string | null {
  const prices = Object.values(activePromo?.bundles[baseId] ?? {}).filter(Boolean) as string[];
  return prices.length ? `RM${Math.min(...prices.map(rm))}` : null;
}

export type Buy2Row = { tier: Tier; includes: string; price: string; was: string; save: string };

export function buy2Rows(productId: string): Buy2Row[] {
  const product = getProduct(productId);
  const prices = activePromo?.buy2[productId];
  if (!product || !prices) return [];
  return product.packages.flatMap((pkg) => {
    const price = prices[pkg.tier];
    if (!price) return [];
    const was = rm(pkg.price) * 2;
    return [{ tier: pkg.tier, includes: pkg.includes, price, was: `RM${was}`, save: `RM${was - rm(price)}` }];
  });
}

export function hasPromo(productId: string) {
  return !!activePromo && (!!activePromo.prices[productId] || !!activePromo.buy2[productId]);
}

// Lowest promo price for "From RM…"
export function promoFromPrice(productId: string): string | null {
  const prices = Object.values(activePromo?.prices[productId] ?? {}).filter(Boolean) as string[];
  return prices.length ? `RM${Math.min(...prices.map(rm))}` : null;
}

// Runs in <head> before the page shows: adds class "promo-on" to <html> while the promo is
// running, so promo prices show and normal ones hide with no flicker (see "Promo" in globals.css).
export const promoScript = activePromo
  ? `(function(){try{var n=Date.now();if(n>=${Date.parse(activePromo.start)}&&n<${Date.parse(activePromo.end)})document.documentElement.classList.add('promo-on')}catch(e){}})();`
  : "";

export function isPromoRunning() {
  if (!activePromo) return false;
  const now = Date.now();
  return now >= Date.parse(activePromo.start) && now < Date.parse(activePromo.end);
}
