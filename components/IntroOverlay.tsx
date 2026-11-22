"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Full-screen cinematic intro — plays once per full page load (mounted in the
 * site layout, so client-side navigations never replay it).
 *
 * A pure-white ZANTA NIGHT title zooms toward the camera with growing
 * motion blur while white / silver / violet liquid splashes surge in from
 * both edges, carried by ethereal droplets, streaks and glowing motes drawn
 * on a single canvas. Everything dissolves together into the landing page.
 * Skipped entirely for reduced motion.
 */

type Kind = "droplet" | "streak" | "mote";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  max: number;
  size: number;
  rot: number;
  spin: number;
  kind: Kind;
  ci: number;
}

const COLORS: Array<[number, number, number]> = [
  [255, 255, 255],
  [255, 255, 255],
  [214, 224, 236],
  [214, 224, 236],
  [186, 170, 255],
];
const STREAK_COLORS: Array<[number, number, number]> = [
  [255, 255, 255],
  [214, 224, 236],
  [186, 170, 255],
];

function makeGlowSprite([r, g, b]: [number, number, number]): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, `rgba(${r},${g},${b},0.95)`);
  grd.addColorStop(0.25, `rgba(${r},${g},${b},0.5)`);
  grd.addColorStop(0.55, `rgba(${r},${g},${b},0.14)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function makeStreakSprite([r, g, b]: [number, number, number]): HTMLCanvasElement {
  const w = 128;
  const h = 12;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grd.addColorStop(0.4, `rgba(${r},${g},${b},0.75)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, w, h);
  // soften the strip's top/bottom edges
  ctx.globalCompositeOperation = "destination-in";
  const vg = ctx.createLinearGradient(0, 0, 0, h);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(0.5, "rgba(0,0,0,1)");
  vg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  return c;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** soft liquid masses — two groups, mirrored left / right */
const SPLASH_BLOBS = [
  { left: "6%", top: "10%", w: "58%", h: "44%", soft: true },
  { left: "26%", top: "38%", w: "64%", h: "50%", soft: true },
  { left: "-4%", top: "56%", w: "50%", h: "40%", soft: true },
  { left: "42%", top: "6%", w: "40%", h: "36%", soft: false },
  { left: "16%", top: "70%", w: "46%", h: "34%", soft: false },
];
const BLOB_BG =
  "radial-gradient(circle at 38% 32%, rgba(255,255,255,0.92), rgba(220,228,240,0.5) 40%, rgba(186,170,255,0.2) 68%, rgba(186,170,255,0) 78%)";
/** deterministic drift per blob index — transform-only, compositor friendly */
const BLOB_DRIFT = [
  { x: 16, y: -14, s: 1.08 },
  { x: -12, y: 12, s: 1.05 },
  { x: 20, y: 8, s: 1.1 },
  { x: -14, y: -10, s: 1.06 },
  { x: 10, y: 14, s: 1.09 },
];

