"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { NARROW } from "@/components/motion/media";

gsap.registerPlugin(ScrollTrigger);

const WIDTH = 600;
const HEIGHT = 700;
const COLS = 12;
const ROWS = 14;
const GAP = 68;
const JITTER = 12;
const RIDES = 24;

// Seeded, so the server and the client render identical markup
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const rand = rng(11);
const pick = (count: number) => Math.floor(rand() * count);

// Intersections, slightly off the ideal grid. It overshoots the view so no edge shows.
const corners = Array.from({ length: COLS }, (_, c) =>
  Array.from(
    { length: ROWS },
    (_, r) =>
      `${(c * GAP - 74 + (rand() - 0.5) * JITTER * 2).toFixed(1)} ${(
        r * GAP -
        92 +
        (rand() - 0.5) * JITTER * 2
      ).toFixed(1)}`,
  ),
);

const streets = [
  ...corners.map((column) => `M${column.join("L")}`),
  ...Array.from({ length: ROWS }, (_, r) => `M${corners.map((column) => column[r]).join("L")}`),
].join("");

// A ride goes block by block towards its destination, turning now and then
function ride() {
  let c = 1 + pick(COLS - 2);
  let r = 1 + pick(ROWS - 2);
  let endC = c;
  let endR = r;
  while (Math.abs(endC - c) + Math.abs(endR - r) < 6) {
    endC = 1 + pick(COLS - 2);
    endR = 1 + pick(ROWS - 2);
  }
  const route = [corners[c][r]];
  let across = rand() < 0.5;
  while (c !== endC || r !== endR) {
    if (rand() < 0.35) across = !across;
    if ((across && c !== endC) || r === endR) c += Math.sign(endC - c);
    else r += Math.sign(endR - r);
    route.push(corners[c][r]);
  }
  return `M${route.join("L")}`;
}

const rides = Array.from({ length: RIDES }, ride);

// The city after the launch: rides draw themselves as the section scrolls in.
// Without motion the finished map is shown.
export default function RideMap() {
  const root = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", narrow: NARROW },
      (context) => {
        const { motion, narrow } = context.conditions!;
        if (!motion) return;
        gsap.fromTo(
          "[data-ride]",
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            autoRound: false, // GSAP rounds px values, and this one only runs from 1 to 0
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              // On narrow screens the map is a band under the text, so it is timed by itself
              trigger: narrow ? root.current : root.current?.parentElement,
              start: "top 80%",
              end: narrow ? "bottom 80%" : "center 65%", // complete before the scroll snaps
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
    <svg
      ref={root}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-2/5 [mask-image:linear-gradient(to_right,transparent,black_45%)] max-lg:static max-lg:order-last max-lg:-mx-gutter max-lg:mt-12 max-lg:h-64 max-lg:w-[calc(100%+2*var(--spacing-gutter))] max-lg:shrink-0 max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_45%)]"
    >
      <g transform={`rotate(-9 ${WIDTH / 2} ${HEIGHT / 2})`}>
        <path d={streets} className="stroke-line" />
        {/* Low opacity, so streets that carry more rides look brighter */}
        <g className="stroke-accent" strokeOpacity={0.4} strokeWidth={1.5} strokeLinejoin="round">
          {rides.map((d, i) => (
            <path key={i} data-ride d={d} pathLength={1} strokeDasharray={1} />
          ))}
        </g>
      </g>
    </svg>
  );
}
