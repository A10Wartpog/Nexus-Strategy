import { projects } from "@/content/home";

export default function Projects() {
  return (
    <section id="proiecte" className="bg-ink px-gutter py-section">
      <h2 className="font-mono text-title font-bold tracking-tight">{projects.title}</h2>
      <ul className="mt-16 grid grid-cols-3 gap-8">
        {projects.items.map((item) => (
          <li key={item.name}>
            <div className="grid aspect-[4/5] place-items-center border border-dashed border-line font-mono text-sm text-mute">
              {projects.photo}
            </div>
            <h3 className="mt-6 font-mono text-2xl font-bold">{item.name}</h3>
            <p className="mt-2 font-mono text-sm text-lime">{item.type}</p>
            <p className="mt-4 max-w-[36ch] text-mute">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
