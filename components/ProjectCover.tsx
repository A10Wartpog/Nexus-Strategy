"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export type Motif = "wheat" | "wheel" | "ridges";

const WIDTH = 400;
const HEIGHT = 500;
const FLOW_SPEED = 1.6; // radians of phase per second while hovered

type Builder = {
  count: number;
  // Path for line i. strength 0 is the still shape; 1 is the full hover ripple.
  d: (i: number, t: number, strength: number) => string;
  // Stroke opacity for line i
  alpha: (i: number) => number;
  // Solid fill hides the lines behind it
  filled?: boolean;
};

const pt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Wheat ear: a stem, six pairs of grains and one on top, drawn from the bottom up.
const stemX = (y: number) => 200 + 12 * Math.sin(((y - 60) / 420) * Math.PI);

function wheatD(i: number, t: number, s: number) {
  const sway = (x: number, y: number) => pt(x + s * Math.sin(y * 0.02 + t) * 5, y);

  if (i === 0) {
    const points = Array.from({ length: 33 }, (_, k) => {
      const y = 480 - k * 10.6;
      return sway(stemX(y), y);
    });
    return `M${points.join("L")}`;
  }

  const top = i === 13;
  const pair = Math.floor((i - 1) / 2);
  const side = top ? 0 : (i - 1) % 2 ? 1 : -1;
  const baseY = top ? 140 : 360 - pair * 42;
  const angle = (side * 30 * Math.PI) / 180;
  const length = top ? 85 : 72;
  const half = top ? 15 : 14;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const nx = -dy;
  const ny = dx;
  const bx = stemX(baseY);

  const leaf = (sign: number, u: number) => {
    const w = half * Math.sin(Math.PI * u) ** 0.9;
    return sway(bx + dx * length * u + nx * w * sign, baseY + dy * length * u + ny * w * sign);
  };
  const steps = 14;
  const forward = Array.from({ length: steps + 1 }, (_, k) => leaf(1, k / steps));
  const back = Array.from({ length: steps + 1 }, (_, k) => leaf(-1, 1 - k / steps));
  return `M${[...forward, ...back].join("L")}Z`;
}

// Bicycle wheel: tire (2 rings), rim, hub flange, axle, then 16 laced spokes.
const WHEEL = { x: 200, y: 250 };
const RINGS = [178, 168, 150, 24, 9];
const SPOKES = 16;

function wheelD(i: number, t: number, s: number) {
  if (i < RINGS.length) {
    const steps = 72;
    const points = Array.from({ length: steps }, (_, k) => {
      const a = (k / steps) * Math.PI * 2;
      const r = RINGS[i] + s * Math.sin(a * 6 + i * 0.5 + t) * 2;
      return pt(WHEEL.x + Math.cos(a) * r, WHEEL.y + Math.sin(a) * r);
    });
    return `M${points.join("L")}Z`;
  }
  const k = i - RINGS.length;
  const turn = s * Math.sin(t) * 0.12; // the whole wheel rocks a little
  const hubAngle = (k / SPOKES) * Math.PI * 2 + turn;
  const rimAngle = hubAngle + (k % 2 ? 0.5 : -0.5);
  return `M${pt(WHEEL.x + Math.cos(hubAngle) * 24, WHEEL.y + Math.sin(hubAngle) * 24)}L${pt(
    WHEEL.x + Math.cos(rimAngle) * 150,
    WHEEL.y + Math.sin(rimAngle) * 150,
  )}`;
}

// Mountains: layers from back to front; each one hides what is behind it.
const LAYERS = 8;

function ridgesD(i: number, t: number, s: number) {
  const base = 160 + i * 40;
  const amp = 150 - i * 13;
  const steps = 210;
  const points = Array.from({ length: steps + 1 }, (_, k) => {
    const x = -10 + (k / steps) * 420;
    // Triangle waves give straight slopes with sharp peaks and valleys
    const tri = (u: number) => 1 - Math.abs(2 * (u - Math.floor(u)) - 1);
    const peaks = 0.85 * tri(x / 190 + i * 0.37) + 0.15 * tri(x / 53 + i * 0.53);
    const y = base - amp * peaks + s * Math.sin(k * 0.35 + i * 0.6 + t) * 4;
    return pt(x, y);
  });
  return `M${points.join("L")}L${pt(410, HEIGHT + 20)}L${pt(-10, HEIGHT + 20)}Z`;
}

const builders: Record<Motif, Builder> = {
  wheat: { count: 14, d: wheatD, alpha: (i) => 1 - (i / 14) * 0.4 },
  wheel: {
    count: RINGS.length + SPOKES,
    d: wheelD,
    alpha: (i) => (i < RINGS.length ? 1 - i * 0.12 : 0.7),
  },
  ridges: { count: LAYERS, d: ridgesD, alpha: (i) => 0.3 + (i / (LAYERS - 1)) * 0.7, filled: true },
};

const stillPaths = Object.fromEntries(
  (Object.keys(builders) as Motif[]).map((motif) => [
    motif,
    Array.from({ length: builders[motif].count }, (_, i) => builders[motif].d(i, 0, 0)),
  ]),
) as Record<Motif, string[]>;

export default function ProjectCover({ motif }: { motif: Motif }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const area = svg?.parentElement;
    if (!svg || !area) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      const paths = svg.querySelectorAll("path");
      const state = { strength: 0 };
      let t = 0;

      const tick = (_time: number, deltaTime: number) => {
        t += (deltaTime / 1000) * FLOW_SPEED;
        paths.forEach((path, i) => path.setAttribute("d", builders[motif].d(i, t, state.strength)));
      };

      const onEnter = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        gsap.ticker.remove(tick);
        gsap.ticker.add(tick);
        gsap.to(state, { strength: 1, duration: 0.6, ease: "power3.out", overwrite: true });
      };
      const onLeave = () => {
        gsap.to(state, {
          strength: 0,
          duration: 0.8,
          ease: "power3.out",
          overwrite: true,
          // Restore the still shape, then stop the ticker
          onComplete: () => {
            gsap.ticker.remove(tick);
            paths.forEach((path, i) => path.setAttribute("d", stillPaths[motif][i]));
          },
        });
      };
      area.addEventListener("pointerenter", onEnter);
      area.addEventListener("pointerleave", onLeave);

      return () => {
        area.removeEventListener("pointerenter", onEnter);
        area.removeEventListener("pointerleave", onLeave);
        gsap.ticker.remove(tick);
        gsap.killTweensOf(state);
        paths.forEach((path, i) => path.setAttribute("d", stillPaths[motif][i]));
      };
    });

    return () => mm.revert();
  }, [motif]);

  const { alpha, filled } = builders[motif];

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      aria-hidden="true"
      className="absolute inset-0 size-full text-accent"
    >
      {stillPaths[motif].map((d, i) => (
        <path
          key={i}
          d={d}
          strokeOpacity={alpha(i)}
          pathLength={1}
          strokeDasharray={1}
          className={filled ? "fill-graphite" : undefined}
        />
      ))}
    </svg>
  );
}
