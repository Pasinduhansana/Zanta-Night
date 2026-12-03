"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

type IconProps = { className?: string };

function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M14.6 3h-2.3a4.6 4.6 0 0 0-4.6 4.6v2.6H5.2v4h2.5v6.8h4.2v-6.8h3l.7-4h-3.7V7.9c0-.9.7-1.6 1.6-1.6h2.1V3Z" />
    </svg>
  );
}

function TikTokIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M14.2 2.5v11.9a3.7 3.7 0 1 1-3.2-3.67V7.95a6.7 6.7 0 1 0 5.7 6.6V8.4a6.3 6.3 0 0 0 3.8 1.25V5.8a3.9 3.9 0 0 1-3.8-3.3Z" />
    </svg>
  );
}

function YoutubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M21.4 7.2a2.7 2.7 0 0 0-1.9-1.9C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.5.5A2.7 2.7 0 0 0 2.6 7.2 28 28 0 0 0 2.1 12a28 28 0 0 0 .5 4.8 2.7 2.7 0 0 0 1.9 1.9c1.6.5 7.5.5 7.5.5s5.9 0 7.5-.5a2.7 2.7 0 0 0 1.9-1.9 28 28 0 0 0 .5-4.8 28 28 0 0 0-.5-4.8ZM10 15.2V8.8l5.6 3.2L10 15.2Z" />
    </svg>
  );
}

const SOCIAL_ICONS = [
  { match: /instagram/i, Icon: InstagramIcon },
  { match: /tiktok/i, Icon: TikTokIcon },
  { match: /facebook/i, Icon: FacebookIcon },
  { match: /youtube/i, Icon: YoutubeIcon },
] as const;

export default function Footer() {
  const t = useT();
  const pathname = usePathname();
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

  if (pathname === "/booking") return null;

  return (
    <footer
      ref={rootRef}
      className="grain relative isolate overflow-hidden bg-abyss text-center sm:text-left"
    >
      <svg
        aria-hidden
        viewBox="0 0 1440 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-4 w-full"
      >
        <polyline
          points="0,7 36,12 82,4 130,10 176,3 228,11 274,5 328,9 376,3 430,12 482,6 534,10 588,4 640,11 696,5 748,9 802,3 856,12 908,6 962,10 1014,4 1068,11 1122,5 1176,9 1230,3 1284,12 1338,6 1392,10 1440,7"
          fill="none"
          stroke="rgba(247,248,242,0.4)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span aria-hidden className="absolute left-6 top-0 h-3 w-6 rounded-b-full bg-[#0a0a0b]" />
      <span aria-hidden className="absolute right-6 top-0 h-3 w-6 rounded-b-full bg-[#0a0a0b]" />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_100%,rgba(255,255,255,.05),transparent_70%)]"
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
            © {EVENT.organizer} · by <a href="https://www.nexcode.lk" target="_blank" rel="noreferrer" className="text-acid hover:text-acid/80">
              Nexcode
            </a>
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
