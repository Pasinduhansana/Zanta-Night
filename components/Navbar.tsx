"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Ticket } from "lucide-react";
import { EVENT } from "@/lib/event-config";
import { LANGS, useLang, useSetLang, useT, type Lang } from "@/components/providers/LanguageProvider";

const LANG_LABELS: Record<Lang, string> = { en: "EN", si: "සිං" };

function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const setLang = useSetLang();
  return (
    <div
      role="group"
      aria-label="Language"
      className={`flex h-9 items-center gap-3 rounded-[4px] border border-white/50 px-3 sm:h-10 sm:text-[0.78rem] ${className}`}
    >
      {LANGS.map((code, i) => (
        <div key={code} className="flex flex-row items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`cursor-pointer leading-none transition-opacity ${lang === code ? "opacity-100 " : "opacity-50 hover:opacity-100"}`}
          >
            {LANG_LABELS[code]}
          </button>

          {i === 0 && <div className="h-6 border-r w-full border-white/50" />}
        </div>
      ))}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const t = useT();

  // hide the bar while scrolling down, bring it back on the way up
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    setScrolled(last > 24);
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (open) {
        setHidden(false);
      } else if (y > 160 && y > last + 8) {
        setHidden(true);
      } else if (y < last - 8 || y <= 160) {
        setHidden(false);
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  // Close the menu when the route changes (render-phase adjustment).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header
        className={[
          "fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-4",
          "pointer-events-none transition-[transform,background-color,backdrop-filter] duration-500",
          "sm:h-20 sm:px-8",
          scrolled && !hidden
            ? "border-b border-white/10 bg-abyss/70 backdrop-blur-xl supports-[backdrop-filter]:bg-abyss/60"
            : "border-b border-transparent bg-transparent backdrop-blur-none",
          hidden ? "-translate-y-full" : "translate-y-0",
        ].join(" ")}
      >
        {/* left — logo mark + brand (brand centres itself on desktop) */}
        <div className="pointer-events-auto flex items-center text-white mix-blend-difference">
          <Link href="/#home" aria-label={`${EVENT.name} home`} className="group/logo relative inline-flex items-center justify-center">
            <span aria-hidden className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center sm:h-[38px] sm:w-[38px]">
              <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full overflow-visible">
                <g
                  className="origin-center transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/logo:rotate-[60deg]"
                  style={{ transformBox: "fill-box" }}
                >
                  <path
                    d="M24 3 L42 13.5 L42 34.5 L24 45 L6 34.5 L6 13.5 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    opacity="0.35"
                  />
                  <path
                    d="M24 3 L42 13.5 L42 34.5 L24 45 L6 34.5 L6 13.5 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    pathLength={100}
                    strokeDasharray="20 80"
                    className="hex-dash opacity-90"
                  />
                </g>
              </svg>
              <span className="relative font-display text-[11px] leading-none tracking-tight">ZN</span>
            </span>
          </Link>
          <Link
            href="/#home"
            className="ml-3 whitespace-nowrap font-display text-[15px] uppercase leading-none tracking-[0.06em] transition-opacity hover:opacity-70 sm:text-[17px] md:absolute md:left-1/2 md:top-1/2 md:ml-0 md:-translate-x-1/2 md:-translate-y-1/2"
          >
            {EVENT.name}
          </Link>
        </div>

        {/* right — actions in a solid plate */}
        <div className="pointer-events-auto flex h-9 items-center gap-4  px-4 text-[0.7rem] font-bold uppercase leading-none tracking-[0.16em]">
          <LangSwitch />
          <Link
            href="/booking"
            className="hidden leading-none transition-opacity hover:opacity-60 sm:inline-flex items-center rounded-[4px]  bg-white  text-black sm:h-10 sm:gap-7 sm:px-6 sm:text-[0.78rem]"
          >
            {t.nav.getTickets}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            aria-controls="site-menu"
            className="inline-flex h-9 cursor-pointer items-center rounded-[4px] border border-white/50 px-3 text-[0.7rem] uppercase leading-none transition-opacity hover:opacity-60 sm:h-10 sm:px-6 sm:text-[0.78rem]"
          >
            {t.nav.menu}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40"
          >
            <div className="absolute inset-0 bg-abyss/97 backdrop-blur-2xl" onClick={close} />
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full flex-col justify-center gap-2 overflow-y-auto px-6 pt-20 sm:px-14 sm:pt-16"
            >
              <span className="mb-6 text-jade text-[20px] font-semibold">{t.nav.menu}</span>
              {EVENT.nav.map((item, i) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, x: -28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i + 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={close}
                    className="group flex items-baseline gap-3 border-b border-white/8 py-3 font-display text-[clamp(2.1rem,10vw,6rem)] uppercase text-bone transition-colors hover:text-acid sm:gap-4 sm:py-4 sm:text-6xl"
                  >
                    <span className="font-sans text-[20px] tracking-[0.3em] text-jade">0{i + 1}</span>
                    {t.nav[item.key]}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-row items-stretch gap-2 sm:gap-3"
              >
                <Link
                  href="/booking"
                  onClick={close}
                  className="btn-acid min-w-0 flex-1 px-3 py-3.5 text-[0.6rem] sm:px-6 sm:py-4 sm:text-xs"
                >
                  <Ticket className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  {t.nav.getTicketsFrom(EVENT.ticket.priceLabel)}
                </Link>
                <Link
                  href="/login"
                  onClick={close}
                  className="btn-ghost min-w-0 flex-1 border-acid/40 px-3 py-3.5 text-[0.6rem] sm:px-6 sm:py-4 sm:text-xs"
                >
                  {t.nav.myTickets}
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
