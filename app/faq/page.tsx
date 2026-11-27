import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import FaqList from "@/components/FaqList";
import { faqs } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "FAQ | MGRC Shop",
  description: "Answers to common questions about ordering, samples, reports and privacy.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader
        title="FAQ"
        intro="Answers to common questions about ordering, your sample, your report and your privacy."
      />

      <section className="py-20 max-sm:py-8">
        <div className="mx-auto max-w-6xl px-4">
          <FaqList items={faqs} />
        </div>
      </section>

    </>
  );
}
