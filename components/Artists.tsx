"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { useTextReveal } from "@/components/cinematic/usePageCinematics";

/**
 * Section 4 — The Artists.
 * The four performers morph into place as 3D cards (GSAP scrub + CSS perspective),
 * rising from an angled, blurred stack while the ghost wordmark drifts behind.
 */
export default function Artists() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const ghostRef = useRef<HTMLSpanElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  useTextReveal(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-artist-card]");

        const morph = gsap.fromTo(
          cards,
          {
            y: 180,
            rotateY: (i) => (i % 2 === 0 ? -44 : 44),
            rotateX: 14,
            scale: 0.8,
            opacity: 0,
            filter: "blur(12px)",
          },
          {
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            ease: "none",
            stagger: 0.14,
            scrollTrigger: {
              trigger: stageRef.current ?? root,
              start: "top 88%",
              end: "top 32%",
              scrub: 0.7,
            },
          },
        );

        const ghost = ghostRef.current
          ? gsap.to(ghostRef.current, {
              yPercent: -30,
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
          morph.scrollTrigger?.kill();
          morph.kill();
          ghost?.scrollTrigger?.kill();
          ghost?.kill();
        };
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="artists"
      ref={rootRef}
      className="grain relative isolate overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)] py-24 sm:py-32"
    >
      {/* ghost wordmark drifting behind the cards */}
      <span
        ref={ghostRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[28%] select-none text-center font-display text-[clamp(5rem,24vw,20rem)] font-black uppercase leading-none tracking-[-0.04em] text-white/[0.05] will-change-transform"
      >
        Artists
      </span>

      <div className="relative z-10 w-full px-8 sm:px-14 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span data-text-reveal className="kicker kicker-lg text-acid">
            {t.artists.section}
          </span>
          <span data-text-reveal className="kicker text-mist max-sm:hidden">
            {EVENT.performers.length} performers
          </span>
        </div>

        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2
            data-text-reveal
            className="text-[clamp(2.1rem,8vw,6rem)] leading-[0.9] tracking-tight sm:text-[clamp(2.6rem,7vw,6rem)]"
          >
            {t.artists.headingTop}{" "}
            <span className="inline text-metallic-sheen sm:block">
              {t.artists.headingBottom}
            </span>
          </h2>
          <p data-text-reveal className="max-w-sm text-mist lg:pb-3">
            {t.artists.blurb}
          </p>
        </div>
      </div>

      {/* 3D stage — cards morph from an angled stack into place on scroll */}
      <div
        ref={stageRef}
        className="relative z-10 mt-14 w-full px-8 [perspective:1400px] sm:mt-20 sm:px-14 lg:px-20"
      >
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {EVENT.performers.map((artist) => (
            <article
              key={artist.slug}
              data-artist-card
              className="group relative will-change-transform [transform-style:preserve-3d]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] border border-white/15 bg-[#151517] shadow-[0_28px_60px_rgba(0,0,0,.55)] transition-all duration-500 group-hover:-translate-y-2 group-hover:border-acid/45">
                <Image
                  src={artist.backgroundImage}
                  alt=""
                  fill
                  sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 24vw"
                  className="object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <Image
                  src={artist.image}
                  alt={artist.name}
                  fill
                  sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 24vw"
                  className="object-contain object-bottom transition-transform duration-700 group-hover:scale-[1.04]"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,10,11,0.94)_0%,rgba(10,10,11,0.35)_42%,transparent_68%)]" />
                <span className="text-hollow pointer-events-none absolute left-4 top-3 font-display text-[clamp(2.2rem,5vw,3.2rem)] font-extrabold leading-none tracking-[-0.03em] opacity-70">
                  {artist.index}
                </span>
                <div className="absolute inset-x-4 bottom-4">
                  <p className="font-display text-[1.05rem] font-extrabold uppercase leading-tight tracking-tight text-bone sm:text-[1.2rem]">
                    {artist.name}
                  </p>
                  <p className="mt-1.5 text-[0.58rem] uppercase tracking-[0.26em] text-mist/80">
                    {artist.line}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* seam blend into the Sponsors section below */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[#1c1c1e]"
      />
    </section>
  );
}
