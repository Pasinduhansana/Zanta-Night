"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { ArrowUpRight } from "lucide-react";

const HORIZONTAL_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const subscribeHorizontal = (onChange: () => void) => {
  const mq = window.matchMedia(HORIZONTAL_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getHorizontal = () => window.matchMedia(HORIZONTAL_QUERY).matches;

/**
 * Section 4 — the lineup as a pinned horizontal sequence of full-screen
 * artist scenes (vertical stack on small screens / reduced motion).
 */
export default function Lineup() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const horizontal = useSyncExternalStore(subscribeHorizontal, getHorizontal, () => false);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!root || !pin || !track) return;

    const ctx = gsap.context(() => {
      if (headRef.current) {
        gsap.from(headRef.current.children, {
          y: 46,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: headRef.current, start: "top 84%" },
        });
      }

      const panels = gsap.utils.toArray<HTMLElement>("[data-artist]");

      if (horizontal) {
        // pinned horizontal journey with per-panel reveals
        const distance = () => Math.max(1, track.scrollWidth - window.innerWidth);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        panels.forEach((panel) => {
          const img = panel.querySelector("[data-artist-img]");
          const name = panel.querySelector("[data-artist-name]");
          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.25 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: tween,
                  start: "left right",
                  end: "center center",
                  scrub: true,
                },
              },
            );
          }
          if (name) {
            gsap.fromTo(
              name,
              { yPercent: 45, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: tween,
                  start: "left 80%",
                  end: "left 40%",
                  scrub: true,
                },
              },
            );
          }
        });
      } else {
        // vertical stack — entrances only
        panels.forEach((panel) => {
          gsap.from(panel, {
            y: 70,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: panel, start: "top 82%" },
          });
        });
      }
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [horizontal]);

  const marqueeItems = [
    ...EVENT.performers.map((p) => p.name),
    `${EVENT.date.shortLabel}`,
    EVENT.subtitle.toUpperCase(),
    `${EVENT.ticket.priceLabel} ENTRY`,
  ];

  return (
    <section id="lineup" ref={rootRef} className="grain relative overflow-hidden py-24 sm:py-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_10%_20%,rgba(0,143,85,.18),transparent_70%)]"
      />

      <div className="relative w-full px-8 sm:px-14 lg:px-20">
        <div ref={headRef}>
          <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
            <span className="kicker text-acid">{t.lineup.section}</span>
            <span className="kicker text-mist">{t.lineup.count}</span>
          </div>

          <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-[clamp(2.6rem,7.5vw,6.5rem)] leading-[0.9] tracking-tight">
              {t.lineup.headingTop}
              <span className="block text-metallic-sheen">{t.lineup.headingBottom}</span>
            </h2>
            <p className="max-w-sm text-mist lg:pb-3">
              {t.lineup.intro(EVENT.performers.map((p) => p.name).join(", "))}
            </p>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------- horizontal stage */}
      <div ref={pinRef} className="relative mt-12 sm:mt-16">
        <div
          ref={trackRef}
          className={`flex flex-col ${horizontal ? "will-change-transform lg:h-[86vh] lg:w-max lg:flex-row" : ""}`}
        >
          {EVENT.performers.map((artist) => (
            <article
              key={artist.slug}
              data-artist
              className={`relative h-[74vh] min-h-[480px] w-full shrink-0 overflow-hidden border-b border-white/10 ${
                horizontal ? "lg:h-full lg:w-[86vw] lg:border-b-0 lg:border-r lg:border-white/10 xl:w-[78vw]" : ""
              }`}
            >
              {/* plate */}
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={artist.backgroundImage}
                  alt=""
                  fill
                  aria-hidden
                  data-artist-img
                  sizes="(max-width: 1024px) 100vw, 86vw"
                  className="object-cover opacity-55 will-change-transform"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,26,20,.94),rgba(0,26,20,.35)_55%,rgba(0,16,12,.7))]" />
                <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_80%_90%,rgba(0,143,85,.35),transparent_65%)]" />
              </div>

              {/* artist cut-out */}
              <div className="pointer-events-none absolute bottom-0 right-0 h-[68%] w-[74%] sm:w-[58%] lg:h-[84%] lg:w-[42%]">
                <Image
                  src={artist.image}
                  alt={`${artist.name} — festival performer`}
                  fill
                  sizes="(max-width: 1024px) 74vw, 42vw"
                  className="object-contain object-bottom drop-shadow-[0_24px_60px_rgba(0,0,0,.55)]"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              {/* content */}
              <div className="relative flex h-full flex-col justify-between p-7 sm:p-10 lg:p-14">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-display text-[clamp(3rem,7vw,6.5rem)] leading-none text-hollow-acid">
                    {artist.index}
                  </span>
                  <span className="chip chip-acid">{t.event.dec25Short}</span>
                </div>

                <div data-artist-name className="max-w-[62%] will-change-transform">
                  <p className="kicker text-acid">{t.lineup.performer}</p>
                  <h3 className="mt-3 text-[clamp(2.6rem,7.5vw,7rem)] leading-[0.85] tracking-tight">
                    {artist.name}
                  </h3>
                  <div className="mt-4 flex items-center gap-4">
                    <span className="h-px w-12 bg-acid/70" />
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-mist sm:text-sm">
                      {t.lineup.lines[artist.slug]}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.26em] text-bone/80">
                    {EVENT.name}
                    <ArrowUpRight className="h-3.5 w-3.5 text-acid" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------- marquee */}
      <div className="relative mt-16 overflow-hidden border-y border-white/10 bg-forest/40 py-4">
        <div className="marquee-track gap-8">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {marqueeItems.map((item, i) => (
                <span key={`${dup}-${i}`} className="flex items-center gap-8">
                  <span className="font-display text-2xl tracking-wide text-bone sm:text-3xl">
                    {item}
                  </span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-acid" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-12 w-full px-8 text-center sm:px-14 lg:px-20">
        <Link href="/booking?qty=1" className="btn-acid px-7 py-4 text-[0.72rem]">
          {t.lineup.beThere(EVENT.ticket.priceLabel)}
        </Link>
      </div>
    </section>
  );
}
