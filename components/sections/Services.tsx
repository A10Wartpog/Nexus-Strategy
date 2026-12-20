import { services } from "@/content/home";

export default function Services() {
  return (
    <section id="servicii" className="bg-ink px-gutter py-section">
      <h2 className="font-mono text-title font-bold tracking-tight">{services.title}</h2>
      <ul className="mt-16 border-b border-line">
        {services.items.map((item) => (
          <li
            key={item.name}
            data-reveal
            className="grid grid-cols-2 items-baseline gap-16 border-t border-line py-10"
          >
            <h3 className="font-mono text-3xl font-medium">{item.name}</h3>
            <p className="max-w-[45ch] text-lead text-mute">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
