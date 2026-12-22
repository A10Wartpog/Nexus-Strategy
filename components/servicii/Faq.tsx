"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

import { serviciiPage } from "@/content/servicii";

const { title, items } = serviciiPage.faq;
const longest = items.reduce((a, b) => (b.a.length > a.a.length ? b : a)).a;

const QUESTION = "flex w-full items-center justify-between gap-8 py-5 text-left font-mono text-lead font-bold max-lg:gap-4";
const ANSWER = "max-w-[52ch] pb-6 text-lead text-pretty text-mute";

// One answer open at a time. The list always reserves room for the longest one, so the
// rest of the page never moves; the questions below slide into place with transforms only.
export default function Faq() {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const before = useRef<number[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const rows = () => Array.from(list.current?.children ?? []) as HTMLElement[];

  const toggle = (i: number) => {
    before.current = rows().map((row) => row.getBoundingClientRect().top);
    setOpen(open === i ? null : i);
  };

  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rows().forEach((row, i) => {
      gsap.set(row, { y: 0 });
      const delta = from[i] - row.getBoundingClientRect().top;
      if (delta) {
        gsap.fromTo(row, { y: delta }, { y: 0, duration: 0.6, ease: "power2.inOut" });
      }
    });
  }, [open]);

  // Visited pages stay in the document while hidden, so this one comes back closed
  useLayoutEffect(() => {
    const element = list.current;
    return () => {
      gsap.set(element?.children ?? [], { clearProps: "transform" });
      setOpen(null);
    };
  }, []);

  return (
    <section data-snap className="grid grid-cols-12 content-start gap-8 px-gutter py-section max-lg:grid-cols-1">
      <h2 data-page-reveal className="col-span-5 max-lg:col-span-full font-mono text-title font-bold tracking-tight">
        {title}
      </h2>
      <div data-page-reveal className="col-span-7 max-lg:col-span-full grid">
        <ul ref={list} className="col-start-1 row-start-1">
          {items.map((item, i) => {
            const active = open === i;
            return (
              <li key={item.q}>
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    aria-expanded={active}
                    aria-controls={`${id}-a${i}`}
                    onClick={() => toggle(i)}
                    className={`${QUESTION} cursor-pointer transition-colors hover:text-accent ${active ? "text-accent" : ""}`}
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`text-accent transition-[rotate] duration-500 ease-in-out motion-reduce:transition-none ${active ? "rotate-45" : ""}`}
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  className={
                    active
                      ? "transition-[opacity,translate] delay-150 duration-500 ease-out motion-reduce:transition-none starting:-translate-y-2 starting:opacity-0"
                      : "hidden"
                  }
                >
                  <p className={ANSWER}>{item.a}</p>
                </div>
              </li>
            );
          })}
        </ul>
        {/* Holds the height of the list with its longest answer open */}
        <div aria-hidden="true" className="invisible col-start-1 row-start-1">
          {items.map((item) => (
            <p key={item.q} className={QUESTION}>
              {item.q}
              {/* Narrow screens wrap the questions, so the copy needs the sign's width too */}
              <span className="hidden max-lg:inline">+</span>
            </p>
          ))}
          <p className={ANSWER}>{longest}</p>
        </div>
      </div>
    </section>
  );
}
