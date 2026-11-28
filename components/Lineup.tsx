"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MoveDown } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useT } from "@/components/providers/LanguageProvider";
import { EVENT } from "@/lib/event-config";
import holyimg from "@/public/holy.png"
import djnight from "@/public/djnight.png"
import foodfestival from "@/public/foodfestival.png"

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getReduce = () => window.matchMedia(REDUCE_QUERY).matches;

/**
 * Section 2 — three cinematic chapters revealed sequentially by scroll:
 * Food Festival → Holi Festival → DJ Night.
 */
export default function Lineup() {
  const t = useT();
  const reduced = useSyncExternalStore(subscribeReduce, getReduce, () => false);
  const rootRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const timeline = t.lineup.timeline;
  const stages = [
    {
      image: foodfestival,
      accent: "rgba(255,170,50,.28)",
      ...timeline.food,
    },
    {
      image: holyimg,
      accent: "rgba(255,60,150,.3)",
      ...timeline.holi,
    },
    {
      image: djnight,
      accent: "rgba(0,143,85,.32)",
      ...timeline.dj,
    },
  ];

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin || reduced) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-stage]");
      const dots = gsap.utils.toArray<HTMLElement>("[data-stage-dot]");

      gsap.set(panels[0], { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(panels.slice(1), {
        autoAlpha: 0,
        clipPath: "inset(100% 0% 0% 0%)",
      });
      panels.forEach((panel, i) => {
        const img = panel.querySelector("[data-stage-img]");
        if (img) gsap.set(img, { scale: i === 0 ? 1.08 : 1.32 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: `+=${panels.length * 110}%`,
          scrub: 0.85,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
        },
      });

      for (let i = 1; i < panels.length; i++) {
        const at = i - 1;
        const outgoing = panels[i - 1];
        const incoming = panels[i];

        tl.to(
          outgoing,
          {
            autoAlpha: 0,
            scale: 0.96,
            filter: "blur(8px)",
            duration: 0.85,
            ease: "power2.inOut",
          },
          at,
        )
          .to(
            outgoing.querySelector("[data-stage-img]"),
            { scale: 1.18, duration: 1, ease: "none" },
            at,
          )
          .fromTo(
            incoming,
            { autoAlpha: 0, clipPath: "inset(100% 0% 0% 0%)" },
            {
              autoAlpha: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.85,
              ease: "power2.inOut",
            },
            at + 0.12,
          )
          .fromTo(
            incoming.querySelector("[data-stage-img]"),
            { scale: 1.32 },
            { scale: 1.04, duration: 1.2, ease: "none" },
            at + 0.12,
          )
          .fromTo(
            incoming.querySelectorAll("[data-stage-copy] > *"),
            { y: 54, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, ease: "power3.out" },
            at + 0.35,
          )
          .to(dots[i - 1], { backgroundColor: "rgba(200,210,206,.35)", scale: 1, duration: 0.4 }, at + 0.3)
          .to(dots[i], { backgroundColor: "#b6ff00", scale: 1.5, duration: 0.4 }, at + 0.3);
      }

      if (progressRef.current) {
        tl.fromTo(progressRef.current, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 2 }, 0);
      }
      tl.to({}, { duration: 0.4 });

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section id="lineup" ref={rootRef} className="grain relative bg-abyss">
      {/* ------------------------------------------------------------- intro */}
      <div className="relative w-full px-6 pt-24 sm:px-14 sm:pt-32 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span className="kicker text-acid">{t.lineup.section}</span>
          <span className="kicker text-mist">{t.lineup.count}</span>
        </div>
        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="text-[clamp(2.6rem,7.5vw,6.5rem)] leading-[0.9] tracking-tight">
            {timeline.headingTop}
            <span className="block text-metallic-sheen">{timeline.headingBottom}</span>
          </h2>
          <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-mist lg:pb-3">
            <MoveDown className="h-4 w-4 text-acid" />
            {timeline.hint}
          </p>
        </div>
      </div>

      {/* ------------------------------------------------- pinned stage deck */}
      <div
        ref={pinRef}
        className={`relative mt-10 overflow-hidden ${reduced ? "" : "h-svh min-h-[620px]"}`}
      >
        {stages.map((stage, i) => (
          <article
            key={stage.title}
            data-stage
            style={{ opacity: i === 0 ? 1 : 0 }}
            className={`${
              reduced ? "relative min-h-[78svh] border-b border-white/10" : "absolute inset-0"
            } will-change-transform`}
          >
            {/* atmospheric image plate */}
            <div className="absolute inset-0 overflow-hidden">
              <Image
                src={stage.image}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                data-stage-img
                className="object-cover will-change-transform"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,26,20,.97),rgba(0,26,20,.38)_58%,rgba(0,26,20,.72))]" />
              <div
                className="absolute inset-0"
                style={{ background: `radial-gradient(72% 58% at 82% 84%, ${stage.accent}, transparent 68%)` }}
              />
            </div>

            {/* chapter content */}
            <div className="relative z-10 flex h-full flex-col justify-between px-6 pb-10 pt-8 sm:px-14 sm:pb-14 sm:pt-12 lg:px-20">
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-[clamp(7rem,20vw,19rem)] leading-none text-hollow opacity-40">
                  0{i + 1}
                </span>
                <div className="shrink-0 text-right">
                  <p className="kicker text-acid">{t.countdown.date}</p>
                  <p className="mt-2 font-display text-[clamp(0.9rem,2vw,1.5rem)] font-semibold tracking-wide text-bone">
                    {stage.time}
                  </p>
                </div>
              </div>

              <div data-stage-copy className="max-w-3xl pr-8 sm:pr-14">
                <div className="flex items-center gap-4">
                  <span className="h-px w-12 bg-acid/70" />
                  <span className="kicker text-acid">Chapter 0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-[clamp(2.8rem,9vw,8rem)] font-extrabold uppercase leading-[0.86] tracking-tight">
                  {stage.title}
                </h3>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-mist sm:text-base">
                  {stage.description}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <span className="chip chip-acid">{stage.time}</span>
                  {i === stages.length - 1 && (
                    <Link href="/booking?qty=1" className="btn-acid px-6 py-3.5 text-[0.7rem]">
                      {t.lineup.beThere(EVENT.ticket.priceLabel)}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}

        {/* progress rail */}
        {!reduced && (
          <div className="pointer-events-none absolute right-5 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-4 sm:right-9">
            <div className="relative h-24 w-px bg-white/15 sm:h-32">
              <div ref={progressRef} className="absolute inset-x-0 top-0 h-full origin-top bg-acid" />
            </div>
            {stages.map((stage, i) => (
              <span
                key={stage.title}
                data-stage-dot
                className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-acid" : "bg-mist/35"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
