import { manifest } from "@/content/home";

export default function Manifest() {
  const words = manifest.split(" ");

  return (
    <section data-manifest data-snap className="px-gutter py-section">
      <p className="max-w-[30ch] font-mono text-title leading-tight font-medium tracking-tight text-pretty">
        {words.map((word, i) => (
          <span key={i}>
            <span data-manifest-word>{word}</span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </p>
    </section>
  );
}
