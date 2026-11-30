"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = ".rv";

/**
 * Rise-in motion for content rows: each `.rv` element fades up once when it enters the viewport,
 * staggered within its group. Display text marked `.reveal` gets its line-by-line reveal.
 * Re-runs on every navigation; does nothing when the user prefers reduced motion.
 */
export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("revealed"));
      return;
    }
    root.classList.add("js-motion");
    const items = [...document.querySelectorAll<HTMLElement>(SELECTOR)];
    items.forEach((el) => {
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches(SELECTOR)) : [el];
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 60}ms`;
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => io.observe(el));
    // Display text reveals once fonts are ready, so lines never jump.
    document.fonts.ready.then(() => requestAnimationFrame(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("revealed"))));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
