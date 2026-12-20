"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const WIDTH = 1440;
const HEIGHT = 900;
const NODES = 46;
const NEIGHBOURS = 3;

const PULSE_SPEED = 130; // viewBox units per second
const PULSE_LENGTH = 150; // comet length
const MAX_PULSES = 4;
const SEGMENTS = 16; // a comet is drawn as segments that fade from tail to head
const SPAWN_EVERY = 2.2; // seconds between idle pulses
const CURSOR_COOLDOWN = 1.2; // seconds between cursor-fired pulses
const CURSOR_RADIUS = 220;
const CURSOR_PULL = 36;

// Seeded, so the server and the client render identical markup
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const rand = rng(7);
const base = Array.from({ length: NODES }, () => ({
  x: 40 + rand() * (WIDTH - 80),
  y: 40 + rand() * (HEIGHT - 80),
}));

const edges: [number, number][] = [];
const adjacency: number[][] = base.map(() => []);
base.forEach((a, i) => {
  base
    .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
    .filter(({ j }) => j !== i)
    .sort((p, q) => p.d - q.d)
    .slice(0, NEIGHBOURS)
    .forEach(({ j }) => {
      if (adjacency[i].includes(j)) return;
      edges.push([i, j]);
      adjacency[i].push(j);
      adjacency[j].push(i);
    });
});

type Pulse = { route: number[]; dist: number; total: number; lengths: number[] };

