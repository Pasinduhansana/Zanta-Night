"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Ticket } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

const DjConsole3D = dynamic(() => import("@/components/three/DjConsole3D"), { ssr: false });

/** Hero entrance waits for the first intro overlay; later visits play instantly. */
let introPlayed = false;

export default function Hero() {
  const t = useT();
  const rootRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const scriptRef = useRef<HTMLDivElement | null>(null);
  const artistRef = useRef<HTMLDivElement | null>(null);
  const sideRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const consoleRevealRef = useRef<HTMLDivElement | null>(null);
  const quoteRef = useRef<HTMLDivElement | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLSpanElement | null>(null);
  const ticketRef = useRef<HTMLAnchorElement | null>(null);
  const ctaRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const enterAt = introPlayed ? 0 : 2.45;
    introPlayed = true;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ---------------------------------------------- entrance (first paint)
        const inTweens: Array<[HTMLElement | null, gsap.TweenVars]> = [
          [watermarkRef.current, { opacity: 0, scale: 0.96, y: 44, duration: 1.5, delay: enterAt }],
          [scriptRef.current, { opacity: 0, scale: 0.86, duration: 1.35, delay: enterAt + 0.18 }],
          [artistRef.current, { opacity: 0, y: 70, duration: 1.4, delay: enterAt + 0.1 }],
        ];
        inTweens.forEach(([el, vars]) => {
          if (el) gsap.from(el, { ease: "power3.out", ...vars });
        });
        gsap.utils.toArray<HTMLElement>("[data-hero-in]").forEach((el) => {
          const at = Number(el.dataset.at || 0);
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 1.1,
            delay: enterAt + at,
            ease: "power3.out",
          });
        });

        // --------------------------- console reveal — pins the page, no fade
        let reveal: gsap.core.Tween | null = null;
        if (consoleRevealRef.current) {
          reveal = gsap.fromTo(
            consoleRevealRef.current,
            { yPercent: 120 },
            {
              yPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "+=100%",
                scrub: 0.8,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                refreshPriority: 1,
              },
            },
          );
        }

        // ----------- parallax starts only after the console has settled
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top+=100% top",
            end: "bottom top",
            scrub: 0.7,
          },
        });
        const par = (el: HTMLElement | null, vars: gsap.TweenVars) => {
          if (el) tl.to(el, { ease: "none", ...vars }, 0);
        };
        par(bgRef.current, { yPercent: 10 });
        par(watermarkRef.current, { yPercent: -26 });
        par(scriptRef.current, { yPercent: -40 });
        par(artistRef.current, { yPercent: -14, scale: 1.05 });
        par(sideRef.current, { yPercent: -60 });
        par(quoteRef.current, { yPercent: -70 });
        par(frontRef.current, { yPercent: -35 });

        return () => {
          reveal?.scrollTrigger?.kill();
          reveal?.kill();
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      // ------------------------------------------------------- hover interactions
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
        const binds: Array<[HTMLElement, gsap.TweenVars, gsap.TweenVars]> = [];

        if (nameRef.current) {
          binds.push([
            nameRef.current,
            { y: -5, scale: 1.015, duration: 0.8 },
            { y: 0, scale: 1, duration: 0.7 },
          ]);
        }
        if (ticketRef.current) {
          binds.push([
            ticketRef.current,
            {
              y: -7,
              scale: 1.03,
              borderColor: "rgba(182,255,0,0.45)",
              boxShadow: "0 18px 44px -18px rgba(182,255,0,0.35)",
              duration: 0.45,
            },
            {
              y: 0,
              scale: 1,
              borderColor: "rgba(247,248,242,0.15)",
              boxShadow: "0 0px 0px 0px rgba(182,255,0,0)",
              duration: 0.5,
            },
          ]);
        }
        if (ctaRef.current) {
          binds.push([
            ctaRef.current,
            { y: -3, scale: 1.03, duration: 0.4 },
            { y: 0, scale: 1, duration: 0.45 },
          ]);
        }

        const cleanups = binds.map(([el, enter, rest]) => {
          const on = () =>
            gsap.to(el, { ...enter, ease: "power3.out", overwrite: "auto" });
          const off = () =>
            gsap.to(el, { ...rest, ease: "power2.out", overwrite: "auto" });
          el.addEventListener("mouseenter", on);
          el.addEventListener("mouseleave", off);
          return () => {
            el.removeEventListener("mouseenter", on);
            el.removeEventListener("mouseleave", off);
          };
        });

        return () => cleanups.forEach((fn) => fn());
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (consoleRevealRef.current) gsap.set(consoleRevealRef.current, { yPercent: 0 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const scriptWord = EVENT.wordmark[1].charAt(0) + EVENT.wordmark[1].slice(1).toLowerCase();

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative isolate min-h-[100svh] overflow-hidden bg-abyss"
    >
      <h1 className="sr-only">
        {EVENT.name} — {t.event.subtitle}
      </h1>

      {/* ------------------------------------------------ image 2 — background */}
      <div
        ref={bgRef}
        aria-hidden
        className="pointer-events-none absolute -top-[16%] -bottom-[4%] inset-x-0 -z-10 will-change-transform"
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_30%,#2a302e_0%,#171c1a_52%,#070b0a_100%)]" />
        <Image
          src={EVENT.images.heroBackground}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      {/* ------------------------------------------------------- watermark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[26%] z-0 flex justify-center px-4 sm:top-[15%]"
      >
        <div
          ref={watermarkRef}
          className="select-none font-display text-[clamp(7rem,30vw,26rem)] font-black uppercase leading-none tracking-[-0.04em] text-white/[0.055] will-change-transform"
        >
          {EVENT.wordmark[0]}
        </div>
      </div>

      {/* ------------------------------------------- green script — "Night" */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[33%] z-[1] flex justify-center sm:top-[17%]"
      >
        <div
          ref={scriptRef}
          className="font-marker -rotate-3 text-[clamp(4rem,16vw,14rem)] leading-none text-acid [text-shadow:0_0_36px_rgba(182,255,0,.35),0_0_90px_rgba(182,255,0,.18)] will-change-transform"
        >
          {scriptWord}
        </div>
      </div>

      {/* -------------------------------------------------- image 1 — artist */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center"
      >
        <div
          ref={artistRef}
          className="relative h-[clamp(340px,70vh,840px)] w-[min(94vw,700px)] will-change-transform"
        >
          <Image
            src={EVENT.images.heroArtist}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 94vw, 700px"
            className="object-contain object-bottom"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      </div>

      {/* ----------------------------------------------- image 3 — side card */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[4%] top-[34%] z-20 hidden lg:block"
      >
        <div ref={sideRef} className="will-change-transform">
          <div className="relative aspect-[5/7] w-[clamp(150px,16vw,240px)] rotate-[4deg]">
            <Image
              src={EVENT.images.heroSideCard}
              alt=""
              fill
              sizes="240px"
              className="object-cover drop-shadow-[0_28px_60px_rgba(0,0,0,.55)]"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------ image 4 — dj console */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[6%] z-20 flex justify-center px-4"
      >
        <div
          ref={consoleRevealRef}
          data-dj-console-reveal
          className="will-change-transform"
          style={{ transform: "translateY(120%)" }}
        >
          <div ref={consoleRef} className="will-change-transform">
            <DjConsole3D className="aspect-[14/5] w-[min(92vw,980px)]" />
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- top quote */}
      <div
        ref={quoteRef}
        className="absolute inset-x-0 top-24 z-30 flex justify-center px-6 will-change-transform sm:top-28"
      >
        <p
          data-hero-in
          data-at="0.5"
          className="max-w-2xl text-balance text-center text-[0.6rem] font-medium uppercase leading-relaxed tracking-[0.2em] text-mist/90 sm:text-[0.66rem]"
        >
          {t.hero.poster.quote}
        </p>
      </div>

      {/* ------------------------------------------------------- front block */}
      <div
        ref={frontRef}
        className="absolute inset-x-0 bottom-0 z-30 will-change-transform"
      >
        <div className="px-6 pb-10 sm:px-10 lg:px-16 lg:pb-14">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            {/* headline */}
            <div className="min-w-0">
              <p
                data-hero-in
                data-at="0.45"
                className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 font-medium uppercase tracking-[0.04em] text-bone"
              >
                <span className="text-[clamp(0.95rem,2.4vw,1rem)]">{t.hero.poster.lead}</span>
                <span className="bg-acid px-2 py-[3px] text-[clamp(0.95rem,2.4vw,1rem)] text-abyss">
                  {t.hero.poster.highlight}
                </span>
                <span className="text-[clamp(0.95rem,2.4vw,1rem)]">{t.hero.poster.tail}</span>
              </p>

              <span data-hero-in data-at="0.55" className="mt-2 block">
                <span className="sr-only">{EVENT.name}</span>
                <span
                  ref={nameRef}
                  aria-hidden
                  className="block whitespace-nowrap font-display text-[clamp(2.6rem,9vw,4rem)] font-extrabold leading-[0.92] tracking-[-0.03em] text-white will-change-transform"
                >
                  {EVENT.name}
                </span>
              </span>

              <p
                data-hero-in
                data-at="0.68"
                className="mt-4 text-[0.62rem] font-medium uppercase tracking-[0.3em] text-mist sm:text-[0.85rem]"
              >
                {EVENT.venue.statusLabel}
              </p>
            </div>

            {/* ticket + cta */}
            <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
              <div data-hero-in data-at="0.62">
                <Link
                  ref={ticketRef}
                  href="/booking?qty=1"
                  aria-label={t.nav.getTicketsFrom(EVENT.ticket.priceLabel)}
                  className="relative inline-flex items-center gap-4 rounded-[8px] border border-white/15 bg-white/[0.045] py-4 pl-5 pr-5 will-change-transform sm:gap-5 sm:pl-7 sm:pr-7"
                >
                  <span className="block text-left">
                    <span className="block text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-mist">
                      {t.hero.from}
                    </span>
                    <span className="mt-1.5 block font-display text-[clamp(1.6rem,4vw,2.3rem)] font-semibold leading-none text-bone">
                      {EVENT.ticket.priceLabel}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="hidden h-11 border-l border-dashed border-white/25 sm:block"
                  />
                  <span className="hidden text-left text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-acid sm:block">
                    {t.event.category}
                  </span>
                  {/* ticket cutouts */}
                  <span
                    aria-hidden
                    className="absolute -left-[9px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-abyss"
                  />
                  <span
                    aria-hidden
                    className="absolute -right-[9px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-abyss"
                  />
                </Link>
              </div>

              <div data-hero-in data-at="0.75">
                <span ref={ctaRef} className="inline-flex will-change-transform">
                  <Link href="/booking?qty=1" className="btn-acid px-8 py-4 text-[0.72rem]">
                    <Ticket className="h-4 w-4" strokeWidth={2.5} />
                    {t.hero.cta(EVENT.ticket.priceLabel)}
                  </Link>
                </span>
              </div>
            </div>
          </div>

          {/* poster micro-strip */}
          <div
            data-hero-in
            data-at="0.85"
            className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-[0.85rem] font-medium uppercase tracking-[0.25em] text-mist/70"
          >
            <span className="truncate">
              {EVENT.date.shortLabel} · {EVENT.time.label}
            </span>
            <span
              aria-hidden
              className="hidden h-3.5 w-24 shrink-0 bg-[repeating-linear-gradient(90deg,currentColor_0_1.5px,transparent_1.5px_5px)] sm:block"
            />
            <span className="shrink-0">{t.hero.poster.handle}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
