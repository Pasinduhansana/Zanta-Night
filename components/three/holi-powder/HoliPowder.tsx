"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { HoliPowderScene } from "./HoliPowderScene";

type HoliPowderProps = {
  clock: RefObject<number>;
  className?: string;
};

export default function HoliPowder({ clock, className = "" }: HoliPowderProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const showFallback = () => fallbackRef.current?.style.setProperty("display", "block");
    let scene: HoliPowderScene | null = null;
    try {
      scene = new HoliPowderScene(host, {
        count: window.innerWidth < 768 ? 2800 : 7200,
        reducedMotion: false,
        getTime: () => clock.current,
        onError: showFallback,
      });
    } catch {
      showFallback();
    }

    return () => scene?.dispose();
  }, [clock]);

  return (
    <div ref={hostRef} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <div
        ref={fallbackRef}
        aria-hidden
        className="absolute inset-0 opacity-50"
        style={{
          display: "none",
          background: [
            "radial-gradient(38% 46% at 6% 58%, rgba(255,47,126,.55), transparent 72%)",
            "radial-gradient(38% 44% at 94% 44%, rgba(47,125,255,.5), transparent 72%)",
            "radial-gradient(34% 38% at 24% 24%, rgba(255,207,58,.4), transparent 72%)",
            "radial-gradient(34% 40% at 78% 76%, rgba(139,70,245,.42), transparent 72%)",
            "radial-gradient(30% 38% at 2% 82%, rgba(255,122,26,.4), transparent 72%)",
            "radial-gradient(30% 38% at 98% 18%, rgba(255,207,58,.36), transparent 72%)",
          ].join(","),
        }}
      />
    </div>
  );
}
