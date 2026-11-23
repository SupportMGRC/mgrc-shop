import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowRight } from "react-icons/fi";
import ProductHero from "@/components/product/ProductHero";
import ProductMore from "@/components/product/ProductMore";
import ProfileSlider from "@/components/home/ProfileSlider";
import Testimonials from "@/components/home/Testimonials";
import VideoTestimonials from "@/components/VideoTestimonials";
import CtaBand from "@/components/home/CtaBand";
import { videoTestimonials, testimonials } from "@/lib/testimonials";
import { products, getProduct } from "@/lib/products";
import { liveProfiles } from "@/lib/profiles";

// Product page (ORIGENE / LittleGENEius / Dtect PGx), redesigned Nov 2026:
// dark hero + buy card → profile slider → inside your report → testimonials
// → pair with Dtect PGx + other tests → chat CTA. Wording comes from lib/products.ts.

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}
export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return {};
  return { title: `${product.name} | MGRC Shop`, description: product.tagline };
}

// slider titles, same as the homepage
const SLIDER: Record<string, { tagline: string; introNote?: string }> = {
  origene: { tagline: "One test, nine profiles of you." },
  littlegeneius: { tagline: "Six ways to know your child better.", introNote: "One cheek swab for ages 3–12. Swipe to explore each profile." },
  "dtect-pgx": { tagline: "Medicine, matched to your DNA." },
};

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const profiles = liveProfiles(product.id as "origene" | "littlegeneius" | "dtect-pgx");
  const hasVideos = videoTestimonials.some((v) => v.product === product.id);
  const quotes = testimonials.filter((t) => t.productId === product.id);
  const reportHref = `/sample-reports/#${product.sampleReportId}`;
  const slider = SLIDER[product.id] ?? { tagline: product.tagline };

  return (
    <>
      <ProductHero id={product.id} />

      {profiles.length > 0 && (
        <ProfileSlider
          productId={product.id}
          productName={product.name}
          tagline={slider.tagline}
          coverage={product.coverage ?? `${profiles.length} medication profiles`}
          cover={product.image}
          reportHref={reportHref}
          profiles={profiles}
          introNote={slider.introNote}
          flush
        />
      )}

      {/* Inside your report */}
      <section className="pd-inside" aria-labelledby="pd-inside-h">
        <div className="pd-inside-wrap">
          <div className="pd-inside-cover">
            <Image src={product.image} alt={`${product.name} sample report cover`} width={480} height={679} />
          </div>
          <div>
            <p className="pd-kicker is-dark">What you get</p>
            <h2 id="pd-inside-h" className="pd-h2">
              Inside your report
            </h2>
            <ol className="pd-list">
              {product.includes.map((item, i) => (
                <li key={item}>
                  <span className="pd-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <Link href={reportHref} className="pd-more">
              Look inside the sample report <FiArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {hasVideos && <VideoTestimonials product={product.id} />}
      {quotes.length > 0 && <Testimonials ids={quotes.map((q) => q.id)} flush={hasVideos} />}

      <ProductMore id={product.id} />

      <CtaBand />
    </>
  );
}
