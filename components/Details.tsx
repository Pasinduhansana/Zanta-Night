"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { Ticket } from "lucide-react";
import { useTextReveal } from "@/components/cinematic/usePageCinematics";

/**
 * Section 5 — premium editorial event details.
 * Oversized rows reveal line-by-line as the giant date ghost parallaxes behind.
 */
export default function Details() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const ghostRef = useRef<HTMLSpanElement | null>(null);
  useTextReveal(rootRef);

  const rows = [
    {
      label: t.tickets.details.date,
      value: `${t.event.dateShort}${EVENT.date.year ? ` ${EVENT.date.year}` : ""}`,
      note: EVENT.date.year
        ? t.event.yearConfirmed
        : t.event.yearPending,
    },
    { label: t.tickets.details.time, value: EVENT.time.label, note: t.intro.doors },
    {
      label: t.tickets.details.venue,
      value: EVENT.venue.statusLabel,
      note: EVENT.venue.city ?? EVENT.name,
    },
    {
      label: t.tickets.details.entry,
      value: `${t.event.category} · ${EVENT.ticket.priceLabel}`,
      note: t.tickets.gateNote(EVENT.ticket.gatePriceLabel, t.event.dateShort),
    },
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rowAnims = gsap.utils.toArray<HTMLElement>("[data-detail-row]").map((row) =>
          gsap.fromTo(
            row,
            { clipPath: "inset(0 0 100% 0)", y: 44 },
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              duration: 1.1,
              ease: "power4.out",
              scrollTrigger: { trigger: row, start: "top 88%" },
            },
          ),
        );

        const ghost = ghostRef.current
          ? gsap.to(ghostRef.current, {
              yPercent: -22,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            })
          : null;

        return () => {
          rowAnims.forEach((a) => {
            a.scrollTrigger?.kill();
            a.kill();
          });
          ghost?.scrollTrigger?.kill();
          ghost?.kill();
        };
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="details"
      ref={rootRef}
      className="grain relative isolate overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)] py-24 sm:py-32"
    >
      {/* ghost date */}
      <span
        ref={ghostRef}
        aria-hidden
        className="pointer-events-none absolute -right-[4vw] top-[18%] select-none font-display text-[clamp(14rem,34vw,30rem)] leading-none text-hollow opacity-[0.07]"
      >
        {EVENT.date.day}
      </span>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_50%_at_0%_100%,rgba(255,255,255,.06),transparent_70%)]"
      />

      <div className="relative w-full px-8 sm:px-14 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span data-text-reveal className="kicker kicker-lg text-acid">
            {t.details.section}
          </span>
        </div>

        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2
            data-text-reveal
            className="text-[clamp(2.1rem,8vw,6rem)] leading-[0.9] tracking-tight sm:text-[clamp(2.6rem,7vw,6rem)]"
          >
            {t.details.headingTop} {" "}
            <span className="inline text-metallic-sheen sm:block">{t.details.headingBottom}</span>
          </h2>
          <p data-text-reveal className="max-w-sm text-mist lg:pb-3">
            {t.details.note}
          </p>
        </div>

        {/* editorial rows */}
        <div className="mt-14 border-t border-white/12">
          {rows.map((row) => (
            <div
              key={row.label}
              data-detail-row
              className="flex flex-col gap-2 border-b border-white/12 py-7 will-change-transform sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
            >
              <span className="kicker shrink-0 text-mist sm:w-40">{row.label}</span>
              <span className="flex-1 font-display text-[clamp(1.4rem,6vw,4.2rem)] leading-[0.95] tracking-tight text-bone sm:text-[clamp(1.9rem,5vw,4.2rem)]">
                {row.value}
              </span>
              <span className="shrink-0 text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-acid/90 sm:max-w-[16rem] sm:text-right">
                {row.note}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Link href="/booking?qty=1" className="btn-acid px-7 py-4 text-[0.72rem]">
            <Ticket className="h-4 w-4" strokeWidth={2.5} />
            {t.details.cta}
          </Link>
          <span className="text-[0.64rem] uppercase tracking-[0.26em] text-mist">
            {t.event.presents(EVENT.organizer)}
          </span>
        </div>
      </div>
      {/* blend from lineup / into sponsors */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[#111113] to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[#1c1c1e]"
      />
    </section>
  );
}
