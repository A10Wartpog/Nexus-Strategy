"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { NARROW } from "@/components/motion/media";

gsap.registerPlugin(ScrollTrigger);

const LINES = 14;
const STEPS = 90; // points per line
const FLOW_SPEED = 0.35; // radians of phase per second, as in the hero waves
const SPREAD = 11; // px between neighbouring lines at full spread
const DRIFT = 14; // px of idle sway at full spread

type Point = { x: number; y: number; nx: number; ny: number };
type Box = { width: number; height: number; x: number; y: number };

export const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

// The route every line follows: in from the left, across, down the right side, back to the button
function route({ width: w, height: h, x, y }: Box, narrow: boolean): Point[] {
  // Narrow screens have text across the full width, so the way down stays in the right margin
  // and turns in only at the button's height
  const edge = w - 10;
  const down = narrow
    ? [
        [w * 0.66, h * 0.36, edge, h * 0.36, edge, y - 220, edge, y - 100],
        [edge, y - 100, edge, y, w * 0.8, y, x, y],
      ]
    : [[w * 0.66, h * 0.36, w * 1.02, h * 0.36, w * 0.96, y, x, y]];
  const segments = [
    [-40, h * 0.06, w * 0.25, h * -0.02, w * 0.45, h * 0.36, w * 0.66, h * 0.36],
    ...down,
  ];
  const at = (i: number) => {
    const s = (i / STEPS) * segments.length;
    const k = Math.min(Math.floor(s), segments.length - 1);
    const [x0, y0, x1, y1, x2, y2, x3, y3] = segments[k];
    return { x: bezier(x0, x1, x2, x3, s - k), y: bezier(y0, y1, y2, y3, s - k) };
  };
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = at(Math.max(i - 1, 0));
    const b = at(Math.min(i + 1, STEPS));
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...at(i), nx: (a.y - b.y) / length, ny: (b.x - a.x) / length };
  });
}

export const smooth = (v: number) => {
  const c = Math.min(Math.max(v, 0), 1);
  return c * c * (3 - 2 * c);
};

// progress 0: spread along the whole route. 1: gathered into one line from the button end back.
function linePath(points: Point[], line: number, t: number, progress: number, scale: number) {
  const side = line - (LINES - 1) / 2;
  const d = points.map((p, i) => {
    const u = i / STEPS;
    // Pinched at the button, so every line ends on the same still point
    const pinch = smooth((1 - u) / 0.12);
    // Gathering starts at the end of the route and travels backwards
    const gathered = smooth((u - 1 + progress * 0.75) / 0.35);
    const spread = pinch * (1 - gathered);
    const offset =
      spread *
      scale *
      (side * SPREAD * (1 + 0.45 * Math.sin(u * 7 + line * 0.21)) +
        Math.sin(u * 11 + line * 0.33 + t) * DRIFT +
        Math.sin(u * 5 + line * 0.17 - t * 0.6) * DRIFT * 0.7);
    return `${(p.x + p.nx * offset).toFixed(1)} ${(p.y + p.ny * offset).toFixed(1)}`;
  });
  return `M${d.join("L")}`;
}

// Layout position, which ignores transforms such as the button's reveal offset
export function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let el: HTMLElement | null = element; el && el !== ancestor; ) {
    x += el.offsetLeft;
    y += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export default function ClosingWaves() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const area = svg?.parentElement;
    const target = area?.querySelector<HTMLElement>("[data-closing-target]");
    if (!svg || !area || !target) return;

    const paths = svg.querySelectorAll("path");
    const gradient = svg.querySelector("linearGradient");
    const state = { progress: 1, t: 0 };
    let points: Point[] = [];
    let scale = 1; // of the spread and drift, smaller on narrow screens

    const draw = () => {
      paths.forEach((path, line) =>
        path.setAttribute("d", linePath(points, line, state.t, state.progress, scale)),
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
      const narrow = matchMedia(NARROW).matches;
      points = route(box, narrow);
      scale = narrow ? box.width / 1024 : 1;
      gradient?.setAttribute("y2", String(box.y));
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
        scrollTrigger: {
          trigger: area,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });

      const tick = (_time: number, deltaTime: number) => {
        state.t += (deltaTime / 1000) * FLOW_SPEED;
        draw();
      };

      // Only animate while the two sections are on screen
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
  }, []);

  return (
    <svg
      ref={svgRef}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full text-accent"
    >
      {/* Faint behind the Process text, strongest where the lines reach the button */}
      <linearGradient id="closing-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
        {/* Starts clear, so the section edge does not cut the lines off */}
        <stop offset="0" stopColor="currentColor" stopOpacity={0} />
        <stop offset="0.14" stopColor="currentColor" stopOpacity={0.2} />
        <stop offset="0.55" stopColor="currentColor" stopOpacity={0.3} />
        <stop offset="1" stopColor="currentColor" stopOpacity={0.9} />
      </linearGradient>
      {Array.from({ length: LINES }, (_, i) => (
        <path key={i} stroke="url(#closing-fade)" strokeWidth={1} />
      ))}
    </svg>
  );
}
