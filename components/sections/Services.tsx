import TitleLink from "@/components/page/TitleLink";
import { services } from "@/content/home";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Services() {
  return (
    <section id="servicii" className="relative isolate px-gutter py-section">
      {/* Below 1024px: one column. `contents` lets the title stick for the length of the list. */}
      <div className="grid grid-cols-12 gap-8 max-lg:block">
        <div className="col-span-5 max-lg:contents">
          <div className="sticky top-32 max-lg:top-20 max-lg:flex max-lg:items-center max-lg:justify-between max-lg:motion-reduce:static">
            <h2 className="font-mono text-title font-bold tracking-tight">
              <TitleLink href="/servicii">{services.title}</TitleLink>
            </h2>
            <p
              aria-hidden="true"
              data-services-count
              className="mt-10 font-mono text-lead text-accent motion-reduce:hidden max-lg:mt-0"
            >
              {pad(1)} / {pad(services.items.length)}
            </p>
          </div>
        </div>
        <ol className="col-span-6 col-start-7">
          {services.items.map((item, i) => (
            <li
              key={item.name}
              data-reveal
              data-service
              data-snap
              data-index={i + 1}
              // Narrow: the text sits low on the screen, under the pyramid
              className="flex min-h-[60vh] flex-col justify-center max-lg:motion-safe:min-h-[70svh] max-lg:motion-safe:justify-end max-lg:motion-safe:pb-10 max-lg:motion-reduce:min-h-0 max-lg:motion-reduce:pt-12"
            >
              <div data-service-body>
                <span className="font-mono text-sm text-accent">{pad(i + 1)}</span>
                <h3 className="mt-6 font-mono text-5xl font-bold tracking-tight max-lg:mt-3 max-lg:text-4xl max-md:text-3xl">{item.name}</h3>
                <p className="mt-6 max-w-[40ch] text-lead text-mute max-lg:mt-3">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
