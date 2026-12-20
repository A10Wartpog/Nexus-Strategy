import { manifest } from "@/content/home";

export default function Manifest() {
  return (
    <section className="px-gutter py-section">
      <p
        data-reveal
        className="max-w-[30ch] font-mono text-title leading-tight font-medium tracking-tight text-pretty"
      >
        {manifest}
      </p>
    </section>
  );
}
