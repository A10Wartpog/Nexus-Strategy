import TitleLink from "@/components/page/TitleLink";
import { process } from "@/content/home";

export default function Process() {
  return (
    <section id="proces" data-snap className="px-gutter py-section">
      <h2 className="font-mono text-title font-bold tracking-tight">
        <TitleLink href="/proces">{process.title}</TitleLink>
      </h2>
      <ol className="mt-16 grid grid-cols-4 gap-8 max-lg:grid-cols-2 max-lg:gap-y-12 max-md:grid-cols-1">
        {process.steps.map((step, i) => (
          <li key={step.name} data-reveal className="border-t-2 border-accent pt-6">
            <span className="font-mono text-sm text-accent">{i + 1}</span>
            <h3 className="mt-8 font-mono text-xl font-bold">{step.name}</h3>
            <p className="mt-4 max-w-[30ch] text-mute">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
