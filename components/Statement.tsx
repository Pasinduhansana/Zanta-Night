"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";

const LINES = [
  { text: "ONE NIGHT.", cls: "text-metallic-sheen" },
  { text: "EVERY SENSE.", cls: "text-hollow" },
  { text: "ALIVE.", cls: "text-acid" },
] as const;

/**
 * Section 3 — a minimal editorial statement. Giant type rises into frame
 * line by line while the crowd plate drifts behind it on a scrubbed parallax.
 */
export default function Statement() {
  const rootRef = useRef<HTMLElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const footRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // --------------------------------------------------- staged entrances
        if (headRef.current) {
          gsap.from(headRef.current.children, {
            y: 28,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: { trigger: headRef.current, start: "top 86%", once: true },
          });
        }

        gsap.from("[data-st-line]", {
          yPercent: 115,
          opacity: 0,
          filter: "blur(12px)",
          duration: 1.35,
          stagger: 0.16,
          ease: "power4.out",
          scrollTrigger: { trigger: "[data-st-lines]", start: "top 84%", once: true },
        });

        gsap.from("[data-st-foot]", {
          y: 34,
          opacity: 0,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: footRef.current, start: "top 90%", once: true },
        });

        // -------------------------------------------------- scrubbed parallax
        const par = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-st-parallax]").forEach((el, i) => {
          par.to(el, { yPercent: -6 - i * 4, ease: "none" }, 0);
        });

        return () => {
          par.scrollTrigger?.kill();
          par.kill();
        };
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Enter the night"
      className="grain relative isolate overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#070b0a_0%,#171c1a_52%,#070b0a_100%)] py-12 sm:py-12 lg:py-16"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#070b0a] via-[#070b0a]/70 to-transparent sm:h-40"
      />
      {/* header */}
      <div ref={headRef} data-statement-head className="relative w-full px-6 sm:px-14 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span className="kicker kicker-lg text-acid">01 — The night</span>
          <span className="kicker text-mist">Dec 25</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="chip chip-acid">Food · Colour · Sound</span>
          <span className="h-px w-16 bg-acid/50" />
          <span className="kicker text-mist">VIA Ground Thalgaswela</span>
        </div>
      </div>

      {/* statement */}
      <div data-st-lines className="relative mt-16 w-full px-6 sm:mt-24 sm:px-14 lg:px-20">
        {LINES.map((line, i) => (
          <div key={line.text} data-st-parallax className="will-change-transform">
            <div className="overflow-hidden pb-[0.08em]">
              <span
                data-st-line
                className={`block whitespace-nowrap font-display text-[clamp(1.9rem,8.5vw,10rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.035em] sm:text-[clamp(2.9rem,11vw,10rem)] ${line.cls}`}
              >
                {line.text}
              </span>
            </div>
            {i < LINES.length - 1 && <span aria-hidden className="sr-only"> — </span>}
          </div>
        ))}
      </div>

      {/* closing note */}
      <div
        ref={footRef}
        className="relative mt-16 flex w-full flex-col gap-8 border-t border-white/10 px-6 pt-8 sm:mt-24 sm:flex-row sm:items-end sm:justify-between sm:px-14 lg:px-20"
      >
        <p data-st-foot className="max-w-md text-sm leading-relaxed text-mist sm:text-base">
          Food, colour and sound collide under one sky. Come for the table, stay for the drop.
        </p>
        <div data-st-foot className="flex flex-wrap items-center gap-4">
          <span className="h-px w-12 bg-acid/70" />
          <span className="kicker text-bone">Zanta Night</span>
          <span className="kicker text-mist">{EVENT.time.label}</span>
        </div>
      </div>

      <p className="sr-only">Feel the energy. Lose yourself. The night is ours.</p>
    </section>
  );
}
