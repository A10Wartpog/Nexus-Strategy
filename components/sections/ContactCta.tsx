import Link from "next/link";
import { contactCta } from "@/content/home";

export default function ContactCta() {
  return (
    <section id="contact" className="border-t border-line px-gutter py-section">
      <h2 data-reveal className="max-w-[18ch] font-mono text-title font-bold tracking-tight">
        {contactCta.title}
      </h2>
      <p data-reveal className="mt-8 max-w-[44ch] text-lead text-mute">
        {contactCta.text}
      </p>
      <div data-reveal className="mt-12">
        <Link
          href="/contact"
          className="inline-block bg-accent px-8 py-4 font-mono font-bold text-ink transition-colors hover:bg-paper"
        >
          {contactCta.button}
        </Link>
      </div>
    </section>
  );
}
