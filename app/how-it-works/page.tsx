import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SampleCollectionVideo from "@/components/SampleCollectionVideo";
import { steps, stepsIntro } from "@/lib/steps";

export const metadata: Metadata = {
  title: "How It Works | MGRC Shop",
  description: stepsIntro,
};

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader title="How It Works" intro={stepsIntro} />

      <section className="py-24 max-sm:py-10">
        <ol data-stagger className="mx-auto max-w-6xl space-y-20 px-4 max-sm:space-y-10 md:space-y-28">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className={`grid items-center gap-10 max-sm:gap-4 md:gap-16 ${i % 2 === 1 ? "md:grid-cols-[1fr_minmax(0,26rem)]" : "md:grid-cols-[minmax(0,26rem)_1fr]"}`}
            >
              <div className={`flex justify-center ${i % 2 === 1 ? "md:order-2" : ""}`}>
                <Image
                  src={step.image}
                  alt={step.title}
                  width={1000}
                  height={1000}
                  sizes="(min-width: 768px) 26rem, 100vw"
                  className="aspect-square w-full max-w-[26rem] rounded-3xl object-cover shadow-[0_20px_50px_rgba(23,21,18,0.12)] max-sm:aspect-[16/9] max-sm:max-w-none max-sm:rounded-2xl"
                />
              </div>
              <div>
                <span className="step-num inline-block text-6xl font-bold text-gold tabular-nums max-sm:text-3xl">0{i + 1}</span>
                <h2 className="mt-2 font-display text-5xl font-semibold text-ink max-sm:mt-1 max-sm:text-[1.75rem] max-sm:leading-tight">{step.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-gray-700 max-sm:mt-2 max-sm:text-[15px]">{step.text}</p>
                {step.note && (
                  <p className="mt-4 rounded-xl bg-gold-light px-4 py-3 text-sm leading-relaxed text-gray-800">
                    {step.note}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Video tutorial in English, Bahasa Melayu and 中文 */}
      <section className="relative overflow-hidden bg-night py-24 text-white max-sm:py-12">
        <div className="relative mx-auto max-w-4xl px-4">
          <h2 className="font-display text-5xl font-semibold max-sm:text-[1.75rem] max-sm:leading-tight">Watch: How to Collect and Return Your Sample</h2>
          <div className="mt-8 max-sm:mt-5">
            <SampleCollectionVideo />
          </div>
          <p className="mt-8 text-white/75 max-sm:mt-5 max-sm:text-[15px]">
            Have a question about your kit?{" "}
            <Link href="/faq/" className="font-semibold text-gold underline underline-offset-4">
              Read the FAQ
            </Link>{" "}
            or message us on WhatsApp.
          </p>
        </div>
      </section>

    </>
  );
}
