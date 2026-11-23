import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PricingShowcase from "@/components/pricing/PricingShowcase";
import CtaBand from "@/components/home/CtaBand";
import Testimonials from "@/components/home/Testimonials";
import MoreWaysToOrder from "@/components/MoreWaysToOrder";

export const metadata: Metadata = {
  title: "Our Products | MGRC Shop",
  description: "Compare MGRC genetic tests: ORIGENE, LittleGENEius and Dtect PGx.",
};



export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Our Products"
        intro="Genetic tests for you and your loved ones, supporting wellness and more informed medication choices. Every test uses a simple sample you collect at home."
      />

      {/* Tests, packages and bundles, priced by the Package / Promo switches */}
      <PricingShowcase />

      <MoreWaysToOrder />

      <Testimonials ids={["origene-1", "littlegeneius-2", "pgx-1"]} />
      <CtaBand />
    </>
  );
}
