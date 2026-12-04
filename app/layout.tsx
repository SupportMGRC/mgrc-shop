import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./christmas.css";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import PromoPopup from "@/components/promo/PromoPopup";
import FloatingChat from "@/components/FloatingChat";
import { promoScript } from "@/lib/promo";
import ShopChrome from "@/components/ShopChrome";
import ChristmasEffects from "@/components/christmas/ChristmasEffects";

// General Sans (Fontshare, free for commercial use — licence in app/fonts/).
// Self-hosted, so it works in the static build and doesn't depend on Fontshare's servers.
// Semibold for headings, Regular for body text.
const generalSans = localFont({
  src: [
    { path: "./fonts/GeneralSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-Semibold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

// Great Vibes (Google Fonts, SIL Open Font License — licence in app/fonts/): the script
// "Merry Christmas" lettering. Only used by the Christmas look; the browser downloads it
// only on pages that show that lettering.
const greatVibes = localFont({
  src: "./fonts/GreatVibes-Regular.woff2",
  weight: "400",
  variable: "--font-script",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "MGRC Shop | Genetic Tests in Malaysia",
  description:
    "Genetic screening tests by Malaysian Genomics Resource Centre. Order via WhatsApp.",
};

// Turns on the site animations before the page is shown — unless the visitor has
// "reduce motion" turned on. If the animation script hasn't started after 4 seconds
// (e.g. JavaScript failed), animations are switched off so nothing stays hidden.
const motionScript = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;d.classList.add('motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('motion')},4000)}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {promoScript && <script dangerouslySetInnerHTML={{ __html: promoScript }} />}
      </head>
      <body
        className={`${generalSans.variable} ${greatVibes.variable} flex min-h-screen flex-col antialiased`}
      >
        <ShopChrome>
          <TopBar />
          <Header />
        </ShopChrome>
        <main className="flex-1">{children}</main>
        <ShopChrome>
          <Footer />
        </ShopChrome>
        {/* Floating WhatsApp button removed Nov 2026 (too many WhatsApp buttons). To bring it back: <WhatsAppButton /> */}
        <Motion />
        <ShopChrome>
          <PromoPopup />
          <FloatingChat />
          {/* Christmas: falling snow + Santa flying past (only while a Christmas promo runs) */}
          <ChristmasEffects />
        </ShopChrome>
      </body>
    </html>
  );
}
