import type { Metadata } from "next";
import FiberNetwork from "@/components/FiberNetwork";
import ContactForm from "@/components/contact/ContactForm";
import { contact, site } from "@/content/home";

export const metadata: Metadata = {
  title: contact.meta,
  description: site.description,
};

const MAP_LINK = "https://www.openstreetmap.org/?mlat=45.4167&mlon=23.3667#map=15/45.4167/23.3667";
const MAP_EMBED =
  "https://www.openstreetmap.org/export/embed.html?bbox=23.350%2C45.408%2C23.384%2C45.425&layer=mapnik&marker=45.4167%2C23.3667";

export default function ContactPage() {
  return (
    <>
      <section className="relative isolate min-h-svh overflow-hidden bg-[radial-gradient(ellipse_at_70%_35%,var(--color-plum),transparent_70%)] px-gutter pt-40 pb-section max-md:pt-28">
        <FiberNetwork className="absolute inset-0 -z-10 size-full text-accent" />
        <div className="grid grid-cols-[1fr_1.2fr] items-start gap-16 max-lg:grid-cols-1 max-lg:gap-12">
          <div>
            <h1 className="font-mono text-[calc(var(--text-title)*1.5)] leading-[1] font-extrabold tracking-tighter">
              {contact.title}
            </h1>
            <p className="mt-8 max-w-[38ch] text-lead text-pretty">{contact.lead}</p>
            <h2 className="mt-10 font-mono text-lead font-bold">{contact.next.title}</h2>
            <ol className="mt-4 space-y-3">
              {contact.next.steps.map((step, i) => (
                <li key={step.name} className="grid grid-cols-[2rem_1fr] border-t border-line pt-3">
                  <span aria-hidden="true" className="font-mono text-sm text-accent">
                    {i + 1}
                  </span>
                  <p className="text-pretty text-mute">
                    <strong className="font-mono text-paper">{step.name}</strong> {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <ContactForm />
        </div>
      </section>

      <section className="grid grid-cols-[1fr_2fr] items-center gap-16 border-t border-line px-gutter py-section max-lg:grid-cols-1 max-lg:gap-10">
        <div>
          <h2 className="font-mono text-title leading-[1.05] font-bold tracking-tight">
            {contact.map.title}
          </h2>
          <p className="mt-8 max-w-[34ch] text-mute">{contact.map.text}</p>
          <a
            href={MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-block font-mono text-accent underline underline-offset-4 hover:text-paper max-lg:py-3"
          >
            {contact.map.link}
          </a>
        </div>
        {/* Fixed aspect ratio reserves the space, so tiles loading cannot shift the layout.
            On touch screens below 1024px the map ignores touch, so a swipe scrolls the page. */}
        <div className="relative aspect-video overflow-hidden border border-line bg-graphite max-md:aspect-[4/3]">
          <iframe
            src={MAP_EMBED}
            title={contact.map.frame}
            loading="lazy"
            className="absolute inset-0 size-full border-0 [filter:invert(1)_hue-rotate(180deg)_grayscale(0.6)_brightness(0.85)_contrast(1.1)] max-lg:pointer-coarse:pointer-events-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-accent/10" />
        </div>
      </section>
    </>
  );
}
