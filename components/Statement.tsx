"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { useTextReveal } from "@/components/cinematic/usePageCinematics";
import { EVENT } from "@/lib/event-config";

const LINES = [
  { text: "ONE NIGHT.", cls: "text-metallic-sheen" },
  { text: "EVERY SENSE.", cls: "text-hollow" },
  { text: "ALIVE.", cls: "text-acid" },
] as const;

const TAPE = [
  "ZANTA NIGHT",
  "DEC 25",
  "VIA GROUND THALGASWELA",
  "FOOD · COLOUR · SOUND",
  "ONE NIGHT ONLY",
] as const;

/** One repeatable group of the acid tape ticker (duplicated for a seamless loop). */
function TapeGroup({ id }: { id: string }) {
  return (
    <div aria-hidden className="flex shrink-0 items-center">
      {[...Array(5)].flatMap(() => TAPE).map((item, i) => (
        <span key={`${id}-${i}`} className="flex items-center">
          <span className="whitespace-nowrap px-5 text-[0.68rem] font-extrabold uppercase tracking-[0.32em] text-black">
            {item}
          </span>
          <span className="text-[0.55rem] text-black/50">✦</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Section 3 — a minimal editorial statement. Giant type rises into frame
 * line by line while the crowd plate drifts behind it on a scrubbed parallax.
 */
export default function Statement() {
  const rootRef = useRef<HTMLElement | null>(null);
  useTextReveal(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-st-line]", {
          yPercent: 115,
          opacity: 0,
          filter: "blur(12px)",
          duration: 1.35,
          stagger: 0.16,
          ease: "power4.out",
          scrollTrigger: { trigger: "[data-st-lines]", start: "top 84%", once: true },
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
      className="grain relative isolate overflow-hidden bg-[radial-gradient(120%_90%_at_50%_100%,#0a0a0b_0%,#19191b_52%,#0a0a0b_100%)] py-12 sm:py-12 lg:py-16"
    >
      {/* background image — extends below the section so the parallax lift never opens a gap */}
      <div
        data-st-parallax
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 bottom-[-10%] -z-10 will-change-transform"
      >
        <Image
          src={EVENT.images.heroBackground}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-60"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 " />
      </div>

      {/* header */}
      <div data-statement-head className="relative w-full px-6 sm:px-14 lg:px-20">
        <div
          data-text-reveal
          className="flex items-center justify-between gap-6 border-b border-white/10 pb-5"
        >
          <span className="kicker kicker-lg text-acid">01 — The night</span>
          <span className="kicker text-mist">Dec 25</span>
        </div>
        <div data-text-reveal className="mt-6 flex flex-wrap items-center gap-4">
          <span className="chip chip-acid">Food · Colour · Sound</span>
          <span className="h-px w-16 bg-acid/50" />
          <span className="kicker text-mist">VIA Ground Thalgaswela</span>
        </div>
      </div>

      {/* statement */}
      <div
        data-st-lines
        data-statement-lines
        className="relative mt-16 w-full px-6 sm:mt-24 sm:px-14 lg:px-20"
      >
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
      <div className="relative mt-16 flex w-full flex-col gap-8 border-t border-white/10 px-6 pt-8 sm:mt-24 sm:flex-row sm:items-end sm:justify-between sm:px-14 lg:px-20">
        <p data-text-reveal className="max-w-md text-sm leading-relaxed text-mist sm:text-base">
          Food, colour and sound collide under one sky. Come for the table, stay for the drop.
        </p>
        <div data-text-reveal className="flex flex-wrap items-center gap-4">
          <span className="h-px w-12 bg-acid/70" />
          <span className="kicker text-bone">Zanta Night</span>
          <span className="kicker text-mist">{EVENT.time.label}</span>
        </div>
      </div>

      <p className="sr-only">Feel the energy. Lose yourself. The night is ours.</p>

      {/* blend into lineup */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-full bg-gradient-to-b from-transparent to-[#1c1c1e]"
      />

      {/* acid tape — seals the section against the Lineup deck below */}
      <div
        aria-hidden
        className="relative -mb-12 mt-12 flex h-10 items-center overflow-hidden bg-acid sm:-mb-12 lg:-mb-16"
      >
        <div className="marquee-track">
          <TapeGroup id="tape-a" />
          <TapeGroup id="tape-b" />
        </div>
      </div>
    </section>
  );
}
