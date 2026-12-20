"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const LINES = 14;
const WIDTH = 1440;
const HEIGHT = 480;

const FLOW_SPEED = 0.35; // radians of phase per second
const CURSOR_RADIUS = 120; // viewBox units
const CURSOR_PUSH = 90;

type Cursor = { x: number; y: number; strength: number };

// Each line is a sine curve whose phase and height drift from the previous one.
function wavePath(line: number, t = 0, cursor?: Cursor) {
  const points = Array.from({ length: 61 }, (_, i) => {
    const x = i * 24;
    let y =
      200 +
      line * 9 +
      Math.sin(i * 0.13 + line * 0.16 + t) * (90 - line * 4) +
      Math.sin(i * 0.05 + line * 0.1 - t * 0.6) * 50;
    if (cursor && cursor.strength > 0.001) {
      // Gaussian falloff: points above the cursor move up, points below move down
      const dx = (x - cursor.x) / CURSOR_RADIUS;
      const dy = (y - cursor.y) / CURSOR_RADIUS;
      y += cursor.strength * CURSOR_PUSH * dy * Math.exp(-(dx * dx + dy * dy) / 2);
    }
    return `${x} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

const initialPaths = Array.from({ length: LINES }, (_, line) => wavePath(line));

export default function Waves({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const area = svg?.closest("section");
    if (!svg || !area) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const paths = svg.querySelectorAll("path");
      const cursor: Cursor = { x: 0, y: 0, strength: 0 };
      const follow = { duration: 0.6, ease: "power3" };
      const toX = gsap.quickTo(cursor, "x", follow);
      const toY = gsap.quickTo(cursor, "y", follow);
      const toStrength = gsap.quickTo(cursor, "strength", follow);
      let pointer: { x: number; y: number } | null = null;
      let entering = true;
      let t = 0;

      const tick = (_time: number, deltaTime: number) => {
        t += (deltaTime / 1000) * FLOW_SPEED;
        // Mapped every frame, so it stays correct while the page scrolls
        if (pointer) {
          const rect = svg.getBoundingClientRect();
          const x = ((pointer.x - rect.left) / rect.width) * WIDTH;
          const y = ((pointer.y - rect.top) / rect.height) * HEIGHT;
          // On entry, start at the cursor instead of sweeping in from the old spot
          toX(x, entering ? x : undefined);
          toY(y, entering ? y : undefined);
          entering = false;
        }
        paths.forEach((path, line) => path.setAttribute("d", wavePath(line, t, cursor)));
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointer = { x: event.clientX, y: event.clientY };
        toStrength(1);
      };
      const onLeave = () => {
        pointer = null;
        entering = true;
        toStrength(0);
      };
      area.addEventListener("pointermove", onMove);
      area.addEventListener("pointerleave", onLeave);

      // Only animate while the hero is on screen
      const observer = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(tick);
        if (entry.isIntersecting) gsap.ticker.add(tick);
      });
      observer.observe(area);

      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        gsap.killTweensOf(cursor);
        area.removeEventListener("pointermove", onMove);
        area.removeEventListener("pointerleave", onLeave);
        paths.forEach((path, line) => path.setAttribute("d", initialPaths[line]));
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      {initialPaths.map((d, i) => (
        <path key={i} d={d} opacity={1 - i / LINES} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
