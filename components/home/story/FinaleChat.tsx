"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowRight, FiRotateCcw, FiSend, FiX } from "react-icons/fi";
import { getProduct } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

// A short WhatsApp-style chat at the end of the homepage scroll story.
// It plays once when the finale appears: a visitor asks which test to choose, MGRC asks
// who it's for, and three quick replies appear. Picking one shows the matching product
// (wording from lib/products.ts) and a button to continue on real WhatsApp. Visitors can
// also type their own question: "Send" opens WhatsApp with that message filled in.
// It is a preview, not a live chat — the label says so, and every action leads to WhatsApp.
// Some touches adapted from "Parlor" (Oversight Supply): bubbles spring in from their
// corner, a hopping typing indicator, header status, and press-in buttons.

type Msg = { id: number; from: "you" | "mgrc"; text: string };
type Choice = { label: string; productId: string; ask: string };

const CHOICES: Choice[] = [
  { label: "For me (13+)", productId: "origene", ask: "Hi MGRC, I'd like a DNA test for myself. Is ORIGENE right for me?" },
  { label: "For my child (3–12)", productId: "littlegeneius", ask: "Hi MGRC, I'd like a DNA test for my child. Is LittleGENEius right for us?" },
  { label: "About my medication", productId: "dtect-pgx", ask: "Hi MGRC, I'd like to know how my genes affect my medicines. Is Dtect PGx right for me?" },
];

const OPENING = [
  "Hi MGRC! Not sure which DNA test is right for me.",
  "Happy to help! Who is the test for?",
];

let uid = 1;

// `onClose`: shows a × in the header (used by the floating chat on inner pages, components/FloatingChat.tsx)
export default function FinaleChat({ active, onClose }: { active: boolean; onClose?: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [ready, setReady] = useState(false); // quick replies usable
  const [picked, setPicked] = useState<Choice | null>(null);
  const [value, setValue] = useState("");
  const [run, setRun] = useState(0); // bump to replay
  const started = useRef(false);
  const timers = useRef<number[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, reduced.current ? 0 : ms));
  };
  const add = (from: Msg["from"], text: string) => setMsgs((m) => [...m, { id: uid++, from, text }]);

  // play the opening once the finale is on screen
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    later(350, () => add("you", OPENING[0]));
    later(1000, () => setTyping(true));
    later(2200, () => {
      setTyping(false);
      add("mgrc", OPENING[1]);
    });
    later(2650, () => setReady(true));
  }, [active, run]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // keep the newest message in view
  useEffect(() => {
    const b = bodyRef.current;
    if (b) b.scrollTo({ top: b.scrollHeight, behavior: reduced.current ? "auto" : "smooth" });
  }, [msgs, typing, picked]);

  const pick = (c: Choice) => {
    if (typing) return;
    const p = getProduct(c.productId)!;
    setPicked(null);
    add("you", c.label);
    later(400, () => setTyping(true));
    later(1400, () => {
      setTyping(false);
      add("mgrc", `${p.name.replace("®", "")} could be a good fit. ${p.tagline}. ${p.forWho}.`);
      setPicked(c);
    });
  };

  // a typed question goes straight to WhatsApp (opened in a new tab from the click)
  const send = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    setValue("");
    setPicked(null);
    add("you", q);
    window.open(whatsappLink(q), "_blank", "noopener,noreferrer");
    later(500, () => add("mgrc", "Opening WhatsApp so our team can reply to you there."));
  };

  const replay = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMsgs([]);
    setTyping(false);
    setReady(false);
    setPicked(null);
    setValue("");
    started.current = false;
    setRun((r) => r + 1);
  };

  const product = picked ? getProduct(picked.productId) : null;

  return (
    <div className="finale-chat w-full overflow-hidden rounded-3xl border border-white/15 bg-night/80 shadow-[0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/10 bg-[#0f5e4b]/90 px-4 py-3">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-[0.6rem] font-bold tracking-tight text-ink">
          MGRC
          <i className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#0f5e4b] bg-[#25D366]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">MGRC Genetic Tests</p>
          <p className="text-xs text-white/70">{typing ? "typing…" : "replies on WhatsApp"}</p>
        </div>
        <button
          type="button"
          onClick={replay}
          aria-label="Replay chat"
          className="chat-replay flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        >
          <FiRotateCcw aria-hidden />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
          >
            <FiX aria-hidden />
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={bodyRef} className="finale-chat-body flex flex-col gap-2 overflow-y-auto px-4 py-4" aria-live="polite">
        <p className="mx-auto mb-1 rounded-full bg-white/10 px-3 py-1 text-[0.7rem] text-white/60">Example chat · your real chat opens in WhatsApp</p>
        {msgs.map((m) => (
          <p
            key={m.id}
            className={`chat-bubble max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
              m.from === "you" ? "is-you self-end rounded-br-md bg-[#1f7a5c] text-white" : "is-mgrc self-start rounded-bl-md bg-white text-ink"
            }`}
          >
            {m.text}
          </p>
        ))}
        {typing && (
          <span
            className="chat-bubble is-mgrc flex w-14 items-center justify-center gap-1 self-start rounded-2xl rounded-bl-md bg-white px-3 py-3"
            aria-label="MGRC is typing"
          >
            <i className="typing-dot" />
            <i className="typing-dot" />
            <i className="typing-dot" />
          </span>
        )}
        {product && !typing && (
          <div className="chat-bubble is-mgrc flex flex-wrap items-center gap-2 self-start pt-1">
            <a
              href={whatsappLink(picked!.ask)}
              target="_blank"
              rel="noopener noreferrer"
              className="chat-press inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-ink"
            >
              <FaWhatsapp aria-hidden /> Continue on WhatsApp
            </a>
            <Link href={`/products/${product.id}/`} className="inline-flex items-center gap-1 px-1 py-2 text-sm font-semibold text-white/80 hover:text-white">
              View {product.name.replace("®", "")} <FiArrowRight aria-hidden />
            </Link>
          </div>
        )}
      </div>

      {/* Quick replies + your own question */}
      <div className="border-t border-white/10 px-4 py-3">
        <div className="chat-chips flex flex-wrap gap-2 pb-2.5">
          {CHOICES.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => pick(c)}
              disabled={!ready || typing}
              aria-pressed={picked?.label === c.label}
              className="chat-press rounded-full border border-gold/60 px-3 py-1.5 text-sm font-semibold text-gold hover:bg-gold hover:text-ink disabled:opacity-40 aria-pressed:bg-gold aria-pressed:text-ink"
            >
              {c.label}
            </button>
          ))}
        </div>
        <form onSubmit={send} className="flex items-center gap-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Or type your own question…"
            aria-label="Your question for MGRC (opens WhatsApp)"
            className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-gold/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Send on WhatsApp"
            className="chat-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-ink disabled:opacity-40"
          >
            <FiSend aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
}
