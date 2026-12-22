"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { serviciiPage } from "@/content/servicii";

gsap.registerPlugin(ScrollTrigger);

const { title, sentences } = serviciiPage.connect;
// Each sentence starts a step further in: one hands over to the next
const STEPS = ["", "ml-[4%]", "ml-[8%]", "ml-[12%]"];

export default function Connect() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(
          "[data-connect-line]",
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "sine.inOut",
            stagger: 0.6,
            scrollTrigger: {
              trigger: root.current,
              start: "top 70%",
              end: "center 55%", // fully lit where the scroll snaps
              scrub: 0.5,
            },
          },
        );
      },
      root,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      data-snap
      className="flex min-h-svh flex-col justify-center px-gutter pt-40 pb-24"
    >
      <h2 data-page-reveal className="font-mono text-lead text-accent">
        {title}
      </h2>
      <div className="mt-16 space-y-[7vh] font-mono text-[length:clamp(2rem,3.3vw,4rem)] leading-tight font-bold tracking-tighter">
        {sentences.map((sentence, i) => (
          <p key={sentence} data-connect-line className={`${STEPS[i]} max-md:ml-0`}>
            {sentence}
          </p>
        ))}
      </div>
    </section>
  );
}
