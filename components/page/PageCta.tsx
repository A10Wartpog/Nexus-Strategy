import Link from "next/link";
import CtaWaves, { type Theme } from "@/components/page/CtaWaves";
import { contactCta } from "@/content/home";

type Props = { title: string; text: string; theme: Theme };

// Closing block of a sub page: its own line, the same button as the home page, and the
// closing waves arriving at it in a way that fits the page.
export default function PageCta({ title, text, theme }: Props) {
  return (
    <section data-snap="end" className="relative isolate overflow-hidden border-t border-line px-gutter py-section max-lg:pb-44">
      <CtaWaves theme={theme} />
      <h2 data-page-reveal className="max-w-[18ch] font-mono text-title font-bold tracking-tight">
        {title}
      </h2>
      <p data-page-reveal className="mt-8 max-w-[44ch] text-lead text-mute">
        {text}
      </p>
      <div data-page-reveal className="mt-12">
        <Link href="/contact" data-closing-end className="btn-glow inline-block px-8 py-4 font-mono font-bold">
          {contactCta.button}
        </Link>
      </div>
    </section>
  );
}
