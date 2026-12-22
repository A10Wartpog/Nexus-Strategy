"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

import { isCovered, PAGE_REVEALED } from "@/components/motion/PageTransition";
import type { Theme } from "@/components/page/CtaWaves";
import HeroLines from "@/components/page/HeroLines";

// How long each line takes and how far apart they start, in seconds. The braid and the
// tangle are slower and more staggered, so the eye can follow the lines being drawn.
const DRAW: Record<Theme, { duration: number; stagger: number }> = {
  services: { duration: 2, stagger: 0.09 },
  projects: { duration: 1.6, stagger: 0.04 },
  steps: { duration: 2.1, stagger: 0.16 },
};
const WIPE = 0.35; // the drawing waits while the transition panel lifts
const MAX_STEP = 34; // ms of drawing per frame at most

// Opening block of a sub page. The title slides up once the page is uncovered.
type Props = { title: string; lead: string; theme: Theme };

export default function PageHero({ title, lead, theme }: Props) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const covered = isCovered();
        const intro = gsap
          .timeline({ paused: covered, defaults: { ease: "power3.out", duration: 0.8 } })
          .fromTo("[data-page-line]", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1 }, 0)
          .fromTo("[data-page-fade]", { y: 24, opacity: 0 }, { y: 0, opacity: 1 }, 0.15);

        const draw = gsap.fromTo(
          "[data-hero-draw]",
          { strokeDashoffset: 1 },
          // autoRound off: GSAP rounds px values, and this one only runs from 1 to 0
          { strokeDashoffset: 0, autoRound: false, ease: "power1.inOut", paused: true, ...DRAW[theme] },
        );
        // Advanced frame by frame: while the 3D scene is being built the page freezes, and a
        // tween on the clock would skip ahead and show the lines already finished
        let time = covered ? -WIPE : 0;
        const step = (_time: number, deltaTime: number) => {
          time += Math.min(deltaTime, MAX_STEP) / 1000;
          draw.time(Math.max(time, 0));
          if (time >= draw.duration()) gsap.ticker.remove(step);
        };
        if (!covered) gsap.ticker.add(step);

        const play = () => {
          intro.play();
          gsap.ticker.add(step);
        };
        window.addEventListener(PAGE_REVEALED, play);
        return () => {
          window.removeEventListener(PAGE_REVEALED, play);
          gsap.ticker.remove(step);
        };
      },
      root,
    );

    return () => mm.revert();
  }, [theme]);

  return (
    <section
      ref={root}
      data-snap="top"
      className="relative isolate flex min-h-[70svh] overflow-hidden flex-col justify-end bg-[radial-gradient(ellipse_at_70%_35%,var(--color-plum),transparent_70%)] px-gutter pt-32 pb-16 max-lg:min-h-0 max-lg:pt-28"
    >
      <HeroLines theme={theme} />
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
