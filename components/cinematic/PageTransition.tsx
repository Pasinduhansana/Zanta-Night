"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

/** Route-level entrance used by the App Router templates. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      el,
      { autoAlpha: 0, y: 16, filter: "blur(6px)" },
      {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.7,
        ease: "power3.out",
        onComplete: () => gsap.set(el, { clearProps: "all" }),
      },
    );
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: "all" });
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
