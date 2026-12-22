import TitleLink from "@/components/page/TitleLink";
import ProjectCover from "@/components/ProjectCover";
import { projects } from "@/content/home";

export default function Projects() {
  return (
    <section id="proiecte" data-snap className="bg-ink px-gutter py-section">
      <h2 className="font-mono text-title font-bold tracking-tight">
        <TitleLink href="/proiecte">{projects.title}</TitleLink>
      </h2>
      <ul className="mt-16 grid grid-cols-3 gap-8 max-md:grid-cols-1 max-md:gap-14">
        {projects.items.map((item) => (
          <li key={item.name} data-reveal>
            <div
              data-cover
              className="relative aspect-[4/5] overflow-hidden border border-line bg-graphite"
            >
              <ProjectCover motif={item.motif} />
            </div>
            <h3 className="mt-6 font-mono text-2xl font-bold">{item.name}</h3>
            <p className="mt-2 font-mono text-sm text-accent">{item.type}</p>
            <p className="mt-4 max-w-[36ch] text-mute">{item.text}</p>
            <p className="mt-6 max-w-[36ch] border-t border-line pt-4 font-mono text-sm">
              {item.result}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
