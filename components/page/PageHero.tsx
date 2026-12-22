"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

import { isCovered, PAGE_REVEALED } from "@/components/motion/PageTransition";

// Opening block of a sub page. The title slides up once the page is uncovered.
export default function PageHero({ title, lead }: { title: string; lead: string }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const intro = gsap
          .timeline({ paused: isCovered(), defaults: { ease: "power3.out", duration: 0.8 } })
          .fromTo("[data-page-line]", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1 }, 0)
          .fromTo("[data-page-fade]", { y: 24, opacity: 0 }, { y: 0, opacity: 1 }, 0.15);
        const play = () => intro.play();
        window.addEventListener(PAGE_REVEALED, play);
        return () => window.removeEventListener(PAGE_REVEALED, play);
      },
      root,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      data-snap="top"
      className="flex min-h-[70svh] flex-col justify-end bg-[radial-gradient(ellipse_at_70%_35%,var(--color-plum),transparent_70%)] px-gutter pt-32 pb-16"
    >
      {/* The padding keeps descenders from being clipped */}
      <h1 className="max-w-[16ch] overflow-hidden pb-[0.15em] font-mono text-[calc(var(--text-title)*1.5)] leading-[1.15] font-extrabold tracking-tighter text-balance">
        <span data-page-line className="block">
          {title}
        </span>
      </h1>
      <p data-page-fade className="mt-8 max-w-[44ch] text-lead text-pretty">
        {lead}
      </p>
    </section>
  );
}
