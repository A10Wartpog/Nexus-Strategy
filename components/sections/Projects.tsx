import { projects } from "@/content/home";

export default function Projects() {
  return (
    <section id="proiecte" className="bg-ink px-gutter py-section">
      <h2 className="font-mono text-title font-bold tracking-tight">{projects.title}</h2>
      <ul className="mt-16 grid grid-cols-3 gap-8">
        {projects.items.map((item) => (
          <li key={item.name} data-reveal>
            <div className="relative aspect-[4/5] overflow-hidden border border-dashed border-line bg-graphite">
              <div
                data-parallax
                className="absolute inset-0 grid place-items-center font-mono text-sm text-mute"
              >
                {projects.photo}
              </div>
            </div>
            <h3 className="mt-6 font-mono text-2xl font-bold">{item.name}</h3>
            <p className="mt-2 font-mono text-sm text-accent">{item.type}</p>
            <p className="mt-4 max-w-[36ch] text-mute">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
