"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Shared GSAP entrances + scroll reveals for the inner pages. */
export function usePageCinematics(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const head = root.querySelectorAll("[data-page-head] > *");
      if (head.length) {
        gsap.from(head, {
          y: 38,
          opacity: 0,
          filter: "blur(6px)",
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          delay: 0.1,
        });
      }

      const reveals = Array.from(root.querySelectorAll<HTMLElement>("[data-page-reveal]"));
      if (!reveals.length) return;

      gsap.set(reveals, { y: 46, opacity: 0, filter: "blur(8px)" });
      ScrollTrigger.batch(reveals, {
        start: "top 90%",
        once: true,
        interval: 0.12,
        batchMax: 4,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.95,
            stagger: 0.1,
            ease: "power3.out",
            overwrite: "auto",
          }),
      });
    }, root);

    return () => ctx.revert();
  }, [ref]);
}
