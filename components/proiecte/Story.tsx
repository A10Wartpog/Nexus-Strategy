"use client";

import { useEffect, useId, useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useNarrow } from "@/components/motion/media";
import { lockScroll } from "@/components/motion/SmoothScroll";
import ProjectCover from "@/components/ProjectCover";
import { proiectePage as page } from "@/content/proiecte";

gsap.registerPlugin(ScrollTrigger);

type Project = (typeof page.items)[number];

// Each client's name is set in its own voice
const WORDMARKS: Record<Project["slug"], string> = {
  "brutaria-alba": "font-sans text-[34cqw] font-black tracking-[-0.06em]",
  "volt-urban": "font-mono text-[19cqw] font-extrabold italic tracking-[-0.08em]",
  "casa-munte": "font-sans text-[17cqw] font-extralight uppercase tracking-[0.08em]",
};

const HEADING = "font-mono text-lg font-bold text-accent";
const BIG = "mt-6 max-w-[24ch] text-[clamp(1.75rem,3vw,3.5rem)] leading-[1.2] font-medium text-pretty";

// Makes everything except this element and its ancestors inert. Returns the undo.
function isolate(element: HTMLElement) {
  const silenced: HTMLElement[] = [];
  for (let el = element; el !== document.body && el.parentElement; el = el.parentElement) {
    for (const sibling of el.parentElement.children) {
      if (sibling !== el && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true;
        silenced.push(sibling);
      }
    }
  }
  return () => silenced.forEach((sibling) => (sibling.inert = false));
}

type Props = {
  index: number;
  threeD: boolean;
  onSlot: (element: HTMLDivElement | null) => void; // where the emblem sits beside the story
  onRead: (scrollTop: number) => void;
  opener: RefObject<HTMLElement | null>;
  root: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onNext: () => void;
};

