import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";

// shop.mgrc.com.my/landing/ — linked from the "Shop" tab on mgrc.com.my and from ads.
// One screen that introduces the three tests and sends visitors into the shop.
export const metadata: Metadata = {
  title: "MGRC Genetic Tests | ORIGENE®, LittleGENEius, Dtect® PGx",
  description:
    "DNA tests by Malaysian Genomics Resource Centre for adults, kids and medication response. A simple cheek swab at home. Shop with us.",
};

export default function LandingPage() {
  return <Landing />;
}
