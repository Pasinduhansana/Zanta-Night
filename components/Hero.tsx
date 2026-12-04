"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight, Ticket } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { EVENT } from "@/lib/event-config";
import { useT } from "@/components/providers/LanguageProvider";

const DjConsole3D = dynamic(() => import("@/components/three/DjConsole3D"), { ssr: false });

const SIDE_CART_ARTISTS = EVENT.performers.map((performer, index) => ({
  name: performer.name,
  description: performer.line,
  designation: index === 0 ? "Main Artist" : "Supporting Artist",
  image: performer.image,
}));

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
  const consoleStageRef = useRef<HTMLDivElement | null>(null);
  const consoleMotionRef = useRef({ x: 0.16, y: 0 });
  const quoteRef = useRef<HTMLDivElement | null>(null);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLSpanElement | null>(null);
  const ticketRef = useRef<HTMLAnchorElement | null>(null);
  const ctaRef = useRef<HTMLSpanElement | null>(null);
  const [activeArtist, setActiveArtist] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setActiveArtist((i) => (i + 1) % SIDE_CART_ARTISTS.length),
      5600,
    );
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const enterAt = 0;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ---------------------------------------------- entrance (first paint)
        const inTweens: Array<[HTMLElement | null, gsap.TweenVars]> = [
          [watermarkRef.current, { opacity: 0, scale: 0.96, y: 44, duration: 1.5, delay: enterAt }],
          [scriptRef.current, { opacity: 0, scale: 0.86, duration: 1.35, delay: enterAt + 0.18 }],
          [artistRef.current, { opacity: 0, y: 70, duration: 1.4, delay: enterAt + 0.1 }],
          [
            consoleRevealRef.current,
            {
              opacity: 0,
              y: () => window.innerHeight,
              duration: 1.6,
              delay: enterAt + 0.25,
            },
          ],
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

        // ------------------------------------------- scroll parallax (scrubbed)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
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
        par(sideRef.current, { yPercent: -60 });
        par(quoteRef.current, { yPercent: -70 });
        if (window.innerWidth >= 640) par(frontRef.current, { yPercent: -35 });

        const morphEndViewport = 0.45;
        if (consoleRef.current) {
          const next = root.nextElementSibling;
          const head =
            next?.querySelector<HTMLElement>("[data-statement-lines]") ??
            next?.querySelector<HTMLElement>("[data-statement-head]");
          const targetX = () => {
            if (!head) return window.innerWidth * 0.28;
            const rect = head.getBoundingClientRect();
            return rect.left + rect.width * 0.82 - window.innerWidth / 2;
          };
          const targetY = () => {
            const vh = window.innerHeight;
            if (!head || !consoleRef.current) return -vh * 0.78;
            const sectionTop = root.getBoundingClientRect().bottom + window.scrollY;
            const headRect = head.getBoundingClientRect();
            const headCenterDoc = headRect.top + window.scrollY + headRect.height / 2;
            const endScroll = sectionTop - vh * morphEndViewport;
            const targetCenter = headCenterDoc - endScroll;
            const consoleHeight = consoleRef.current.offsetHeight;
            const baseCenter = vh + 125 - consoleHeight / 2;
            return targetCenter - baseCenter;
          };

          const morphSpan = (vh: number) => vh * (1 - morphEndViewport);
          const morphStartPos = () => {
            const vh = window.innerHeight;
            const consoleH = (Math.min(window.innerWidth * 0.86, 880) * 5) / 14;
            const delta = vh / 2 + 125 - consoleH / 2;
            return `bottom ${morphEndViewport * 100 - (delta / vh) * 100}%`;
          };
          const morphEndPos = () => {
            const vh = window.innerHeight;
            const consoleH = (Math.min(window.innerWidth * 0.86, 880) * 5) / 14;
            const delta = vh / 2 + 125 - consoleH / 2 + morphSpan(vh);
            return `bottom ${morphEndViewport * 100 - (delta / vh) * 100}%`;
          };
          const morph = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: morphStartPos,
              end: morphEndPos,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          morph
            .to(consoleMotionRef.current, { x: Math.PI / 2, y: 1.6, ease: "none" }, 0)
            .fromTo(
              consoleRef.current,
              { x: 0, y: 0, scale: 1 },
              { x: targetX, y: targetY, scale: 0.72, ease: "none" },
               0,
             );
         }

         const nextSection = root.nextElementSibling as HTMLElement | null;
         if (nextSection && consoleStageRef.current) {
           gsap.fromTo(
             consoleStageRef.current,
             { y: 0 },
             {
                y: () => -(nextSection.offsetHeight + window.innerHeight * morphEndViewport),
                ease: "none",
                scrollTrigger: {
                  trigger: nextSection,
                  start: `top ${morphEndViewport * 100}%`,
                  end: "bottom top",
                  scrub: 0.6,
                 invalidateOnRefresh: true,
               },
             },
           );
         }

         return () => {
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
    }, root);
    return () => ctx.revert();
  }, []);

  const scriptWord = EVENT.wordmark[1].charAt(0) + EVENT.wordmark[1].slice(1).toLowerCase();

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative isolate z-40 min-h-[100svh] overflow-hidden "
    >
      <h1 className="sr-only">
        {EVENT.name} — {t.event.subtitle}
      </h1>

      {/* ------------------------------------------------ image 4 — dj console */}
      <div
        ref={consoleStageRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 -bottom-[125px] z-40 flex justify-center px-4 [perspective:1200px]"
      >
        <div
          ref={consoleRevealRef}
          data-dj-console-reveal
          className="will-change-transform"
        >
          <div ref={consoleRef} className="will-change-transform">
            <DjConsole3D
              className="aspect-[14/5] w-[min(86vw,880px)]"
              motionRef={consoleMotionRef}
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------ image 2 — background */}
      <div
        ref={bgRef}
        aria-hidden
        className="pointer-events-none absolute -top-[16%] bottom-0 inset-x-0 -z-10 will-change-transform"
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_30%,#2b2b2d_0%,#19191b_52%,#0a0a0b_100%)]" />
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
        className="pointer-events-none absolute inset-x-0 bottom-[44%] z-0 flex justify-center px-4 sm:top-[15%]"
      >
        <div
          ref={watermarkRef}
          className="select-none font-display text-[clamp(4rem,32vw,26rem)] font-black uppercase leading-none tracking-[-0.04em] text-white/[0.055] will-change-transform sm:text-[clamp(7rem,30vw,26rem)]"
        >
          {EVENT.wordmark[0]}
        </div>
      </div>

      {/* ------------------------------------------- green script — "Night" */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[42%] top-auto z-[1] flex justify-center sm:bottom-auto sm:top-[17%]"
      >
        <div
          ref={scriptRef}
          className="font-marker -rotate-3 text-[clamp(3rem,18vw,14rem)] leading-none text-acid [text-shadow:0_0_36px_rgba(182,255,0,.35),0_0_90px_rgba(182,255,0,.18)] will-change-transform sm:text-[clamp(4rem,16vw,14rem)]"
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
          className="relative h-[clamp(240px,46svh,500px)] w-[min(90vw,700px)] will-change-transform sm:h-[clamp(340px,70vh,840px)] sm:w-[min(94vw,700px)]"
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

      {/* --------------------------------------------- artist — side card */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[4%] top-[34%] z-20 hidden lg:block"
      >
        <div ref={sideRef} className="will-change-transform">
          <div className="relative aspect-[5/7] w-[clamp(150px,16vw,240px)] rotate-[4deg]">
            <div className="absolute inset-0 overflow-hidden rounded-[14px] border border-white/15 bg-[#151517] shadow-[0_28px_60px_rgba(0,0,0,.55)]">
              <div className="absolute inset-x-[6%] top-[4.5%] h-[43%] overflow-hidden rounded-[8px] bg-[radial-gradient(120%_100%_at_50%_10%,#2b2b2d,#151517)]">
                {SIDE_CART_ARTISTS.map((artist, i) => (
                  <Image
                    key={artist.name}
                    src={artist.image}
                    alt=""
                    fill
                    priority={i === 0}
                    sizes="240px"
                    className={`object-cover object-top transition-opacity duration-700 ease-out ${
                      i === activeArtist ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#151517] to-transparent" />
              </div>

              <div className="absolute left-[6%] right-[6%] top-[51%] border-t border-dashed border-acid/45" />

              {SIDE_CART_ARTISTS.map((artist, i) => (
                <div
                  key={artist.name}
                  className={`absolute inset-x-[6%] top-[55.5%] transition-opacity duration-700 ease-out ${
                    i === activeArtist ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <p className="truncate font-display text-[0.72rem] font-semibold leading-tight tracking-[0.04em] text-bone">
                    {artist.name}
                  </p>
                  <p className="mt-[5px] truncate text-[0.52rem] leading-tight text-mist/75">
                    {artist.description}
                  </p>
                  <p
                    className={`mt-[9px] truncate text-[0.5rem] font-semibold uppercase leading-tight tracking-[0.2em] ${
                      i === 0 ? "text-acid" : "text-mist/60"
                    }`}
                  >
                    {artist.designation}
                  </p>
                </div>
              ))}

              <div className="absolute bottom-[9%] right-[7%] flex h-[13%] w-[19%] items-center justify-center rounded-full border border-acid/60">
                <ArrowUpRight className="h-3 w-3 text-acid" strokeWidth={2.2} />
              </div>
              <span className="absolute bottom-[6%] left-[6%] text-[0.42rem] font-semibold uppercase tracking-[0.3em] text-mist/50">
                Zanta Night
              </span>
            </div>
          </div>
        </div>
      </div>



      {/* -------------------------------------------------------- top quote */}
      <div
        ref={quoteRef}
        className="absolute inset-x-0 top-[5.25rem] z-30 flex justify-center px-6 will-change-transform sm:top-28"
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
        className="absolute inset-x-0 top-[8.5rem] z-30 will-change-transform sm:top-auto sm:bottom-0"
      >
        <div className="px-6 sm:px-10 sm:pb-10 lg:px-16 lg:pb-14">
          <div className="flex flex-col gap-4 sm:gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            {/* headline */}
            <div className="min-w-0">
              <p
                data-hero-in
                data-at="0.45"
                className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 font-medium uppercase tracking-[0.04em] text-bone max-sm:justify-center max-sm:text-center"
              >
                <span className="text-[clamp(0.95rem,2.4vw,1rem)]">{t.hero.poster.lead}</span>
                <span className="bg-acid px-2 py-[3px] text-[clamp(0.95rem,2.4vw,1rem)] text-abyss">
                  {t.hero.poster.highlight}
                </span>
                <span className="text-[clamp(0.95rem,2.4vw,1rem)]">{t.hero.poster.tail}</span>
              </p>

              <span data-hero-in data-at="0.55" className="mt-2 block">
                <span className="sr-only">{EVENT.name}</span>
              </span>

              <p
                data-hero-in
                data-at="0.68"
                className="mt-3 text-[0.62rem] font-medium uppercase tracking-[0.3em] text-mist max-sm:text-center sm:mt-4 sm:text-[0.85rem]"
              >
                {EVENT.venue.statusLabel}
              </p>
            </div>

            {/* ticket + cta */}
            <div className="flex shrink-0 flex-col items-start gap-4 max-sm:items-center lg:items-end">
              <div data-hero-in data-at="0.75">
                <span ref={ctaRef} className="inline-flex will-change-transform">
                  <Link
                    href="/booking?qty=1"
                    className="btn-acid px-6 py-3.5 text-[0.68rem] sm:px-8 sm:py-4 sm:text-[0.72rem]"
                  >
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
            className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-mist/70 max-sm:absolute max-sm:inset-x-0 max-sm:top-[calc(100svh-12.5rem)] max-sm:mt-0 max-sm:flex-col max-sm:items-center max-sm:justify-center max-sm:gap-1 max-sm:px-6 max-sm:text-center sm:mt-8 sm:text-[0.85rem] sm:tracking-[0.25em]"
          >
            <span className="truncate max-sm:whitespace-normal">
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
      {/* blend into the statement */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-[#111413]"
      />
    </section>
  );
}
