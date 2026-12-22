import { smooth } from "@/components/ClosingWaves";
import { useNarrow } from "@/components/motion/media";
import type { Theme } from "@/components/page/CtaWaves";

// Wide screens crop the bottom of this box, so the drawings stay above y 520
const WIDTH = 500;
const HEIGHT = 700;
const STEPS = 160; // points per line

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

// A line from u = 0 to u = 1
function trace(point: (u: number) => [x: number, y: number]) {
  const d = range(STEPS + 1).map((i) => {
    const [x, y] = point(i / STEPS);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${d.join("L")}`;
}

// Services: four strands braid into one
function braid() {
  return range(4).flatMap((strand) =>
    range(3).map((line) =>
      trace((u) => {
        const joined = smooth((u - 0.36) / 0.38);
        const swing = 140 * (1 - joined) * Math.sin(u * Math.PI * 3.5 + (strand * Math.PI) / 2);
        return [310 + swing + (line - 1) * 8 * (1 - joined * 0.6), 20 + u * 560];
      }),
    ),
  );
}

// Projects: three sets of rings that overlap, one per project
function rings() {
  const centres = [
    [255, 215],
    [382, 320],
    [232, 408],
  ];
  return centres.flatMap(([cx, cy]) =>
    range(4).map((ring) =>
      trace((u) => {
        const a = u * Math.PI * 2 - Math.PI / 2;
        const r = 36 + ring * 25;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      }),
    ),
  );
}

// Process: a loose tangle that straightens into one clean line
function tangle() {
  return range(7).map((line) =>
    trace((u) => {
      const loose = 1 - smooth((u - 0.08) / 0.62);
      const x = Math.sin(u * (13 + line * 2.3) + line * 1.9) * 95 + Math.sin(u * 29 + line) * 40;
      const y = Math.cos(u * (17 + line * 1.7) + line * 2.7) * 55;
      return [315 + x * loose, 120 + u * 460 + y * loose];
    }),
  );
}

const DRAWINGS: Record<Theme, () => string[]> = { services: braid, projects: rings, steps: tangle };

// Each page's idea in thin lines. PageHero draws them in once.
export default function HeroLines({ theme }: { theme: Theme }) {
  const narrow = useNarrow();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[38%] [mask-image:linear-gradient(to_right,transparent,black_40%)] max-lg:top-16 max-lg:w-[85%] max-lg:opacity-50"
    >
      <svg
        // Narrow screens show the whole drawing, cropped to where the lines are
        viewBox={narrow ? "110 0 400 650" : `0 0 ${WIDTH} ${HEIGHT}`}
        // Scaled evenly: the drawing effect breaks on stretched lines
        preserveAspectRatio={narrow ? "xMaxYMid meet" : "xMaxYMin slice"}
        fill="none"
        stroke="currentColor"
        className="size-full text-accent [mask-image:linear-gradient(to_bottom,black_70%,transparent)]"
      >
        {DRAWINGS[theme]().map((d, i) => (
          <path key={i} data-hero-draw d={d} strokeOpacity={0.55} pathLength={1} strokeDasharray={1} />
        ))}
      </svg>
    </div>
  );
}
