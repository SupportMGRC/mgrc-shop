"use client";

import { usePathname } from "next/navigation";

// Wraps the shop's header, footer, promo bar and popup. The landing page (/landing/) is a
// single full-screen page with its own top bar, so these are left out there.
export const BARE_PATHS = ["/landing"];

export default function ShopChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  if (BARE_PATHS.some((p) => pathname.startsWith(p))) return null;
  return <>{children}</>;
}
