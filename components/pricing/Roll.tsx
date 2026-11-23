"use client";

import { useLayoutEffect, useMemo, useRef, useState, useEffect } from "react";
import type { CSSProperties } from "react";

// A price whose digits roll to the new value (each digit is its own fixed-width column).
// Adapted from the "Studio" / "License" pricing heroes (Oversight Supply).
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const EASE = "cubic-bezier(.2,.8,.2,1)";
const fmt = new Intl.NumberFormat("en-MY", { maximumFractionDigits: 0 });

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return r;
}

export default function Roll({ value }: { value: number }) {
  const reduced = useReduced();
  const row = useRef<HTMLSpanElement>(null);
  const prev = useRef(new Map<string, number>());
  const chars = useMemo(() => {
    const s = fmt.format(value);
    return [...s].map((ch, i) => ({ ch, k: (/\d/.test(ch) ? "d" : "g") + (s.length - i) }));
  }, [value]);

  // digits that appear rise in; digits that move sideways glide
  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const next = new Map<string, number>();
    const first = prev.current.size === 0;
    el.querySelectorAll<HTMLElement>("[data-k]").forEach((n) => {
      const k = n.dataset.k!;
      const x = n.offsetLeft;
      next.set(k, x);
      if (first || reduced) return;
      const was = prev.current.get(k);
      if (was === undefined) n.animate([{ opacity: 0, transform: "translateY(40%)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: EASE });
      else if (was !== x) n.animate([{ transform: `translateX(${was - x}px)` }, { transform: "none" }], { duration: 400, easing: EASE });
    });
    prev.current = next;
  }, [chars, reduced]);

  return (
    <span className="pr-roll" ref={row} aria-hidden="true">
      {chars.map((c, i) =>
        /\d/.test(c.ch) ? (
          <span key={c.k} data-k={c.k} className="pr-roll-col" style={{ "--n": i } as CSSProperties}>
            <span className="pr-roll-sizer">0</span>
            <span className="pr-roll-strip" style={{ transform: `translateY(${-Number(c.ch) * 10}%)` }}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={c.k} data-k={c.k} className="pr-roll-sym">
            {c.ch}
          </span>
        ),
      )}
    </span>
  );
}
