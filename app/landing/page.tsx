import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";
import LandingSwitch from "@/components/christmas/LandingSwitch";
import { activePromo } from "@/lib/promo";

// shop.mgrc.com.my/landing/ — linked from the "Shop" tab on mgrc.com.my and from ads.
// One screen that introduces the three tests and sends visitors into the shop.
// During a Christmas promo (theme: "christmas" in lib/promo.ts) it shows the Christmas page
// instead (components/christmas/ChristmasLanding.tsx), and goes back by itself when it ends.
const christmas = activePromo?.theme === "christmas";

export const metadata: Metadata = christmas
  ? {
      title: "Christmas Promo: Up to 50% off MGRC Genetic Tests | ORIGENE®, LittleGENEius, Dtect® PGx",
      description: `Up to 50% off ORIGENE®, LittleGENEius, Dtect® PGx and bundles until ${activePromo?.endLabel}. A simple cheek swab at home. Order via WhatsApp.`,
    }
  : {
      title: "MGRC Genetic Tests | ORIGENE®, LittleGENEius, Dtect® PGx",
      description:
        "DNA tests by Malaysian Genomics Resource Centre for adults, kids and medication response. A simple cheek swab at home. Shop with us.",
    };

export default function LandingPage() {
  return christmas ? <LandingSwitch /> : <Landing />;
}
