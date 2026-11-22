"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

/**
 * Landing hero — minimal and premium.
 * Flat dark-green stage with only the essentials: wordmark, ticket-shaped
 * price, venue and the primary booking CTA. GSAP powers the restrained
 * hover states (title, ticket, CTA).
 */
export default function Hero() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLSpanElement | null>(null);
  const ticketRef = useRef<HTMLAnchorElement | null>(null);
  const ctaRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
        const binds: Array<[HTMLElement, gsap.TweenVars, gsap.TweenVars]> = [];

        if (titleRef.current) {
          binds.push([
            titleRef.current,
            { y: -4, scale: 1.018, duration: 0.8 },
            { y: 0, scale: 1, duration: 0.7 },
          ]);
        }
        if (ticketRef.current) {
          binds.push([
            ticketRef.current,
            {
              y: -7,
              scale: 1.03,
              borderColor: "rgba(182,255,0,0.45)",
              boxShadow: "0 18px 44px -18px rgba(182,255,0,0.35)",
              duration: 0.45,
            },
            {
              y: 0,
              scale: 1,
              borderColor: "rgba(247,248,242,0.15)",
              boxShadow: "0 0px 0px 0px rgba(182,255,0,0)",
              duration: 0.5,
            },
          ]);
        }
        if (ctaRef.current) {
          binds.push([
            ctaRef.current,
            { y: -3, scale: 1.03, duration: 0.4 },
            { y: 0, scale: 1, duration: 0.45 },
          ]);
        }

        const cleanups = binds.map(([el, enter, rest]) => {
          const on = () =>
            gsap.to(el, { ...enter, ease: "power3.out", overwrite: "auto" });
          const off = () =>
            gsap.to(el, { ...rest, ease: "power2.out", overwrite: "auto" });
          el.addEventListener("mouseenter", on);
          el.addEventListener("mouseleave", off);
          return () => {
            el.removeEventListener("mouseenter", on);
            el.removeEventListener("mouseleave", off);
          };
        });

        return () => cleanups.forEach((fn) => fn());
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative isolate flex min-h-[100svh] items-center justify-center bg-abyss px-6 py-28"
    >
      <div className="flex w-full flex-col items-center text-center">
        <h1 className="sr-only">
          {EVENT.name} — {t.event.subtitle}
        </h1>

        {/* ---------------------------------------------------------- title */}
        <div aria-hidden className="fade-up" style={{ ["--d" as string]: "0.15s" }}>
          <span
            ref={titleRef}
            className="block whitespace-nowrap font-display text-[clamp(3rem,11vw,8.5rem)] font-medium leading-none tracking-[-0.02em] text-bone will-change-transform"
          >
            {EVENT.name}
          </span>
        </div>

        {/* -------------------------------------------------- ticket price */}
        <div className="fade-up mt-10" style={{ ["--d" as string]: "0.3s" }}>
          <Link
            ref={ticketRef}
            href="/booking?qty=1"
            aria-label={t.nav.getTicketsFrom(EVENT.ticket.priceLabel)}
            className="relative inline-flex items-center gap-4 rounded-[8px] border border-white/15 bg-white/[0.045] py-4 pl-5 pr-5 will-change-transform sm:gap-5 sm:pl-7 sm:pr-7"
          >
            <span className="block text-left">
              <span className="block text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-mist">
                {t.hero.from}
              </span>
              <span className="mt-1.5 block font-display text-[clamp(1.6rem,4vw,2.3rem)] font-semibold leading-none text-bone">
                {EVENT.ticket.priceLabel}
              </span>
            </span>
            <span
              aria-hidden
              className="hidden h-11 border-l border-dashed border-white/25 sm:block"
            />
            <span className="hidden text-left text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-acid sm:block">
              {t.event.category}
            </span>
            {/* ticket cutouts */}
            <span
              aria-hidden
              className="absolute -left-[9px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-abyss"
            />
            <span
              aria-hidden
              className="absolute -right-[9px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-abyss"
            />
          </Link>
        </div>

        {/* -------------------------------------------------------- venue */}
        <p
          className="fade-up mt-8 text-[0.7rem] font-medium uppercase tracking-[0.32em] text-mist"
          style={{ ["--d" as string]: "0.45s" }}
        >
          {EVENT.venue.statusLabel}
        </p>

        {/* ----------------------------------------------------------- cta */}
        <div className="fade-up mt-9" style={{ ["--d" as string]: "0.55s" }}>
          <span ref={ctaRef} className="inline-flex will-change-transform">
            <Link href="/booking?qty=1" className="btn-acid px-8 py-4 text-[0.72rem]">
              <Ticket className="h-4 w-4" strokeWidth={2.5} />
              {t.hero.cta(EVENT.ticket.priceLabel)}
            </Link>
          </span>
        </div>
      </div>
    </section>
  );
}
