"use client";

import Landing from "@/components/landing/Landing";
import ChristmasLanding from "./ChristmasLanding";
import { useChristmas } from "./shared";

// /landing/ during the Christmas promo shows the Christmas page; once the promo ends
// (31 Dec, checked in the visitor's browser) it goes back to the normal landing page,
// with no upload needed. The normal page (components/landing/Landing.tsx) is unchanged.
export default function LandingSwitch() {
  const christmas = useChristmas(true);
  return christmas ? <ChristmasLanding /> : <Landing />;
}
