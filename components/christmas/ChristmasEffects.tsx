"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SleighTeam, useChristmas, useReducedMotion } from "./shared";

// Christmas effects across the shop: light falling snow, and Santa's sleigh flying past
// now and then. Only while a Christmas promo is running (lib/promo.ts), never for visitors
// with "reduce motion" turned on, and clicks always go straight through to the page.

const SANTA_MAX_PER_VISIT = 3; // flights per visit (a new tab or window starts a new visit)
const SANTA_FIRST = [15, 35]; // seconds after landing on the site, random between these
const SANTA_GAP = [70, 150]; // seconds between flights
const SANTA_SKIP = ["/sample-reports", "/terms", "/refund-policy", "/disclaimer"];
const SANTA_KEY = "mgrc-santa-flights";

export default function ChristmasEffects({ santa = true }: { santa?: boolean }) {
  const on = useChristmas();
  const reduced = useReducedMotion();
  if (!on || reduced) return null;
  return (
    <>
      <Snowfall />
      {santa && <SantaFlyby />}
    </>
  );
}

// ── Falling snow (one canvas over the page) ───────────────────────────────

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number; crystal: boolean; rot: number; spin: number };

function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;

    const make = (top: boolean): Flake => {
      const crystal = Math.random() < 0.22;
      return {
        x: Math.random() * w,
        y: top ? -12 : Math.random() * h,
        r: crystal ? 4 + Math.random() * 4 : 1.2 + Math.random() * 2.2,
        vy: 18 + Math.random() * 34, // px per second
        sway: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.55 + Math.random() * 0.4,
        crystal,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.6,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // fewer flakes on phones: about 18 on a phone, up to 46 on a wide screen
      const count = Math.round(Math.min(46, Math.max(18, w / 32)));
      flakes = flakes.slice(0, count);
      while (flakes.length < count) flakes.push(make(false));
    };

    const drawCrystal = (f: Flake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -f.r);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(-f.r * 0.3, -f.r * 0.8);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(f.r * 0.3, -f.r * 0.8);
      }
      ctx.stroke();
      ctx.restore();
    };

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      ctx.clearRect(0, 0, w, h);
      // a soft shadow keeps white snow visible on the white parts of the site
      ctx.shadowColor = "rgba(40, 45, 60, 0.28)";
      ctx.shadowBlur = 2;
      ctx.lineCap = "round";
      ctx.lineWidth = 1.3;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        f.rot += f.spin * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y - f.r > h) flakes[i] = make(true);
        ctx.globalAlpha = f.a;
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "#fff";
        if (f.crystal) drawCrystal({ ...f, x });
        else {
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    // pause while the tab is in the background (saves battery)
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="xm-snow" aria-hidden="true" />;
}

// ── Santa flying past at random times ─────────────────────────────────────

const rand = ([a, b]: number[]) => (a + Math.random() * (b - a)) * 1000;

function flightsSoFar() {
  try {
    return Number(sessionStorage.getItem(SANTA_KEY) || 0);
  } catch {
    return SANTA_MAX_PER_VISIT; // storage blocked: skip Santa rather than repeat him on every page
  }
}

function SantaFlyby() {
  const pathname = usePathname() ?? "";
  const [flight, setFlight] = useState<{ id: number; top: number } | null>(null);
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(tryFly, ms);
    };

    function tryFly() {
      if (flightsSoFar() >= SANTA_MAX_PER_VISIT) return;
      const busy =
        document.hidden ||
        !!document.querySelector('[aria-modal="true"]') || // promo popup or report viewer open
        SANTA_SKIP.some((p) => pathRef.current.startsWith(p));
      if (busy) return schedule(10000);
      try {
        sessionStorage.setItem(SANTA_KEY, String(flightsSoFar() + 1));
      } catch {}
      setFlight({ id: Date.now(), top: 10 + Math.random() * 22 });
      schedule(rand(SANTA_GAP));
    }

    schedule(rand(SANTA_FIRST));
    return () => clearTimeout(timer);
  }, []);

  if (!flight) return null;
  return (
    <div key={flight.id} className="xm-fly" style={{ top: `${flight.top}vh` }} onAnimationEnd={(e) => e.target === e.currentTarget && setFlight(null)} aria-hidden="true">
      <SleighTeam className="xm-fly-team" />
    </div>
  );
}
