"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { Ticket } from "lucide-react";
import Motes from "./Motes";

/**
 * Final section — After the Night.
 * The energy fades to black: a closing statement, socials and contact,
 * dissolving into the footer.
 */
export default function AfterNight() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const fadeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            end: "top 15%",
            scrub: 0.6,
          },
        });

        tl.fromTo(
          "[data-after-line]",
          { y: 70, opacity: 0, filter: "blur(8px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", stagger: 0.18, ease: "none" },
        ).fromTo(
          fadeRef.current,
          { opacity: 0 },
          { opacity: 1, ease: "none" },
          0.2,
        );

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="grain relative isolate flex min-h-[92svh] flex-col items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)] px-8 py-28 text-center sm:px-14"
    >
      {/* dying lights */}
      <div
        ref={fadeRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_115%,rgba(255,255,255,.07),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_30%_at_20%_0%,rgba(182,255,0,.08),transparent_70%)]" />
        <div className="fog fog-b left-[30%] top-[60%] h-[34vh] w-[46vw] bg-white/[0.06]" />
      </div>
      <Motes count={26} />

      <div className="relative z-10 flex flex-col items-center">
        <p className="kicker text-acid" data-after-line>
          After the night
        </p>

        <h2 className="mt-7 font-display text-[clamp(1.9rem,8.5vw,7rem)] leading-[0.9] tracking-tight sm:text-[clamp(2.6rem,8vw,7rem)]">
          <span data-after-line className="block text-metallic-sheen">
            THE NIGHT ENDS.
          </span>
          <span data-after-line className="block text-hollow">
            THE MEMORY DOESN&apos;T.
          </span>
        </h2>

        <p data-after-line className="mt-6 max-w-md text-mist">
          {t.footer.blurb(t.event.subtitle, t.event.dateShort, EVENT.time.label, EVENT.organizer)}
        </p>

        <div data-after-line className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/booking?qty=1"
            className="btn-acid w-[15rem] justify-center px-7 py-4 text-[0.72rem]"
          >
            <Ticket className="h-4 w-4" strokeWidth={2.5} />
            {t.hero.cta("")}
          </Link>
          <Link
            href="/login"
            className="btn-ghost w-[15rem] justify-center px-7 py-4 text-[0.72rem]"
          >
            {t.nav.myTickets}
          </Link>
        </div>

        {/* socials — rendered only when configured in event-config */}
        {EVENT.socials.length > 0 && (
          <div data-after-line className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {EVENT.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="chip transition-colors hover:border-acid hover:text-acid"
              >
                {s.label}
              </a>
            ))}
          </div>
        )}

        {/* contact — straight from the event config */}
        <div data-after-line className="mt-12 flex flex-col items-center gap-1.5">
          <span className="kicker text-mist/70">Contact</span>
          <p className="text-sm uppercase tracking-[0.22em] text-bone">{EVENT.organizer}</p>
          <p className="text-sm text-mist">
            {EVENT.venue.statusLabel} · {EVENT.time.label}
          </p>
        </div>
      </div>

      {/* fade into the footer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0a0a0b]"
      />
    </section>
  );
}
