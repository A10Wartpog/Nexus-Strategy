"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Wraps a sub page and fades up its [data-page-reveal] elements. Scoped to this page,
// because visited pages stay in the document while hidden.
export default function PageReveals({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = Array.from(root.current?.querySelectorAll("[data-page-reveal]") ?? []);
      ScrollTrigger.batch(targets, {
        start: "top 85%",
        once: true,
        onEnter: (items) =>
          gsap.fromTo(
            items,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.1 },
          ),
      });
    });

    return () => mm.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
