"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { navLinks } from "@/lib/site";

const clean = (p: string) => p.replace(/\/$/, "") || "/";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Slimmer header with a soft shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    clean(href) === "/" ? clean(pathname) === "/" : clean(pathname).startsWith(clean(href));

  // "Order now" WhatsApp button removed Nov 2026 (too many WhatsApp buttons on the page).

  // Homepage only: see-through header over the hero video until the page is scrolled
  // (or the phone menu is opened). Every other page keeps the white header.
  const overlay = clean(pathname) === "/" && !scrolled && !open;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        overlay
          ? "border-transparent bg-transparent"
          : scrolled
            ? "border-gray-200/70 bg-white/95 shadow-[0_6px_20px_rgba(0,0,0,0.07)] backdrop-blur"
            : "border-gray-200 bg-white/95 backdrop-blur"
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] transition-[height] duration-300 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        <Link href="/" aria-label="MGRC Shop home" className="shrink-0">
          <Image
            src={overlay ? "/images/mgrc-logo-white.png" : "/images/mgrc-logo.png"}
            alt="Malaysian Genomics Resource Centre"
            width={245}
            height={100}
            className={`w-auto transition-[height] duration-300 ${scrolled ? "h-10" : "h-12"}`}
            priority
          />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:bg-gold after:transition-transform after:duration-300 ${
                isActive(link.href)
                  ? `${overlay ? "text-white" : "text-ink"} after:scale-x-100`
                  : `${overlay ? "text-white/80 hover:text-white" : "text-gray-600 hover:text-ink"} after:scale-x-0 hover:after:scale-x-100`
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 lg:justify-self-end">
          <button
            type="button"
            className={`p-2 lg:hidden ${overlay ? "text-white" : "text-ink"}`}
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-gray-200 bg-white lg:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block border-l-4 px-4 py-3 font-medium ${
                isActive(link.href) ? "border-gold bg-mist text-ink" : "border-transparent text-gray-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
