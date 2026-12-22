import TitleLink from "@/components/page/TitleLink";
import { services } from "@/content/home";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Services() {
  return (
    <section id="servicii" className="relative isolate px-gutter py-section">
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-5">
          <div className="sticky top-32">
            <h2 className="font-mono text-title font-bold tracking-tight">
              <TitleLink href="/servicii">{services.title}</TitleLink>
            </h2>
            <p
              aria-hidden="true"
              data-services-count
              className="mt-10 font-mono text-lead text-accent motion-reduce:hidden"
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
              className="flex min-h-[60vh] flex-col justify-center"
            >
              <div data-service-body>
                <span className="font-mono text-sm text-accent">{pad(i + 1)}</span>
                <h3 className="mt-6 font-mono text-5xl font-bold tracking-tight">{item.name}</h3>
                <p className="mt-6 max-w-[40ch] text-lead text-mute">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
