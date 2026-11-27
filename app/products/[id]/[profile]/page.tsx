import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowRight, FiFileText } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import { getProduct } from "@/lib/products";
import { getProfile, liveProfiles } from "@/lib/profiles";
import { whatsappLink } from "@/lib/site";

// "Learn more" page for one report profile, e.g. /products/origene/derma/
// Text is exactly as in Genomics' slides (lib/profiles.ts).

export function generateStaticParams() {
  return liveProfiles().map((p) => ({ id: p.product, profile: p.slug }));
}
export const dynamicParams = false;

type Props = { params: Promise<{ id: string; profile: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, profile } = await params;
  const p = getProfile(id, profile);
  const product = getProduct(id);
  if (!p || !product) return {};
  return {
    title: `${p.title} | ${product.name.replace("®", "")} | MGRC Shop`,
    description: p.text.slice(0, 155),
  };
}

export default async function ProfilePage({ params }: Props) {
  const { id, profile } = await params;
  const p = getProfile(id, profile);
  const product = getProduct(id);
  if (!p || !product) notFound();
  const shortName = product.name.replace("®", "");
  const others = liveProfiles(p.product).filter((o) => o.slug !== p.slug);

  return (
    <>
      <PageHeader
        title={p.title}
        intro={`A profile in the ${product.name} report`}
        crumbs={[
          { href: "/products/", label: "Our Products" },
          { href: `/products/${product.id}/`, label: shortName },
        ]}
      />

      <section className="py-20 max-sm:py-8">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 max-sm:gap-5 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16">
          <Image
            src={p.image!}
            alt={p.title}
            width={900}
            height={1200}
            priority
            sizes="(min-width: 768px) 26rem, 100vw"
            className="aspect-[3/4] w-full rounded-3xl object-cover shadow-[0_20px_50px_rgba(23,21,18,0.12)] max-sm:aspect-[16/10] max-sm:rounded-2xl"
          />
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-gold-dark uppercase">
              {shortName} · {product.coverage}
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-ink max-sm:mt-1 max-sm:text-3xl md:text-5xl">{p.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-gray-700 max-sm:mt-3 max-sm:text-[15px]">{p.text}</p>
            <div className="mt-10 flex flex-wrap gap-3 max-sm:mt-6 max-sm:gap-2">
              <a
                href={whatsappLink(`Hi MGRC, I'd like to know more about ${shortName} (${p.title}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-night px-7 py-3.5 font-semibold text-white transition-colors hover:bg-black"
              >
                <FaWhatsapp className="text-gold" aria-hidden />
                Ask on WhatsApp
              </a>
              <Link
                href={`/sample-reports/#${product.sampleReportId}`}
                className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-7 py-3.5 font-semibold text-ink transition-colors hover:border-ink"
              >
                <FiFileText aria-hidden />
                Read sample report
              </Link>
              <Link
                href={`/products/${product.id}/`}
                className="inline-flex items-center gap-2 px-2 py-3.5 font-semibold text-gold-dark hover:underline"
              >
                View {shortName} <FiArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t border-gray-200 bg-mist py-20 max-sm:py-10">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">More in {shortName}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-4 max-sm:mt-5 max-sm:grid-cols-3 max-sm:gap-2 sm:grid-cols-4">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/products/${o.product}/${o.slug}/`} className="group block">
                    <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl max-sm:rounded-xl">
                      <Image
                        src={o.image!}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 25vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
                      <span className="absolute inset-x-4 bottom-4 font-display text-lg leading-tight font-semibold text-white max-sm:inset-x-2 max-sm:bottom-2 max-sm:text-[13px]">
                        {o.title}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

    </>
  );
}