export default function FiberNetwork({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const area = svg?.closest("section");
    if (!svg || !area) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lines = Array.from(svg.querySelectorAll<SVGLineElement>("[data-edge]"));
      const dots = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-node]"));
      const comets = Array.from(svg.querySelectorAll<SVGLineElement>("[data-comet]"));
      const glows = Array.from(svg.querySelectorAll<SVGLineElement>("[data-glow]"));

      // Live positions, drifted by the cursor
      const pos = base.map((n) => ({ ...n }));
      const lit = base.map(() => ({ v: 0 }));
      const pulses: (Pulse | null)[] = Array.from({ length: MAX_PULSES }, () => null);

      const cursor = { x: 0, y: 0, strength: 0 };
      const follow = { duration: 0.6, ease: "power3" };
      const toX = gsap.quickTo(cursor, "x", follow);
      const toY = gsap.quickTo(cursor, "y", follow);
      const toStrength = gsap.quickTo(cursor, "strength", follow);
      let pointer: { x: number; y: number } | null = null;
      let entering = true;
      let sinceSpawn = SPAWN_EVERY;
      let sinceCursor = CURSOR_COOLDOWN;

      const segment = (a: number, b: number) =>
        Math.hypot(base[a].x - base[b].x, base[a].y - base[b].y);

      const spawn = (from: number) => {
        const slot = pulses.indexOf(null);
        if (slot < 0) return;
        const route = [from];
        const hops = 3 + Math.floor(Math.random() * 4);
        for (let h = 0; h < hops; h++) {
          const here = route[route.length - 1];
          const next = adjacency[here].filter((n) => n !== route[route.length - 2]);
          if (!next.length) break;
          route.push(next[Math.floor(Math.random() * next.length)]);
        }
        if (route.length < 2) return;
        const lengths = route.slice(1).map((n, k) => segment(route[k], n));
        const total = lengths.reduce((sum, l) => sum + l, 0);
        pulses[slot] = { route, dist: -PULSE_LENGTH * 0.3, total, lengths };
      };

      // Point at distance d along a route, using live node positions
      const along = (p: Pulse, d: number) => {
        const dd = Math.min(Math.max(d, 0), p.total);
        let rest = dd;
        for (let k = 0; k < p.lengths.length; k++) {
          if (rest <= p.lengths[k] || k === p.lengths.length - 1) {
            const t = p.lengths[k] ? Math.min(rest / p.lengths[k], 1) : 0;
            const a = pos[p.route[k]];
            const b = pos[p.route[k + 1]];
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
          }
          rest -= p.lengths[k];
        }
        return pos[p.route[p.route.length - 1]];
      };

      const brighten = (node: number) => {
        gsap.to(lit[node], { v: 1, duration: 0.25, ease: "power2.out", overwrite: true });
        gsap.to(lit[node], { v: 0, duration: 1.6, delay: 0.25, ease: "power2.inOut" });
      };

      const tick = (_time: number, deltaTime: number) => {
        const dt = deltaTime / 1000;
        sinceSpawn += dt;
        sinceCursor += dt;

        if (pointer) {
          const rect = svg.getBoundingClientRect();
          // The svg uses "slice", so map through the larger scale
          const scale = Math.max(rect.width / WIDTH, rect.height / HEIGHT);
          const x = (pointer.x - rect.left - (rect.width - WIDTH * scale) / 2) / scale;
          const y = (pointer.y - rect.top - (rect.height - HEIGHT * scale) / 2) / scale;
          toX(x, entering ? x : undefined);
          toY(y, entering ? y : undefined);
          entering = false;
        }

        // Drift nodes toward the cursor with a Gaussian falloff
        base.forEach((n, i) => {
          let x = n.x;
          let y = n.y;
          if (cursor.strength > 0.001) {
            const dx = cursor.x - n.x;
            const dy = cursor.y - n.y;
            const k =
              cursor.strength *
              CURSOR_PULL *
              Math.exp(-(dx * dx + dy * dy) / (2 * CURSOR_RADIUS * CURSOR_RADIUS));
            const d = Math.hypot(dx, dy) || 1;
            x += (dx / d) * k;
            y += (dy / d) * k;
          }
          pos[i].x = x;
          pos[i].y = y;
        });

        if (sinceSpawn >= SPAWN_EVERY) {
          sinceSpawn = 0;
          spawn(Math.floor(Math.random() * NODES));
        }

        pulses.forEach((p, slot) => {
          const first = slot * SEGMENTS;
          if (!p) {
            for (let k = 0; k < SEGMENTS; k++) {
              comets[first + k].setAttribute("stroke-opacity", "0");
              glows[first + k].setAttribute("stroke-opacity", "0");
            }
            return;
          }
          const before = p.dist;
          p.dist += PULSE_SPEED * dt;
          // Light up each node the head crosses
          let acc = 0;
          p.lengths.forEach((l, k) => {
            acc += l;
            if (before < acc && p.dist >= acc) brighten(p.route[k + 1]);
          });
          if (before <= 0 && p.dist > 0) brighten(p.route[0]);
          const tail = p.dist - PULSE_LENGTH;
          for (let k = 0; k < SEGMENTS; k++) {
            const d0 = tail + (PULSE_LENGTH * k) / SEGMENTS;
            const d1 = tail + (PULSE_LENGTH * (k + 1)) / SEGMENTS;
            const a = along(p, d0);
            const b = along(p, d1);
            // The tail dissolves; the head is the brightest and thickest point
            const fade = ((k + 1) / SEGMENTS) ** 2.2;
            const visible = d1 > 0 && d0 < p.total;
            const layers = [
              [comets[first + k], 0.7, 1 + fade * 1.5],
              [glows[first + k], 0.3, 4 + fade * 5],
            ] as const;
            for (const [el, peak, width] of layers) {
              el.setAttribute("x1", a.x.toFixed(1));
              el.setAttribute("y1", a.y.toFixed(1));
              el.setAttribute("x2", b.x.toFixed(1));
              el.setAttribute("y2", b.y.toFixed(1));
              el.setAttribute("stroke-width", width.toFixed(2));
              el.setAttribute("stroke-opacity", visible ? (fade * peak).toFixed(3) : "0");
            }
          }
          if (tail >= p.total) pulses[slot] = null;
        });

        lines.forEach((line, e) => {
          const [a, b] = edges[e];
          line.setAttribute("x1", pos[a].x.toFixed(1));
          line.setAttribute("y1", pos[a].y.toFixed(1));
          line.setAttribute("x2", pos[b].x.toFixed(1));
          line.setAttribute("y2", pos[b].y.toFixed(1));
        });
        dots.forEach((dot, i) => {
          dot.setAttribute("cx", pos[i].x.toFixed(1));
          dot.setAttribute("cy", pos[i].y.toFixed(1));
          dot.setAttribute("r", (2.5 + lit[i].v * 2).toFixed(2));
          dot.setAttribute("opacity", (0.4 + lit[i].v * 0.4).toFixed(2));
        });
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointer = { x: event.clientX, y: event.clientY };
        toStrength(1);
        if (sinceCursor >= CURSOR_COOLDOWN && cursor.strength > 0.5) {
          let nearest = 0;
          let best = Infinity;
          pos.forEach((n, i) => {
            const d = (n.x - cursor.x) ** 2 + (n.y - cursor.y) ** 2;
            if (d < best) {
              best = d;
              nearest = i;
            }
          });
          sinceCursor = 0;
          spawn(nearest);
        }
      };
      const onLeave = () => {
        pointer = null;
        entering = true;
        toStrength(0);
      };
      area.addEventListener("pointermove", onMove);
      area.addEventListener("pointerleave", onLeave);

      // Only animate while the section is on screen
      const observer = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(tick);
        if (entry.isIntersecting) gsap.ticker.add(tick);
      });
      observer.observe(area);

      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        gsap.killTweensOf(cursor);
        lit.forEach((l) => gsap.killTweensOf(l));
        area.removeEventListener("pointermove", onMove);
        area.removeEventListener("pointerleave", onLeave);
        comets.forEach((c) => c.setAttribute("stroke-opacity", "0"));
        glows.forEach((g) => g.setAttribute("stroke-opacity", "0"));
        lines.forEach((line, e) => {
          const [a, b] = edges[e];
          line.setAttribute("x1", base[a].x.toFixed(1));
          line.setAttribute("y1", base[a].y.toFixed(1));
          line.setAttribute("x2", base[b].x.toFixed(1));
          line.setAttribute("y2", base[b].y.toFixed(1));
        });
        dots.forEach((dot, i) => {
          dot.setAttribute("cx", base[i].x.toFixed(1));
          dot.setAttribute("cy", base[i].y.toFixed(1));
          dot.setAttribute("r", "2.5");
          dot.setAttribute("opacity", "0.45");
        });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <filter id="fiber-glow" filterUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g stroke="currentColor" strokeOpacity={0.18} strokeWidth={1}>
        {edges.map(([a, b], e) => (
          <line
            key={e}
            data-edge
            x1={base[a].x.toFixed(1)}
            y1={base[a].y.toFixed(1)}
            x2={base[b].x.toFixed(1)}
            y2={base[b].y.toFixed(1)}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
      <g fill="currentColor">
        {base.map((n, i) => (
          <circle key={i} data-node cx={n.x.toFixed(1)} cy={n.y.toFixed(1)} r={2.5} opacity={0.45} />
        ))}
      </g>
      {/* Butt caps: round caps on overlapping translucent segments would show as beads */}
      <g strokeLinecap="butt">
        <g stroke="var(--color-accent)" filter="url(#fiber-glow)">
          {Array.from({ length: MAX_PULSES * SEGMENTS }, (_, i) => (
            <line key={i} data-glow strokeOpacity={0} />
          ))}
        </g>
        <g stroke="var(--color-paper)">
          {Array.from({ length: MAX_PULSES * SEGMENTS }, (_, i) => (
            <line key={i} data-comet strokeOpacity={0} />
          ))}
        </g>
      </g>
    </svg>
  );
}
