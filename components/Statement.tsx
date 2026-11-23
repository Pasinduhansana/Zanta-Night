"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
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
  const bgRef = useRef<HTMLDivElement | null>(null);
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
        par.fromTo(
          bgRef.current,
          { yPercent: -8, scale: 1.16 },
          { yPercent: 8, scale: 1.04, ease: "none" },
          0,
        );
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
      className="grain relative isolate overflow-hidden bg-abyss py-28 sm:py-36 lg:py-44"
    >
      {/* atmospheric plate */}
      <div ref={bgRef} className="absolute inset-0 -z-10 origin-center will-change-transform">
        <Image
          src={EVENT.images.introCrowd}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-35 mix-blend-luminosity"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,26,20,.94),rgba(0,16,12,.45)_48%,rgba(0,26,20,.97))]" />
        <div className="absolute inset-0 bg-[radial-gradient(75%_60%_at_78%_100%,rgba(0,143,85,.38),transparent_72%)]" />
        <div className="fog fog-b right-[-14%] top-[6%] h-[38vh] w-[52vw] bg-[radial-gradient(circle,rgba(182,255,0,.14),transparent_70%)]" />
        <span
          aria-hidden
          className="beam"
          style={
            {
              "--x": "76%",
              "--r1": "14deg",
              "--r2": "28deg",
              "--dur": "14s",
              "--delay": "2.2s",
              "--peak": "0.34",
              "--w": "3px",
            } as React.CSSProperties
          }
        />
        <div className="vignette absolute inset-0" />
      </div>

      {/* header */}
      <div ref={headRef} className="relative w-full px-6 sm:px-14 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span className="kicker text-acid">01 — The night</span>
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
                className={`block whitespace-nowrap font-display text-[clamp(2.9rem,11vw,10rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.035em] ${line.cls}`}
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
