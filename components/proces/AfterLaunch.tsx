import { procesPage as page } from "@/content/proces";

export default function AfterLaunch() {
  return (
    <section data-snap className="px-gutter py-section">
      <h2 data-page-reveal className="font-mono text-title font-bold tracking-tight">
        {page.after.title}
      </h2>
      <ul className="mt-20 grid grid-cols-3 gap-12 max-lg:grid-cols-1">
        {page.after.items.map((item) => (
          <li key={item.name} data-page-reveal>
            <h3 className="font-mono text-[calc(var(--text-title)*0.6)] leading-tight font-bold tracking-tight text-accent">
              {item.name}
            </h3>
            <p className="mt-6 max-w-[30ch] text-lead text-pretty text-mute">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
