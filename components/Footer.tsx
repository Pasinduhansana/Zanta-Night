"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AtSign, Camera, Globe, Music, Play } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

const SOCIAL_ICONS = [
  { match: /instagram/i, Icon: Camera },
  { match: /tiktok/i, Icon: Music },
  { match: /facebook/i, Icon: AtSign },
  { match: /youtube/i, Icon: Play },
] as const;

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
      className="grain relative isolate overflow-hidden bg-abyss text-center sm:text-left"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[repeating-linear-gradient(90deg,rgba(247,248,242,.35)_0_7px,transparent_7px_13px)]"
      />
      <span aria-hidden className="absolute left-6 top-0 h-3 w-6 rounded-b-full bg-[#070b0a]" />
      <span aria-hidden className="absolute right-6 top-0 h-3 w-6 rounded-b-full bg-[#070b0a]" />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_100%,rgba(0,143,85,.18),transparent_70%)]"
      />

      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 translate-y-[18%] select-none whitespace-nowrap text-center font-display text-[clamp(4rem,18vw,17rem)] font-black uppercase leading-[0.72] tracking-[-0.04em] text-white/[0.05]"
      >
        ZANTA NIGHT
      </span>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-10 lg:px-20">
        <div className="grid grid-cols-1 justify-items-center gap-x-8 gap-y-6 pb-8 text-center sm:grid-cols-2 sm:justify-items-start sm:gap-y-8 sm:text-left lg:grid-cols-4">
          <div data-footer-reveal>
            <p className="font-display text-2xl leading-none sm:text-3xl">
              ZANTA <span className="text-acid">NIGHT</span>
            </p>
            <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-mist sm:mx-0 sm:text-sm">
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
            <ul className="mt-3 space-y-2">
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

          <div data-footer-reveal className="hidden sm:block">
            <p className="kicker text-acid">{t.footer.lineup}</p>
            <ul className="mt-3 space-y-2">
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
            <ul className="mt-3 space-y-2">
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
          className="flex flex-col items-center gap-3 border-t border-dashed border-white/12 pt-5 sm:flex-row sm:justify-between"
        >
          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-mist/70">
            © {EVENT.organizer} · {EVENT.name}
          </p>

          <div className="flex items-center justify-center gap-2 sm:order-none">
            {EVENT.socials.map((social) => {
              const Icon =
                SOCIAL_ICONS.find((entry) => entry.match.test(social.label))?.Icon ?? Globe;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-mist transition-colors hover:border-acid hover:text-acid"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                </a>
              );
            })}
          </div>

          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-mist/70 sm:text-right">
            {t.footer.venueYear(
              EVENT.venue.statusLabel,
              EVENT.date.year ? t.event.yearConfirmed : t.event.yearPending,
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
