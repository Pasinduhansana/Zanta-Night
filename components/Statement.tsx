"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";

const LINES = [
  { text: "FEEL THE ENERGY", cls: "text-hollow" },
  { text: "LOSE YOURSELF", cls: "text-metallic-sheen" },
  { text: "THE NIGHT IS OURS", cls: "text-acid" },
] as const;

/**
 * Section 2 — Enter the Night.
 * Pinned full-screen scene: giant lines drift across the frame in opposite
 * directions while the crowd plate slowly settles behind them.
 */
export default function Statement() {
  const rootRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const [l1, l2, l3] = lineRefs.current;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=170%",
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          bgRef.current,
          { scale: 1.28, yPercent: -5 },
          { scale: 1.02, yPercent: 5, ease: "none" },
          0,
        )
          .fromTo(
            l1,
            { xPercent: 42, clipPath: "inset(0 0 100% 0)" },
            { xPercent: -30, clipPath: "inset(0 0 0% 0)", ease: "none" },
            0,
          )
          .fromTo(
            l2,
            { xPercent: -48, opacity: 0.15 },
            { xPercent: 34, opacity: 1, ease: "none" },
            0.05,
          )
          .fromTo(
            l3,
            { scale: 0.72, opacity: 0, filter: "blur(10px)" },
            { scale: 1.06, opacity: 1, filter: "blur(0px)", ease: "none" },
            0.2,
          )
          .to(stageRef.current, { opacity: 0.25, ease: "none" }, 0.82);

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
      aria-label="Enter the night"
      className="grain relative isolate h-[100svh] overflow-hidden bg-abyss"
    >
      {/* crowd plate */}
      <div ref={bgRef} className="absolute inset-0 -z-10 origin-center will-change-transform">
        <Image
          src={EVENT.images.introCrowd}
          alt=""
          fill
          priority={false}
          sizes="100vw"
          className="object-cover opacity-40 mix-blend-luminosity"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,26,20,.92),rgba(0,16,12,.55)_45%,rgba(0,26,20,.96))]" />
        <div className="absolute inset-0 bg-[radial-gradient(75%_55%_at_50%_110%,rgba(0,143,85,.4),transparent_70%)]" />
        <div className="fog fog-a left-[-10%] top-[55%] h-[42vh] w-[60vw] bg-jade/25" />
        <div className="fog fog-b right-[-12%] top-[8%] h-[36vh] w-[50vw] bg-[radial-gradient(circle,rgba(182,255,0,.18),transparent_70%)]" />
        <span
          aria-hidden
          className="beam"
          style={
            {
              "--x": "22%",
              "--r1": "-18deg",
              "--r2": "-4deg",
              "--dur": "12s",
              "--delay": "0.5s",
              "--peak": "0.4",
              "--w": "2px",
            } as React.CSSProperties
          }
        />
        <span
          aria-hidden
          className="beam"
          style={
            {
              "--x": "78%",
              "--r1": "14deg",
              "--r2": "28deg",
              "--dur": "14s",
              "--delay": "2.2s",
              "--peak": "0.36",
              "--w": "3px",
            } as React.CSSProperties
          }
        />
        <div className="vignette absolute inset-0" />
      </div>

      {/* stage */}
      <div
        ref={stageRef}
        className="relative flex h-full flex-col items-center justify-center gap-[3vh] px-6 will-change-transform"
      >
        <p className="kicker text-acid">Enter the night</p>

        {LINES.map((line, i) => (
          <span
            key={line.text}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            aria-hidden
            className={`block w-full whitespace-nowrap text-center font-display text-[clamp(2.6rem,9.5vw,9rem)] leading-[0.95] tracking-tight ${line.cls}`}
          >
            {line.text}
          </span>
        ))}

        <p className="sr-only">
          Feel the energy. Lose yourself. The night is ours.
        </p>

        <div className="mt-[3vh] flex items-center gap-4">
          <span className="h-px w-16 bg-acid/60" />
          <span className="kicker text-mist">{EVENT.date.shortLabel}</span>
          <span className="h-px w-16 bg-acid/60" />
        </div>
      </div>
    </section>
  );
}
