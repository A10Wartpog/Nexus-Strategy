"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { bezier, offsetWithin, smooth } from "@/components/ClosingWaves";
import { NARROW } from "@/components/motion/media";

gsap.registerPlugin(ScrollTrigger);

export type Theme = "services" | "projects" | "steps";

const LINES = 12; // divides into both four and three strands
const STEPS = 90; // points per line
const FLOW_SPEED = 0.35; // radians of phase per second, as in the home waves
const SPREAD = 9; // px between neighbouring lines at full spread
const DRIFT = 12; // px of idle sway at full spread
const APART = 76; // px between neighbouring strands before they join

// Strands: one per service or project. The process is a single bundle that passes four knots.
const STRANDS: Record<Theme, number> = { services: 4, projects: 3, steps: 1 };

type Point = { x: number; y: number; nx: number; ny: number };
type Box = { width: number; height: number; x: number; y: number };

// In from the right edge and down to the button, clear of the text on the left.
// Narrow screens have no room beside the text: in below the button and up to it.
function route({ width: w, height: h, x, y }: Box, narrow: boolean): Point[] {
  const start = { x: w + 40, y: narrow ? y + (h - y) * 0.45 : h * 0.3 };
  const [c1, c2] = narrow ? [w * 0.9, x + (w - x) * 0.5] : [w * 0.8, w * 0.52];
  const at = (u: number) => ({
    x: bezier(start.x, c1, c2, x, u),
    y: bezier(start.y, start.y, y, y, u),
  });
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = at(Math.max(i - 1, 0) / STEPS);
    const b = at(Math.min(i + 1, STEPS) / STEPS);
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // The normal points down, so positive offsets lie below the route
    return { ...at(i / STEPS), nx: (b.y - a.y) / length, ny: (a.x - b.x) / length };
  });
}

// progress 0: loose. 1: each strand has gathered into one line, from the button end back.
function linePath(
  points: Point[],
  theme: Theme,
  line: number,
  t: number,
  progress: number,
  narrow: boolean,
) {
  // Narrow screens pack the lines closer, so they stay in the band under the text
  const [apart, size] = narrow ? [APART * 0.3, 0.45] : [APART, 1];
  const strands = STRANDS[theme];
  const perStrand = LINES / strands;
  const strand = Math.floor(line / perStrand);
  const side = (line % perStrand) - (perStrand - 1) / 2;
  const steps = theme === "steps";

  const d = points.map((p, i) => {
    const u = i / STEPS;
    // Pinched at the button, so every line ends on the same still point
    const pinch = smooth((1 - u) / 0.12);
    // The strands run apart, all on the far side from the text, then join on the way in
    const join = strand * apart * smooth((0.9 - u) / 0.45);
    // Four swells, each tighter than the one before: one per step
    const swell = steps
      ? (0.15 + Math.abs(Math.sin(u * Math.PI * 4))) * (1.9 - Math.floor(Math.min(u, 0.99) * 4) * 0.4)
      : 1;
    const gathered = smooth((u - 1 + progress * (steps ? 0.5 : 1.1)) / 0.35);
    const offset =
      join +
      pinch *
        swell *
        size *
        (1 - gathered) *
        (side * SPREAD * (steps ? 1 : 1.3) +
          Math.sin(u * 11 + line * 0.33 + t) * DRIFT +
          Math.sin(u * 5 + strand * 1.9 - t * 0.6) * DRIFT * 0.7);
    return `${(p.x + p.nx * offset).toFixed(1)} ${(p.y + p.ny * offset).toFixed(1)}`;
  });
  return `M${d.join("L")}`;
}

// The home page's closing waves, retold for each sub page. Place inside a `relative` section
// that holds a [data-closing-end] button.
export default function CtaWaves({ theme }: { theme: Theme }) {
  const svgRef = useRef<SVGSVGElement>(null);
  // Visited pages stay in the document, so the gradient needs its own id on each
  const fade = useId();

  useEffect(() => {
    const svg = svgRef.current;
    const area = svg?.parentElement;
    const target = area?.querySelector<HTMLElement>("[data-closing-end]");
    if (!svg || !area || !target) return;

    const paths = svg.querySelectorAll("path");
    const gradient = svg.querySelector("linearGradient");
    const state = { progress: 1, t: 0 };
    let points: Point[] = [];
    let narrow = false;

    const draw = () => {
      paths.forEach((path, line) =>
        path.setAttribute("d", linePath(points, theme, line, state.t, state.progress, narrow)),
      );
    };
    const measure = () => {
      const { x, y } = offsetWithin(target, area);
      const box = {
        width: area.clientWidth,
        height: area.clientHeight,
        x: x + target.offsetWidth,
        y: y + target.offsetHeight / 2,
      };
      if (!box.width) return; // hidden page
      narrow = matchMedia(NARROW).matches;
      points = route(box, narrow);
      gradient?.setAttribute("x1", String(box.width));
      gradient?.setAttribute("x2", String(box.x));
      draw();
    };
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(area);

    const mm = gsap.matchMedia();

    // Without motion the lines stay as drawn above: gathered and still
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      state.progress = 0;
      draw();
      gsap.to(state, {
        progress: 1,
        ease: "none",
        scrollTrigger: { trigger: area, start: "top bottom", end: "bottom bottom", scrub: 0.8 },
      });

      const tick = (_time: number, deltaTime: number) => {
        state.t += (deltaTime / 1000) * FLOW_SPEED;
        draw();
      };
      // Only animate while the section is on screen
      const observer = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(tick);
        if (entry.isIntersecting) gsap.ticker.add(tick);
      });
      observer.observe(area);

      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        state.progress = 1;
        state.t = 0;
        draw();
      };
    });

    return () => {
      mm.revert();
      resizeObserver.disconnect();
    };
  }, [theme]);

  return (
    <svg
      ref={svgRef}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full text-accent"
    >
      {/* Faint where the lines enter, strongest where they reach the button */}
      <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="currentColor" stopOpacity={0.15} />
        <stop offset="0.4" stopColor="currentColor" stopOpacity={0.35} />
        <stop offset="1" stopColor="currentColor" stopOpacity={0.9} />
      </linearGradient>
      {Array.from({ length: LINES }, (_, i) => (
        <path key={i} stroke={`url(#${fade})`} strokeWidth={1} />
      ))}
    </svg>
  );
}
