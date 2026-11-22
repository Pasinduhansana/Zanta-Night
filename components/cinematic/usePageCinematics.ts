"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { gsap } from "@/lib/gsap";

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

      root.querySelectorAll<HTMLElement>("[data-page-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 46,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [ref]);
}
