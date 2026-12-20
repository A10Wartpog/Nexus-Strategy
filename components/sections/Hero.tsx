import Waves from "@/components/Waves";
import { hero } from "@/content/home";

export default function Hero() {
  return (
    <section className="relative flex min-h-svh flex-col justify-end overflow-hidden px-gutter pt-24 pb-16">
      <Waves className="absolute inset-x-0 top-16 -z-10 h-3/5 w-full text-lime" />
      <h1 className="font-mono text-display leading-[0.95] font-extrabold tracking-tighter">
        <span className="block">Nexus</span> <span className="block">Strategy</span>
      </h1>
      <div className="mt-12 flex items-end justify-between gap-16">
        <p className="max-w-[38ch] text-lead text-pretty">{hero.lead}</p>
        <a
          href="#proiecte"
          className="shrink-0 bg-lime px-8 py-4 font-mono font-bold text-ink transition-colors hover:bg-paper"
        >
          {hero.cta}
        </a>
      </div>
    </section>
  );
}
