"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { mountStage } from "@/components/three/stage";
import { serviciiPage } from "@/content/servicii";

import { createServiceScene, type Selection } from "./serviceScene";

const { items, labels } = serviciiPage;

const EASE = "duration-700 ease-in-out motion-reduce:transition-none";

// Four huge names beside the glass pyramid. Opening one pulls its layer out of the stack
// and shows its details in space that is always reserved, so nothing on the page moves.
export default function ServiceIndex() {
  const id = useId();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const details = useRef<HTMLDivElement>(null);
  const selection = useRef<Selection>({ open: null, hover: null });
  const apply = useRef<(() => void) | null>(null);

  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [unsupported, setUnsupported] = useState(false);

  useLayoutEffect(() => {
    const container = canvas.current;
    if (!container) return;
    const unmount = mountStage(
      container,
      (stage) => {
        const scene = createServiceScene(stage, () => selection.current);
        apply.current = scene.apply;
        return {
          ...scene,
          dispose: () => {
            apply.current = null;
            scene.dispose();
          },
        };
      },
      { fov: 30, onUnsupported: () => setUnsupported(true) },
    );
    return () => {
      unmount();
      // The page stays in the document while hidden, so it must come back closed
      setOpen(null);
      setHover(null);
    };
  }, []);

  useEffect(() => {
    selection.current = { open, hover };
    apply.current?.();
  }, [open, hover]);

  const close = (from: number) => {
    // Focus goes back to the name, unless the visitor has already moved elsewhere
    const active = document.activeElement;
    if (details.current?.contains(active) || active === document.body) {
      names.current[from]?.focus({ preventScroll: true });
    }
    setOpen(null);
  };

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const select = (i: number) => {
    if (open === i) return setOpen(null);
    setOpen(i);
    // Opened from a half-scrolled view: bring the whole screen in, so the details are seen
    const box = details.current?.getBoundingClientRect();
    if (box && box.bottom > window.innerHeight) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={section}
      data-snap
      className="relative flex min-h-svh flex-col justify-center px-gutter pt-24 pb-8 [--name:min(4.8vw,8.6vh)]"
    >
      <div
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 bottom-0 left-[calc(var(--spacing-gutter)+var(--name)*9.9)] mix-blend-screen"
      />

      {/* Without the 3D the details take the free half beside the names */}
      <div
        data-page-reveal
        className={`relative flex gap-8 motion-reduce:flex-row motion-reduce:items-center motion-reduce:gap-16 ${
          unsupported ? "flex-row items-center gap-16" : "flex-col"
        }`}
      >
        <ul className="w-[calc(var(--name)*9.9)] shrink-0">
          {items.map((item, i) => {
            const active = open === i;
            const back = open !== null && !active;
            return (
              <li key={item.name}>
                <button
                  ref={(node) => {
                    names.current[i] = node;
                  }}
                  type="button"
                  aria-expanded={active}
                  aria-controls={`${id}-${i}`}
                  onClick={() => select(i)}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(":focus-visible")) setHover(i);
                  }}
                  onBlur={() => setHover(null)}
                  className="block w-fit cursor-pointer py-[0.18em] text-left font-mono text-[length:var(--name)] leading-[1.1] font-extrabold tracking-tighter whitespace-nowrap"
                >
                  <span
                    className={`inline-block origin-left transition-[translate,scale,opacity,color] ${EASE} ${
                      active ? "text-accent" : hover === i ? "translate-x-3 text-accent" : ""
                    } ${back ? `scale-[0.82] ${hover === i ? "opacity-90" : "opacity-35"}` : ""}`}
                  >
                    {item.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div ref={details} className="grid w-[calc(var(--name)*9.9)] min-w-0">
          {items.map((item, i) => {
            const active = open === i;
            return (
              <div
                key={item.name}
                id={`${id}-${i}`}
                role="region"
                aria-label={item.name}
                className={`col-start-1 row-start-1 text-[length:clamp(0.9375rem,1.15vw,1.25rem)] leading-normal transition-[translate,opacity,visibility] ${EASE} ${
                  active ? "visible delay-300" : "invisible translate-y-4 opacity-0 duration-300"
                }`}
              >
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h2 className="font-mono text-[0.85em] text-accent">{labels.when}</h2>
                    {item.when.map((line) => (
                      <p key={line} className="mt-3 text-pretty">
                        {line}
                      </p>
                    ))}
                  </div>
                  <div>
                    <h2 className="font-mono text-[0.85em] text-accent">{labels.get}</h2>
                    <ul className="mt-3 space-y-1.5">
                      {item.get.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => close(i)}
                  className="btn-glow mt-6 cursor-pointer px-5 py-2.5 font-mono text-[0.85em] font-bold"
                >
                  {labels.close}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
