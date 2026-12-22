import Waves from "@/components/Waves";
import { hero } from "@/content/home";

export default function Hero() {
  return (
    <section
      data-hero
      data-snap="top"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-[radial-gradient(ellipse_at_70%_35%,var(--color-plum),transparent_70%)] px-gutter pt-24 pb-16"
    >
      <div data-hero-waves className="absolute inset-x-0 top-16 -z-10 h-3/5">
        <Waves className="h-full w-full text-accent" />
      </div>
      <h1
        data-hero-title
        className="font-mono text-display leading-[0.95] font-extrabold tracking-tighter"
      >
        {/* The padding and negative margin keep descenders from being clipped */}
        <span data-hero-drift="left" className="-mb-[0.15em] block w-fit overflow-hidden pb-[0.15em]">
          <span data-hero-line className="block">
            Nexus
          </span>
        </span>{" "}
        <span data-hero-drift="right" className="-mb-[0.15em] block w-fit overflow-hidden pb-[0.15em]">
          <span data-hero-line className="block">
            Strategy
          </span>
        </span>
      </h1>
      <div data-hero-exit className="mt-12 flex items-end justify-between gap-16 max-md:flex-col max-md:items-start max-md:gap-8">
        <p data-hero-fade className="max-w-[38ch] text-lead text-pretty">
          {hero.lead}
        </p>
        <div data-hero-fade className="shrink-0">
          <a
            href="#proiecte"
            className="btn-glow block px-8 py-4 font-mono font-bold"
          >
            {hero.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