export default function IntroOverlay() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const splashLeftRef = useRef<HTMLDivElement | null>(null);
  const splashRightRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const title = titleRef.current;
    const canvas = canvasRef.current;
    if (!root || !title || !canvas) return;

    const html = document.documentElement;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(root, { autoAlpha: 0 });
      return;
    }

    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    // ---------------------------------------------------------------- canvas
    const ctx = canvas.getContext("2d", { alpha: true });
    const mobile = window.innerWidth < 768;
    const maxParticles = mobile ? 130 : 260;
    const glowSprites = COLORS.map(makeGlowSprite);
    const streakSprites = STREAK_COLORS.map(makeStreakSprite);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.max(1, Math.round(vw * dpr));
      canvas.height = Math.max(1, Math.round(vh * dpr));
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);

    const particles: Particle[] = [];

    const spawnDroplet = () => {
      if (particles.length >= maxParticles) return;
      const side = Math.random() < 0.5 ? -1 : 1;
      particles.push({
        x: side < 0 ? rand(-24, vw * 0.07) : rand(vw * 0.93, vw + 24),
        y: vh * rand(0.3, 0.68),
        vx: -side * rand(90, 380),
        vy: rand(-150, 60),
        age: 0,
        max: rand(0.9, 1.7),
        size: rand(7, 30),
        rot: 0,
        spin: 0,
        kind: "droplet",
        ci: Math.floor(Math.random() * COLORS.length),
      });
    };

    const spawnStreak = () => {
      if (particles.length >= maxParticles) return;
      const side = Math.random() < 0.5 ? -1 : 1;
      const p: Particle = {
        x: side < 0 ? rand(-24, vw * 0.06) : rand(vw * 0.94, vw + 24),
        y: vh * rand(0.28, 0.7),
        vx: -side * rand(360, 720),
        vy: rand(-120, 60),
        age: 0,
        max: rand(0.45, 0.85),
        size: rand(70, 170),
        rot: 0,
        spin: rand(-0.3, 0.3),
        kind: "streak",
        ci: Math.floor(Math.random() * STREAK_COLORS.length),
      };
      p.rot = Math.atan2(p.vy, p.vx);
      particles.push(p);
    };

    const spawnMote = () => {
      if (particles.length >= maxParticles) return;
      particles.push({
        x: vw * rand(0.14, 0.86),
        y: vh * rand(0.55, 0.95),
        vx: rand(-24, 24),
        vy: rand(-72, -18),
        age: 0,
        max: rand(1.4, 2.4),
        size: rand(4, 11),
        rot: 0,
        spin: 0,
        kind: "mote",
        ci: Math.floor(Math.random() * COLORS.length),
      });
    };

    const acc = { droplet: 0, streak: 0, mote: 0 };
    let elapsed = 0;

    const tick = (_t: number, deltaMS: number) => {
      if (!ctx) return;
      const dt = Math.min(deltaMS / 1000, 0.05);
      elapsed += dt;
      const rateScale = mobile ? 0.55 : 1;

      // emission windows — burst with the splashes, taper before the reveal
      if (elapsed >= 0.3 && elapsed < 1.5) acc.droplet += dt * 95 * rateScale;
      else if (elapsed >= 1.5 && elapsed < 2.15) acc.droplet += dt * 18 * rateScale;
      if (elapsed >= 0.45 && elapsed < 1.6) acc.streak += dt * 7 * rateScale;
      if (elapsed >= 0.5 && elapsed < 2.3) acc.mote += dt * 14 * rateScale;

      while (acc.droplet >= 1) {
        spawnDroplet();
        acc.droplet -= 1;
      }
      while (acc.streak >= 1) {
        spawnStreak();
        acc.streak -= 1;
      }
      while (acc.mote >= 1) {
        spawnMote();
        acc.mote -= 1;
      }

      // integrate
      const drag = 1 - Math.min(dt, 0.05) * 1.5;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.max) {
          particles[i] = particles[particles.length - 1];
          particles.pop();
          continue;
        }
        if (p.kind === "droplet") p.vy += 55 * dt;
        if (p.kind === "mote") p.vy -= 6 * dt;
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
      }

      // draw
      ctx.clearRect(0, 0, vw, vh);
      if (particles.length > 0) {
        ctx.globalCompositeOperation = "lighter";
        for (const p of particles) {
          const t = p.age / p.max;
          const alpha =
            (t < 0.12 ? t / 0.12 : t > 0.55 ? (1 - t) / 0.45 : 1) *
            (p.kind === "mote" ? 0.5 : 0.78);
          if (alpha <= 0.01) continue;
          ctx.globalAlpha = alpha;
          if (p.kind === "streak") {
            const sprite = streakSprites[p.ci % streakSprites.length];
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.drawImage(sprite, -p.size / 2, -6, p.size, 12);
            ctx.restore();
          } else {
            const sprite = glowSprites[p.ci % glowSprites.length];
            ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          }
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }
    };
    gsap.ticker.add(tick);

    // -------------------------------------------------------------- timeline
    const ctxGsap = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = prevOverflow;
          setDone(true);
        },
      });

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

      // 2. liquid splashes surge in from both edges
      const splashIn = (
        el: HTMLDivElement | null,
        fromX: number,
        toX: number,
        rot: number,
        at: number,
      ) => {
        if (!el) return;
        tl.fromTo(
          el,
          { xPercent: fromX, scale: 0.35, rotate: rot * 2.4, opacity: 0 },
          {
            xPercent: toX,
            scale: 1,
            rotate: rot,
            opacity: 1,
            duration: 1.05,
            ease: "power2.out",
          },
          at,
        );
        // organic inner drift — transform only, 60fps safe
        const blobs = el.querySelectorAll<HTMLElement>("[data-blob]");
        blobs.forEach((blob, i) => {
          const d = BLOB_DRIFT[i % BLOB_DRIFT.length];
          tl.to(
            blob,
            {
              x: d.x,
              y: d.y,
              scale: d.s,
              duration: 1.0,
              ease: "sine.inOut",
              yoyo: true,
              repeat: 1,
            },
            0.55 + i * 0.08,
          );
        });
      };
      splashIn(splashLeftRef.current, -92, -12, -5, 0.35);
      splashIn(splashRightRef.current, 92, 12, 5, 0.45);

      // 3. cinematic zoom — smooth acceleration, motion blur grows with depth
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

      // 4. splashes flow past the title and dissolve into the black
      const splashOut = (
        el: HTMLDivElement | null,
        toX: number,
        at: number,
      ) => {
        if (!el) return;
        tl.to(
          el,
          {
            xPercent: toX,
            scale: 1.55,
            opacity: 0,
            duration: 1.15,
            ease: "power2.inOut",
          },
          at,
        );
      };
      splashOut(splashLeftRef.current, 8, 1.55);
      splashOut(splashRightRef.current, -8, 1.62);

      // 5. faint lens flash as the title passes through the camera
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

      // 6. the scene dissolves into the landing page
      tl.to(root, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 2.3);
    }, root);

    return () => {
      html.style.overflow = prevOverflow;
      window.removeEventListener("resize", fit);
      gsap.ticker.remove(tick);
      ctxGsap.revert();
    };
  }, []);

  if (done) return null;

  const blobs = (side: "left" | "right") =>
    SPLASH_BLOBS.map((b, i) => (
      <span
        key={`${side}-${i}`}
        data-blob
        className={`absolute will-change-transform ${b.soft ? "" : "blur-[7px] sm:blur-[9px]"}`}
        style={{
          left: b.left,
          top: b.top,
          width: b.w,
          height: b.h,
          borderRadius: "50%",
          background: BLOB_BG,
        }}
      />
    ));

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

      {/* liquid splash masses — left / right */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[58vw] max-w-[820px]">
        <div
          ref={splashLeftRef}
          className="absolute inset-0 opacity-0 will-change-transform"
        >
          {blobs("left")}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[58vw] max-w-[820px]">
        <div
          ref={splashRightRef}
          className="absolute inset-0 opacity-0 will-change-transform"
        >
          {blobs("right")}
        </div>
      </div>

      {/* particle layer — droplets, streaks, glowing motes */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* vignette — camera lens falloff */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,rgba(0,0,0,.78)_100%)]"
      />

      {/* the title — pure white */}
      <div
        ref={titleRef}
        className="relative select-none whitespace-nowrap text-center font-display text-[clamp(2.6rem,12vw,9rem)] leading-none tracking-[0.06em] text-white opacity-0 will-change-transform"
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
