"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import HoliPowder from "@/components/three/holi-powder/HoliPowder";

/**
 * Full-screen cinematic intro — plays once per full page load (mounted in the
 * site layout, so client-side navigations never replay it).
 *
 * A pure-white ZANTA NIGHT title zooms toward the camera with growing motion
 * blur while a GPU-simulated 3D Holi powder storm bursts from both edges.
 * Everything dissolves together into the landing page. Skipped for reduced motion.
 */

export default function IntroOverlay() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const powderClock = useRef(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const title = titleRef.current;
    if (!root || !title) return;

    const html = document.documentElement;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(root, { autoAlpha: 0 });
      return;
    }

    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    // the powder renderer reads the timeline clock — a single source of truth
    let timeline: gsap.core.Timeline | null = null;
    const drivePowder = () => {
      if (timeline) powderClock.current = timeline.time();
    };
    gsap.ticker.add(drivePowder);

    // -------------------------------------------------------------- timeline
    const ctxGsap = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = prevOverflow;
          setDone(true);
        },
      });
      timeline = tl;

      // 1. title resolves out of the black — pure white, focus pulls in
      tl.fromTo(
        title,
        { scale: 0.86, opacity: 0, filter: "blur(12px)", letterSpacing: "0.32em" },
        {
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          letterSpacing: "0.06em",
          duration: 0.6,
          ease: "power2.out",
        },
        0,
      );
      // soft white / violet lens glow (kept intentionally subtle)
      tl.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.75 },
        { opacity: 1, scale: 1, duration: 0.85, ease: "power2.out" },
        0,
      );

      // 2. cinematic zoom — smooth acceleration, motion blur grows with depth
      tl.to(
        title,
        {
          scale: 8.5,
          filter: "blur(30px)",
          opacity: 0,
          duration: 1.35,
          ease: "power3.in",
        },
        0.95,
      );
      tl.to(
        glowRef.current,
        { scale: 3.2, opacity: 0, duration: 1.15, ease: "power2.in" },
        1.05,
      );

      // 3. faint lens flash as the title passes through the camera
      tl.fromTo(
        flashRef.current,
        { opacity: 0 },
        { opacity: 0.3, duration: 0.14, ease: "power1.in" },
        1.9,
      );
      tl.to(
        flashRef.current,
        { opacity: 0, duration: 0.45, ease: "power2.out" },
        2.04,
      );

      // 4. the scene dissolves into the landing page
      tl.to(root, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 2.3);
    }, root);

    return () => {
      html.style.overflow = prevOverflow;
      gsap.ticker.remove(drivePowder);
      ctxGsap.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-lenis-prevent
      aria-hidden
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black"
    >
      {/* subtle white / violet lens glow */}
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute h-[62vmin] w-[62vmin] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.1),rgba(186,170,255,.07)_46%,transparent_70%)] opacity-0"
      />

      {/* 3D Holi powder storm — GPU simulated, synced to this timeline */}
      <HoliPowder clock={powderClock} />

      {/* vignette — camera lens falloff */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(0,0,0,.55)_100%)]"
      />

      {/* the title — landing "Night" marker style */}
      <div
        ref={titleRef}
        className="relative select-none whitespace-nowrap text-center font-marker text-[clamp(3rem,14vw,10rem)] leading-none tracking-[0.06em] text-white opacity-0 will-change-transform"
      >
        ZANTA NIGHT
      </div>

      {/* faint flash layer */}
      <div
        ref={flashRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-white opacity-0"
      />

      {/* film grain */}
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />
    </div>
  );
}