export default function Story({ index, threeD, onSlot, onRead, opener, root, onClose, onNext }: Props) {
  const titleId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const project = page.items[index];
  const next = page.items[(index + 1) % page.items.length];
  // The emblem crosses to the other side from where it sits on the page
  const emblemRight = index % 2 === 0;
  // Phones and tablets have no side column: the emblem heads the article and scrolls with it
  const narrow = useNarrow();
  const cover = !threeD && (
    <div key={project.slug} className="relative size-full overflow-hidden bg-graphite">
      <ProjectCover motif={project.motif} />
    </div>
  );

  // Once per opening: hold the page still and take it out of reach
  useLayoutEffect(() => {
    const dialog = root.current;
    if (!dialog) return;
    const release = lockScroll();
    const restore = isolate(dialog);
    const returnTo = opener.current;
    closeButton.current?.focus({ preventScroll: true });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.inOut" });
    });

    return () => {
      mm.revert();
      restore();
      release();
      returnTo?.focus({ preventScroll: true });
    };
  }, [root, opener]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Once per project: blocks rise as they are read
  useLayoutEffect(() => {
    const container = scroller.current;
    if (!container) return;
    onRead(0);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const blocks = Array.from(container.querySelectorAll("[data-story-reveal]"));
      gsap.set(blocks, { y: 48, opacity: 0 });
      ScrollTrigger.batch(blocks, {
        scroller: container,
        start: "top 90%",
        once: true,
        onEnter: (items) =>
          gsap.to(items, {
            y: 0,
            opacity: 1,
            duration: 0.9,
            delay: 0.25,
            ease: "power3.out",
            stagger: 0.12,
          }),
      });
    });

    return () => mm.revert();
  }, [index, onRead]);

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      className={`fixed inset-0 z-[60] bg-ink max-lg:bg-[radial-gradient(circle_at_50%_30%,var(--color-plum),transparent_60vw)] ${
        emblemRight
          ? "bg-[radial-gradient(circle_at_78%_55%,var(--color-plum),transparent_21vw)]"
          : "bg-[radial-gradient(circle_at_22%_55%,var(--color-plum),transparent_21vw)]"
      }`}
    >
      <div className="absolute inset-x-0 top-0 flex h-20 items-center justify-between px-gutter font-mono text-sm max-md:text-xs">
        <p className="text-mute" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(page.items.length).padStart(2, "0")}
        </p>
        <div className="flex gap-10 max-lg:gap-4">
          <button type="button" onClick={onNext} className="cursor-pointer transition-colors hover:text-accent max-lg:min-h-11">
            {page.labels.next} →
          </button>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="btn-glow cursor-pointer px-6 py-3 font-bold max-lg:min-h-11 max-md:px-4"
          >
            {page.labels.close}
          </button>
        </div>
      </div>

      {/* The emblem's place beside the story; the 3D one is drawn on the shared canvas */}
      {!narrow && (
        <div
          ref={onSlot}
          aria-hidden="true"
          className={`pointer-events-none absolute top-28 bottom-12 w-[34%] ${
            emblemRight ? "right-[4%]" : "left-[4%]"
          }`}
        >
          {cover}
        </div>
      )}

      <div
        key={project.slug}
        ref={scroller}
        tabIndex={-1}
        onScroll={(event) => onRead(event.currentTarget.scrollTop)}
        className="absolute inset-x-0 top-20 bottom-0 overflow-y-auto overscroll-contain"
      >
        <article
          className={`w-[58%] px-gutter pb-24 max-lg:ml-0 max-lg:w-full ${emblemRight ? "" : "ml-[42%]"}`}
        >
          {narrow && (
            <div ref={onSlot} aria-hidden="true" className="pointer-events-none mt-4 h-[40svh]">
              {cover}
            </div>
          )}

          <section className="flex min-h-[calc(100svh-5rem)] flex-col justify-center pb-16 max-lg:min-h-0 max-lg:pt-12">
            <h2
              id={titleId}
              data-story-reveal
              className="font-mono text-[clamp(3rem,6vw,7.5rem)] leading-[1.02] font-extrabold tracking-tighter text-balance"
            >
              {project.name}
            </h2>
            <p data-story-reveal className="mt-6 font-mono text-accent">
              {project.type}
            </p>
            <div data-story-reveal className="mt-20">
              <h3 className={HEADING}>{page.labels.problem}</h3>
              <p className={BIG}>{project.problem}</p>
            </div>
          </section>

          <section data-story-reveal className="py-24">
            <h3 className={HEADING}>{page.labels.solution}</h3>
            <p className={BIG}>{project.solution}</p>
          </section>

          <section className="py-24">
            <h3 data-story-reveal className={HEADING}>
              {page.labels.results}
            </h3>
            <ul className="mt-10 space-y-20">
              {project.figures.map((figure) => (
                <li key={figure.label} data-story-reveal>
                  <p className="font-mono text-[clamp(5rem,10vw,12rem)] leading-none font-extrabold tracking-[-0.07em] whitespace-nowrap max-md:text-[min(17vw,5rem)]">
                    {figure.value}
                  </p>
                  <p className="mt-4 text-lead text-mute">{figure.label}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* The campaign pieces, set as printed posters */}
          <section className="grid grid-cols-2 gap-6 py-24">
            <div data-story-reveal className="@container col-span-2 bg-accent text-ink">
              <p
                className={`flex min-h-[72cqw] flex-col justify-center px-[7cqw] py-[9cqw] leading-[0.9] ${WORDMARKS[project.slug]}`}
              >
                {project.pieces.wordmark}
              </p>
            </div>
            <div data-story-reveal className="@container col-span-2 bg-plum">
              <p className="px-[7cqw] py-[12cqw] font-mono text-[11cqw] leading-[1.08] font-extrabold tracking-tighter text-balance">
                {project.pieces.slogan}
              </p>
            </div>
            {project.pieces.headlines.map((headline, i) => (
              <div
                key={headline}
                data-story-reveal
                className={`@container aspect-[3/4] ${i ? "bg-graphite text-accent" : "bg-paper text-ink"}`}
              >
                <p
                  className={`flex size-full flex-col p-[9cqw] font-mono text-[14cqw] leading-[1.05] font-extrabold tracking-tighter ${
                    i ? "justify-end" : "justify-start"
                  }`}
                >
                  {headline}
                </p>
              </div>
            ))}
          </section>

          <figure data-story-reveal className="py-28">
            <blockquote className="text-[clamp(2rem,3.6vw,4.25rem)] leading-[1.15] font-medium -indent-[0.45em] text-balance">
              {project.quote.text}
            </blockquote>
            <figcaption className="mt-10 font-mono text-accent">{project.quote.author}</figcaption>
          </figure>

          <div className="pt-12">
            <button type="button" onClick={onNext} className="group cursor-pointer text-left font-mono">
              <span className="block text-mute">{page.labels.next}</span>
              <span className="mt-4 block text-title font-bold tracking-tight transition-colors group-hover:text-accent group-focus-visible:text-accent">
                {next.name} →
              </span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
