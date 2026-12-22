import { serviciiPage } from "@/content/servicii";

const { title, items } = serviciiPage.ways;

export default function Ways() {
  return (
    <section data-snap className="px-gutter py-section">
      <h2 data-page-reveal className="font-mono text-title font-bold tracking-tight">
        {title}
      </h2>
      <ul className="mt-20 space-y-20">
        {items.map((item) => (
          <li key={item.name} data-page-reveal className="grid grid-cols-12 items-baseline gap-8 max-lg:grid-cols-1 max-lg:gap-4">
            <h3 className="col-span-6 max-lg:col-span-full font-mono text-[length:clamp(1.75rem,3vw,3.5rem)] leading-tight font-bold tracking-tighter text-accent">
              {item.name}
            </h3>
            <p className="col-span-6 max-lg:col-span-full max-w-[42ch] text-lead text-pretty">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
