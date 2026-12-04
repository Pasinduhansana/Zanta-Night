"use client";

import { useRef } from "react";
import { Camera, Flame, Car, Star } from "lucide-react";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";
import { useTextReveal } from "@/components/cinematic/usePageCinematics";

const ICONS = [Camera, Flame, Car];

export default function Sponsors() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  useTextReveal(rootRef);
  return (
    <section
      id="sponsors"
      ref={rootRef}
      className="relative isolate border-y border-white/10 bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)] py-12 sm:py-16 h-screen"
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

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {EVENT.sponsors.map((sponsor, i) => {
            const Icon = ICONS[i] ?? Star;
            return (
              <div
                key={sponsor.name}
                className="group flex flex-col justify-between gap-8 border border-white/10 bg-forest/40 p-6 transition-all duration-500 hover:border-acid/50 hover:bg-forest/70"
              >
                <div className="flex items-start justify-between">
                  <Icon
                    className="h-6 w-6 text-mist transition-colors duration-500 group-hover:text-acid"
                    strokeWidth={1.5}
                  />
                  <span className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-mist/70">
                    0{i + 1}
                  </span>
                </div>
                <div>
                  <p className="font-display text-[1.55rem] leading-[1.05] uppercase text-bone sm:text-[1.7rem]">
                    {sponsor.name}
                  </p>
                  <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3">
                    <span className="h-1 w-1 rotate-45 bg-acid" />
                    <span className="text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-mist">
                      {t.sponsors.roles[sponsor.role] ?? sponsor.role}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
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
