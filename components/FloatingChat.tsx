"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMessageCircle, FiX } from "react-icons/fi";
import FinaleChat from "@/components/home/story/FinaleChat";

// Floating chat button (bottom-right) on every page except the homepage, which already
// ends with the same chat. Opens the example WhatsApp chat from the homepage
// (components/home/story/FinaleChat.tsx): quick replies and typed questions open real WhatsApp.
// (Nov 2026: replaces the "Not sure which test is right for you?" chat section that used to end each inner page.)
// - A short "Not sure which test?" note pops out once per visit, a few seconds after the page opens.
// - Phones: the chat opens as a bottom sheet. Esc or × closes it.
// Styles under "Floating chat" in globals.css.

const SKIP_PATHS = ["/"]; // exact paths without the floating chat
const TEASER_KEY = "mgrc-chat-teaser";

export default function FloatingChat() {
  const pathname = usePathname() ?? "/";
  // the chat remembers which page it was opened on, so moving to another page closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenOn((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const [teaser, setTeaser] = useState(false);
  const [seen, setSeen] = useState(true); // badge "1" until the chat is opened once
  const btnRef = useRef<HTMLButtonElement>(null);
  const skip = SKIP_PATHS.includes(pathname.replace(/\/$/, "") || "/");

  // teaser note + badge, once per visit
  useEffect(() => {
    if (skip) return;
    let shown = false;
    try {
      shown = !!sessionStorage.getItem(TEASER_KEY);
    } catch {}
    if (shown) return;
    const t1 = window.setTimeout(() => {
      setSeen(false); // badge "1" appears with the note
      setTeaser(true);
    }, 6000);
    const t2 = window.setTimeout(() => setTeaser(false), 16000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [skip]);

  const markSeen = () => {
    setTeaser(false);
    setSeen(true);
    try {
      sessionStorage.setItem(TEASER_KEY, "1");
    } catch {}
  };

  // Esc closes (moving to another page closes it too, see openOn above)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (skip) return null;

  return (
    <div className={`fchat${open ? " is-open" : ""}`}>
      {/* Kept mounted (hidden while closed) so the chat starts playing when first opened, and keeps its messages */}
      <div className="fchat-panel" role="dialog" aria-label="Chat with MGRC" hidden={!open} inert={!open}>
        <FinaleChat active={open} onClose={() => setOpen(false)} />
      </div>

      {teaser && !open && (
        <button type="button" className="fchat-teaser" onClick={() => (markSeen(), setOpen(true))}>
          <b>Not sure which test?</b> Ask us, we reply on WhatsApp.
          <span
            role="button"
            tabIndex={0}
            aria-label="Hide message"
            className="fchat-teaser-x"
            onClick={(e) => {
              e.stopPropagation();
              markSeen();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                markSeen();
              }
            }}
          >
            <FiX aria-hidden />
          </span>
        </button>
      )}

      <button
        ref={btnRef}
        type="button"
        className="fchat-btn"
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with MGRC"}
        onClick={() => {
          markSeen();
          setOpen((o) => !o);
        }}
      >
        {open ? <FiX aria-hidden /> : <FiMessageCircle aria-hidden />}
        {!seen && !open && <span className="fchat-badge" aria-hidden>1</span>}
      </button>
    </div>
  );
}
