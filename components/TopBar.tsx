import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { activePromo } from "@/lib/promo";

// Promo announcement bar above the header (text in lib/promo.ts). Shows only while a promo
// is running ("promo-only" in globals.css); otherwise there is no bar at all.
// The link to mgrc.com.my lives in the footer (Nov 2026). Styles under "Top bar" in globals.css.
export default function TopBar() {
  if (!activePromo) return null;
  return (
    <div className={`topbar promo-only${activePromo.theme === "christmas" ? " is-xmas" : ""}`}>
      <p className="topbar-promo">
        <span className="topbar-tag">{activePromo.name}</span>
        <span className="topbar-msg">{activePromo.bar}</span>
        <span className="topbar-end">Ends {activePromo.endLabel.replace(/ \d{4}$/, "")}</span>
        <Link href="/products/#pricing" className="topbar-cta">
          View offer
          <FiArrowRight aria-hidden />
        </Link>
      </p>
    </div>
  );
}
