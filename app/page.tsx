import Hero from "@/components/home/Hero";
import WhyMgrc from "@/components/home/WhyMgrc";
import TestimonialStrip from "@/components/home/TestimonialStrip";
import ProfileSlider from "@/components/home/ProfileSlider";
import { getProduct } from "@/lib/products";
import { liveProfiles } from "@/lib/profiles";
import HowItWorksStory from "@/components/home/story/HowItWorksStory";

// The homepage persuades; the other tabs explain. Keep detail (full product info,
// step-by-step guide, FAQ) on their own pages rather than repeating it here.
export default function Home() {
  const origene = getProduct("origene")!;
  const littlegeneius = getProduct("littlegeneius")!;
  const pgx = getProduct("dtect-pgx")!;
  return (
    <>
      {/* First screen: the hero fills the window and slides up under the see-through
          header. Its bottom fades into the dark "Why MGRC" section below. */}
      <div className="-mt-20">
        <Hero />
      </div>
      <WhyMgrc />
      {/* Scroll strip: video testimonials */}
      <TestimonialStrip />
      {/* Profile sliders (Apple-store style): ORIGENE, LittleGENEius, Dtect PGx */}
      <ProfileSlider
        productId="origene"
        productName={origene.name}
        tagline="One test, nine profiles of you."
        coverage={origene.coverage ?? ""}
        cover={origene.image}
        reportHref={`/sample-reports/#${origene.sampleReportId}`}
        profiles={liveProfiles("origene")}
      />
      <ProfileSlider
        productId="littlegeneius"
        productName={littlegeneius.name}
        tagline="Six ways to know your child better."
        coverage={littlegeneius.coverage ?? ""}
        cover={littlegeneius.image}
        reportHref={`/sample-reports/#${littlegeneius.sampleReportId}`}
        profiles={liveProfiles("littlegeneius")}
        introNote="One cheek swab for ages 3–12. Swipe to explore each profile."
        flush
      />
      <ProfileSlider
        productId="dtect-pgx"
        productName={pgx.name}
        tagline="Medicine, matched to your DNA."
        coverage={`${liveProfiles("dtect-pgx").length} medication profiles`}
        cover={pgx.image}
        reportHref={`/sample-reports/#${pgx.sampleReportId}`}
        profiles={liveProfiles("dtect-pgx")}
        introNote="One cheek swab, for all ages. Swipe to explore each profile."
        flush
      />
      {/* Scroll story: the 4 steps, ending on "Not sure which test is right for you?" */}
      <HowItWorksStory />
    </>
  );
}
