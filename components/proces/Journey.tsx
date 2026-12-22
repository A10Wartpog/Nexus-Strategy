"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { NARROW, useNarrow } from "@/components/motion/media";
import { mountStage } from "@/components/three/stage";
import { procesPage as page } from "@/content/proces";

import { journeyScene } from "./scene";

gsap.registerPlugin(ScrollTrigger);

const HEADER = 64;
const FADE = 32; // least distance in px between a resting text and the start of its fade
// Where a step's text starts and finishes fading, as fractions of the glass height from its top
const FADE_FROM = 0.7;
const FADE_TO = 0.15;

// Upright phones and tablets: glass on top, text below. Matches the classes further down.
const STACKED = `${NARROW} and (orientation: portrait) and (prefers-reduced-motion: no-preference)`;

// The four steps scroll on the left while one glass object evolves on the right; on upright
// phones and tablets the object stays in the top half and the steps pass over it.
// Without motion or WebGL there is no scene, and the steps form a plain two-column list.
export default function Journey() {
  const steps = useRef<HTMLOListElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false);
  const narrow = useNarrow();

  useLayoutEffect(() => {
    const list = steps.current;
    const container = canvas.current;
    if (!list || !container) return;
    return mountStage(container, (stage) => journeyScene(stage, list), {
      onUnsupported: () => setFlat(true),
    });
  }, []);

  // Stacked, each step's text rises over the glass and fades out before it reaches the header
  useLayoutEffect(() => {
    const list = steps.current;
    const container = canvas.current;
    if (!list || !container || flat) return;
    const mm = gsap.matchMedia();

    mm.add(STACKED, () => {
      Array.from(list.children as HTMLCollectionOf<HTMLElement>).forEach((step) => {
        const block = step.firstElementChild as HTMLElement;
        // A tall text rests high up, so its fade has to start above that
        const from = () =>
          HEADER +
          Math.min(container.offsetHeight * FADE_FROM, block.offsetTop - step.offsetTop - FADE);
        gsap.to(step, {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: block,
            start: () => `top ${from()}px`,
            end: () => `top ${HEADER + container.offsetHeight * FADE_TO}px`,
            scrub: true,
          },
        });
      });
    });

    return () => mm.revert();
  }, [flat]);

  // The list layout is much shorter, so every trigger further down has to be measured again
  useEffect(() => {
    if (flat) ScrollTrigger.refresh();
  }, [flat]);

  return (
    <section
      className={
        flat
          ? ""
          : "grid grid-cols-[minmax(0,9fr)_minmax(0,11fr)] motion-reduce:block max-lg:portrait:grid-cols-1"
      }
    >
      <ol
        ref={steps}
        className={
          flat
            ? "grid grid-cols-2 gap-x-16 gap-y-24 px-gutter py-section max-lg:gap-x-8 max-md:grid-cols-1 max-md:gap-y-16"
            : "pl-gutter motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:gap-x-16 motion-reduce:gap-y-24 motion-reduce:py-section motion-reduce:pr-gutter max-lg:motion-reduce:gap-x-8 max-md:motion-reduce:grid-cols-1 max-md:motion-reduce:gap-y-16 max-lg:motion-safe:portrait:col-start-1 max-lg:motion-safe:portrait:row-start-1 max-lg:motion-safe:portrait:pr-gutter max-lg:motion-safe:portrait:relative max-lg:motion-safe:portrait:z-10"
        }
      >
        {page.steps.map((step, i) => (
          <li
            key={step.name}
            className={
              flat
                ? ""
                : "flex h-[calc(100svh-4rem)] items-center motion-reduce:h-auto max-lg:motion-safe:portrait:items-end max-lg:motion-safe:portrait:pb-[4svh]"
            }
          >
            {/* No wheel snapping on narrow screens: it would centre the text under the glass */}
            <div data-snap={narrow ? undefined : true} data-page-reveal>
              <span className="font-mono text-title leading-none font-extrabold text-accent">
                {i + 1}
              </span>
              <h2 className="mt-8 max-md:mt-4 font-mono text-title leading-[1.05] font-bold tracking-tighter text-balance">
                {step.name}
              </h2>
              <p className="mt-8 max-md:mt-4 max-w-[34ch] text-lead text-pretty text-mute">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {!flat && (
        <div
          aria-hidden="true"
          className="motion-reduce:hidden max-lg:portrait:pointer-events-none max-lg:portrait:col-start-1 max-lg:portrait:row-start-1"
        >
          {/* The blend sits on the sticky box, so the canvas black drops out against the page */}
          <div
            ref={canvas}
            className="pointer-events-none sticky top-16 h-[calc(100svh-4rem)] mix-blend-screen max-lg:portrait:h-[calc(50svh-2rem)]"
          />
        </div>
      )}
    </section>
  );
}
