import Link from "next/link";

import { procesPage as page } from "@/content/proces";

import RideMap from "./RideMap";

// Where the project ended up. The number leads; the rest of its sentence follows.
export default function Outcome() {
  const { title, figure, text, link } = page.outcome;
  const [value, ...rest] = figure.split(" ");

  return (
    <section data-snap className="relative isolate overflow-hidden px-gutter py-section max-lg:flex max-lg:flex-col">
      <RideMap />
      <h2 data-page-reveal className="font-mono text-title font-bold tracking-tight">
        {title}
      </h2>
      <p data-page-reveal className="mt-10 font-mono">
        <span className="block text-display leading-none font-extrabold tracking-tighter text-accent">
          {value}
        </span>{" "}
        <span className="mt-4 block text-title leading-tight font-bold tracking-tight">
          {rest.join(" ")}
        </span>
      </p>
      <p data-page-reveal className="mt-8 max-w-[44ch] text-lead text-pretty text-mute">
        {text}
      </p>
      <div data-page-reveal className="mt-8">
        <Link
          href="/proiecte"
          className="group inline-block font-mono text-lead font-bold transition-colors hover:text-accent focus-visible:text-accent motion-reduce:transition-none max-lg:py-2"
        >
          {link}
          <span
            aria-hidden="true"
            className="ml-4 inline-block text-accent transition-[translate] duration-300 group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
