import type { Metadata } from "next";
import Link from "next/link";
import { contact, notFound } from "@/content/home";

export const metadata: Metadata = { title: notFound.meta };

const LINES = 14;
const WIDTH = 1440;
const HEIGHT = 480;
const STEPS = 90;

// The hero's waves losing their way: they arrive as one line, come apart and trail off.
function lostPath(line: number) {
  const side = line - (LINES - 1) / 2;
  // Each line gives up at its own point
  const end = 0.68 + ((line * 5) % LINES) * 0.022;
  const points = Array.from({ length: STEPS + 1 }, (_, i) => {
    const u = (i / STEPS) * end;
    const apart = Math.min(Math.max((u - 0.18) / 0.7, 0), 1) ** 2;
    const y =
      HEIGHT / 2 +
      Math.sin(u * 8) * 50 +
      side * 1.2 +
      apart * (side * 22 + Math.sin(u * 17 + line * 1.7) * 45);
    return `${(u * WIDTH).toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-[radial-gradient(ellipse_at_70%_35%,var(--color-plum),transparent_70%)] px-gutter pt-24 pb-16">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-16 -z-10 h-1/2 w-full text-accent"
      >
        <linearGradient id="lost-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIDTH} y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity={0.9} />
          <stop offset="0.95" stopColor="currentColor" stopOpacity={0.1} />
        </linearGradient>
        {Array.from({ length: LINES }, (_, i) => (
          <path key={i} d={lostPath(i)} stroke="url(#lost-fade)" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <p className="font-mono text-display leading-[0.95] font-extrabold tracking-tighter text-accent">
        {notFound.code}
      </p>
      <h1 className="mt-6 min-h-[2lh] max-w-[22ch] font-mono text-title leading-tight font-bold tracking-tight text-balance">
        {notFound.title}
      </h1>
      <div className="mt-10 flex items-end justify-between gap-16 max-md:flex-col max-md:items-start max-md:gap-8">
        <p className="max-w-[38ch] text-lead text-pretty">{notFound.text}</p>
        <Link href="/" className="btn-glow shrink-0 px-8 py-4 font-mono font-bold max-md:self-stretch max-md:px-5 max-md:text-center">
          {contact.success.back}
        </Link>
      </div>
    </section>
  );
}
