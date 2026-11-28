"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

export default function Footer() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const items = Array.from(root.querySelectorAll<HTMLElement>("[data-footer-reveal]"));
      if (!items.length) return;
      gsap.set(items, { y: 34, opacity: 0, filter: "blur(8px)" });
      ScrollTrigger.batch(items, {
        start: "top 96%",
        once: true,
        interval: 0.12,
        batchMax: 4,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.9,
            stagger: 0.1,
            ease: "power3.out",
            overwrite: "auto",
          }),
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={rootRef}
      className="grain relative isolate overflow-hidden border-t border-white/10 bg-abyss"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_100%,rgba(0,143,85,.18),transparent_70%)]"
      />
      <div className="relative w-full px-8 pt-16 sm:px-14 lg:px-20 sm:pt-20">
        <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          <div data-footer-reveal>
            <p className="font-display text-3xl leading-none">
              ZANTA <span className="text-acid">NIGHT</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              {t.footer.blurb(
                t.event.subtitle,
                t.event.dateShort,
                EVENT.time.label,
                EVENT.organizer,
              )}
            </p>
          </div>

          <nav aria-label="Footer navigation" data-footer-reveal>
            <p className="kicker text-acid">{t.footer.explore}</p>
            <ul className="mt-4 space-y-2.5">
              {EVENT.nav.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-mist transition-colors hover:text-acid"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/booking"
                  className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-mist transition-colors hover:text-acid"
                >
                  {t.footer.bookTickets}
                </Link>
              </li>
            </ul>
          </nav>

          <div data-footer-reveal>
            <p className="kicker text-acid">{t.footer.lineup}</p>
            <ul className="mt-4 space-y-2.5">
              {EVENT.performers.map((p) => (
                <li
                  key={p.slug}
                  className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-mist"
                >
                  {p.name}
                </li>
              ))}
            </ul>
          </div>

          <div data-footer-reveal>
            <p className="kicker text-acid">{t.footer.mainSponsors}</p>
            <ul className="mt-4 space-y-2.5">
              {EVENT.sponsors.map((s) => (
                <li
                  key={s.name}
                  className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-mist"
                >
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          data-footer-reveal
          className="flex flex-col gap-3 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-mist/70">
            © {EVENT.organizer} · {EVENT.name}
          </p>
          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-mist/70">
            {t.footer.venueYear(
              EVENT.venue.statusLabel,
              EVENT.date.year ? t.event.yearConfirmed : t.event.yearPending,
            )}
          </p>
        </div>
      </div>

      <div aria-hidden data-footer-reveal className="relative select-none overflow-hidden">
        <p className="translate-y-[18%] whitespace-nowrap text-center font-display text-[clamp(4rem,15.5vw,15rem)] leading-[0.75] text-hollow opacity-30">
          ZANTA NIGHT
        </p>
      </div>
    </footer>
  );
}
