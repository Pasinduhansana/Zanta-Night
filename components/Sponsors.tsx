"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { useTextReveal } from "@/components/cinematic/usePageCinematics";

const HIDDEN = ["opacity-0", "translate-y-14", "scale-[0.96]"];

export default function Sponsors() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  useTextReveal(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-sponsor-card]"));
    if (!cards.length) return;

    const reveal = (el: HTMLElement) => {
      el.classList.remove(...HIDDEN);
      el.style.transitionDelay = "";
      el.style.transitionDuration = "";
      el.style.transitionTimingFunction = "";
      el.style.transitionProperty = "";
    };

    cards.forEach((card, i) => {
      card.classList.add(...HIDDEN);
      card.style.transitionProperty = "opacity, transform, border-color, background-color";
      card.style.transitionDuration = "0.9s";
      card.style.transitionTimingFunction = "cubic-bezier(0.16, 1, 0.3, 1)";
      card.style.transitionDelay = `${i * 0.14}s`;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    cards.forEach((card) => io.observe(card));

    const safety = window.setTimeout(() => cards.forEach(reveal), 3000);

    return () => {
      window.clearTimeout(safety);
      io.disconnect();
      cards.forEach(reveal);
    };
  }, []);

  return (
    <section
      id="sponsors"
      ref={rootRef}
      className="relative isolate min-h-screen border-y border-white/10 bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)] py-12 sm:py-16"
    >
      <div className="w-full px-8 sm:px-14 lg:px-20">
        <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-5">
          <span data-text-reveal className="kicker kicker-lg text-acid max-sm:whitespace-nowrap">
            {t.sponsors.section}
          </span>
          <span className="kicker text-mist max-sm:hidden">{t.sponsors.sub}</span>
        </div>

        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="kicker text-mist max-sm:hidden">{t.sponsors.organizedBy}</span>
            <p
              data-text-reveal
              className="mt-3 flex items-center gap-4 whitespace-nowrap text-[clamp(1.9rem,8vw,5.4rem)] leading-[0.9] font-display tracking-tight text-metallic sm:text-[clamp(2.4rem,7vw,5.4rem)]"
            >
              {EVENT.organizer}
            </p>
          </div>
          <p data-text-reveal className="max-w-xs text-sm leading-relaxed text-mist lg:pb-4">
            {t.sponsors.blurb}
          </p>
        </div>

        <div data-sponsor-grid className="mt-12 grid gap-4 sm:grid-cols-3">
          {EVENT.sponsors.map((sponsor, i) => (
            <div
              key={sponsor.name}
              data-sponsor-card
              className="group relative flex min-h-[16rem] flex-col items-center justify-between gap-8 border border-white/10 bg-forest/40 p-6 text-center transition-all duration-500 hover:border-acid/50 hover:bg-forest/70 sm:min-h-[21rem]"
            >
              <span className="absolute right-5 top-5 text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-mist/70">
                0{i + 1}
              </span>

              <div className="flex h-24 w-full items-center justify-center sm:h-28">
                <Image
                  src={`/sponsers/${sponsor.name}.png`}
                  alt={`${sponsor.name} logo`}
                  width={336}
                  height={112}
                  className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  style={{ width: "auto", height: "auto" }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              <div className="w-full">
                <p className="font-display text-[1.55rem] leading-[1.05] uppercase text-bone sm:text-[1.7rem]">
                  {sponsor.name}
                </p>
                <div className="mt-3 flex w-full items-center justify-center gap-3 border-t border-white/10 pt-3">
                  <span className="h-1 w-1 rotate-45 bg-acid" />
                  <span className="text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-mist">
                    {t.sponsors.roles[sponsor.role] ?? sponsor.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* blend into tickets */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[#1c1c1e]"
      />
    </section>
  );
}
