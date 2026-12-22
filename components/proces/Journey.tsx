"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { mountStage } from "@/components/three/stage";
import { procesPage as page } from "@/content/proces";

import { journeyScene } from "./scene";

// The four steps scroll on the left while one glass object evolves on the right.
// Without motion or WebGL there is no scene, and the steps form a plain two-column list.
export default function Journey() {
  const steps = useRef<HTMLOListElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false);

  useLayoutEffect(() => {
    const list = steps.current;
    const container = canvas.current;
    if (!list || !container) return;
    return mountStage(container, (stage) => journeyScene(stage, list), {
      onUnsupported: () => setFlat(true),
    });
  }, []);

  // The list layout is much shorter, so every trigger further down has to be measured again
  useEffect(() => {
    if (flat) ScrollTrigger.refresh();
  }, [flat]);

  return (
    <section
      className={
        flat ? "" : "grid grid-cols-[minmax(0,9fr)_minmax(0,11fr)] motion-reduce:block"
      }
    >
      <ol
        ref={steps}
        className={
          flat
            ? "grid grid-cols-2 gap-x-16 gap-y-24 px-gutter py-section"
            : "pl-gutter motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:gap-x-16 motion-reduce:gap-y-24 motion-reduce:py-section motion-reduce:pr-gutter"
        }
      >
        {page.steps.map((step, i) => (
          <li
            key={step.name}
            className={
              flat ? "" : "flex h-[calc(100svh-4rem)] items-center motion-reduce:h-auto"
            }
          >
            <div data-snap data-page-reveal>
              <span className="font-mono text-title leading-none font-extrabold text-accent">
                {i + 1}
              </span>
              <h2 className="mt-8 font-mono text-title leading-[1.05] font-bold tracking-tighter text-balance">
                {step.name}
              </h2>
              <p className="mt-8 max-w-[34ch] text-lead text-pretty text-mute">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {!flat && (
        <div aria-hidden="true" className="motion-reduce:hidden">
          {/* The blend sits on the sticky box, so the canvas black drops out against the page */}
          <div
            ref={canvas}
            className="pointer-events-none sticky top-16 h-[calc(100svh-4rem)] mix-blend-screen"
          />
        </div>
      )}
    </section>
  );
}
