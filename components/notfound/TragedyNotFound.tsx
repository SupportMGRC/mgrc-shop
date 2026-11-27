"use client";

import Link from "next/link";
import Image from "next/image";

// 404 page: minimal and light, in the spirit of nudge's "Oh, the tragedy!" 404
// (404s.design/sites/nudge), with MGRC's own header and links. Illustration: watercolour of the
// sample-return parcel tipped over at the door (public/images/404/lost-parcel.webp, 900×600).
// Styles under "404 page" in globals.css.

export default function TragedyNotFound() {
  return (
    <section className="nf-t">
      <Image
        src="/images/404/lost-parcel.webp"
        alt="Watercolour of a parcel tipped over at a front door, with a sample tube rolled out onto the floor"
        width={900}
        height={600}
        priority
        className="nf-t-art"
      />
      <h1 className="nf-t-h">Oh, the tragedy!</h1>
      <p className="nf-t-p">The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.</p>
      <div className="nf-t-btns">
        <Link href="/" className="nf-t-btn is-primary">Go to homepage</Link>
        <button type="button" className="nf-t-btn is-soft" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
      <nav className="nf-t-more" aria-label="Popular pages">
        <p>You might be looking for:</p>
        <div>
          <Link href="/products/">Our Products</Link>
          <Link href="/sample-reports/">Sample Reports</Link>
          <Link href="/faq/">FAQ</Link>
        </div>
      </nav>
    </section>
  );
}
