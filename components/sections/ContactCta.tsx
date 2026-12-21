import Link from "next/link";
import { contactCta } from "@/content/home";

export default function ContactCta() {
  return (
    <section id="contact" data-snap="end" className="px-gutter py-section">
      <h2 data-reveal className="max-w-[18ch] font-mono text-title font-bold tracking-tight">
        {contactCta.title}
      </h2>
      <p data-reveal className="mt-8 max-w-[44ch] text-lead text-mute">
        {contactCta.text}
      </p>
      <div data-reveal className="mt-12">
        <Link
          href="/contact"
          data-closing-target
          className="btn-glow inline-block px-8 py-4 font-mono font-bold"
        >
          {contactCta.button}
        </Link>
      </div>
    </section>
  );
}
