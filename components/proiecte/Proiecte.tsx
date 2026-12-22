"use client";

import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";

import ProjectCover from "@/components/ProjectCover";
import { mountStage } from "@/components/three/stage";
import { proiectePage as page } from "@/content/proiecte";

import { createEmblemView, emblemScene } from "./emblemScene";
import Story from "./Story";

const KINDS = page.items.map((item) => item.motif);

// Left, right, left, each at its own size
const LAYOUT = [
  {
    slot: "col-start-1 col-span-6 row-start-1 h-[82svh] max-h-[60rem]",
    text: "col-start-8 col-span-5 row-start-1",
  },
  {
    slot: "col-start-8 col-span-5 row-start-1 h-[60svh] max-h-[44rem]",
    text: "col-start-2 col-span-5 row-start-1",
  },
  {
    slot: "col-start-1 col-span-7 row-start-1 h-[72svh] max-h-[52rem]",
    text: "col-start-9 col-span-4 row-start-1",
  },
];

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const query = matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export default function Proiecte() {
  const [open, setOpen] = useState<number | null>(null);
  const [unsupported, setUnsupported] = useState(false);
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(REDUCED).matches,
    () => false,
  );
  const threeD = !reduced && !unsupported;

  const canvas = useRef<HTMLDivElement>(null);
  const view = useRef(createEmblemView(page.items.length));
  const opener = useRef<HTMLElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const container = canvas.current;
    if (!container || unsupported) return;
    return mountStage(container, (stage) => emblemScene(stage, view.current, KINDS), {
      fov: 22,
      onUnsupported: () => setUnsupported(true),
    });
  }, [unsupported]);

  // Visited pages stay in the document while hidden: come back to a closed story
  useLayoutEffect(() => {
    const shared = view.current;
    return () => {
      shared.items.forEach((item) => {
        gsap.killTweensOf(item);
        Object.assign(item, { mix: 0, show: 1, lean: 0, box: null });
      });
      closing.current = false;
      setOpen(null);
    };
  }, []);

  const setStorySlot = useCallback((element: HTMLDivElement | null) => {
    view.current.story = element;
  }, []);
  const setStoryScroll = useCallback((top: number) => {
    view.current.storyScroll = top;
  }, []);

  const move = (i: number, values: { mix?: number; show?: number }, duration: number, delay = 0) => {
    const item = view.current.items[i];
    if (reduced) Object.assign(item, values);
    else gsap.to(item, { ...values, duration, delay, ease: "power3.inOut", overwrite: "auto" });
  };

  const openStory = (i: number) => {
    if (open !== null) return;
    opener.current = buttons.current[i];
    view.current.active = i;
    view.current.items.forEach((_, other) => {
      if (other === i) move(i, { mix: 1, show: 1 }, 1.2);
      else move(other, { show: 0 }, 0.35);
    });
    setOpen(i);
  };

  const closeStory = useCallback(() => {
    if (open === null || closing.current) return;
    const done = () => {
      closing.current = false;
      setOpen(null);
    };
    const shared = view.current;
    // Emblems passed over with "next" are still hidden in the story: send them home
    shared.items.forEach((item, i) => {
      if (i !== open) item.mix = 0;
    });
    if (reduced) {
      shared.items.forEach((item) => Object.assign(item, { mix: 0, show: 1 }));
      done();
      return;
    }
    closing.current = true;
    shared.items.forEach((item, i) => {
      gsap.to(item, {
        ...(i === open ? { mix: 0 } : { show: 1 }),
        duration: i === open ? 1.1 : 0.6,
        delay: i === open ? 0 : 0.5,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    });
    gsap.to(dialog.current, { opacity: 0, duration: 0.55, ease: "power2.inOut", onComplete: done });
  }, [open, reduced]);

  const nextStory = () => {
    if (open === null || closing.current) return;
    const next = (open + 1) % page.items.length;
    const items = view.current.items;
    gsap.killTweensOf([items[open], items[next]]);
    // The old one shrinks away where it is, then the new one grows in on its own side
    view.current.active = next;
    Object.assign(items[next], { mix: 1, show: 0 });
    move(open, { show: 0 }, 0.45);
    move(next, { show: 1 }, 0.9, 0.35);
    setOpen(next);
  };

  const lean = (i: number, value: number) => {
    if (!reduced) gsap.to(view.current.items[i], { lean: value, duration: 1.1, ease: "power2.inOut" });
  };

  return (
    <>
      <ul className="px-gutter">
        {page.items.map((item, i) => (
          <li
            key={item.slug}
            data-snap
            onClick={() => openStory(i)}
            onPointerEnter={() => lean(i, 1)}
            onPointerLeave={() => lean(i, 0)}
            className="group grid cursor-pointer grid-cols-12 items-center gap-x-8 py-[9svh] max-lg:flex max-lg:flex-col max-lg:items-stretch max-lg:gap-y-8 max-lg:py-[6svh]"
          >
            <div
              ref={(element) => {
                view.current.slots[i] = element;
              }}
              className={`relative max-lg:h-[46svh] ${LAYOUT[i].slot}`}
            >
              {!threeD && (
                <div className="absolute inset-y-0 left-1/2 aspect-[4/5] max-w-full -translate-x-1/2 overflow-hidden bg-graphite">
                  <ProjectCover motif={item.motif} />
                </div>
              )}
            </div>
            <div data-page-reveal className={LAYOUT[i].text}>
              <h2 className="font-mono text-[clamp(2.75rem,5.4vw,6.5rem)] leading-[1.02] font-extrabold tracking-tighter">
                {item.name}
              </h2>
              <p className="mt-6 font-mono text-accent">{item.type}</p>
              <p className="mt-6 max-w-[34ch] text-lead text-pretty text-mute">{item.text}</p>
              <p className="mt-8 max-w-[34ch] font-mono">{item.result}</p>
              <button
                ref={(element) => {
                  buttons.current[i] = element;
                }}
                type="button"
                aria-haspopup="dialog"
                onFocus={() => lean(i, 1)}
                onBlur={() => lean(i, 0)}
                className="btn-glow mt-10 cursor-pointer px-8 py-4 font-mono font-bold"
              >
                {page.labels.open}
                <span className="sr-only">: {item.name}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* One canvas for all three emblems. It rises above the story while one is open; on narrow
          screens it is then cut off under the story's top bar, where the emblem scrolls away. */}
      <div
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 mix-blend-screen max-lg:h-lvh ${
          open === null ? "z-10" : "z-[61] max-lg:[clip-path:inset(5rem_0_0_0)]"
        }`}
      />

      {open !== null && (
        <Story
          index={open}
          threeD={threeD}
          onSlot={setStorySlot}
          onRead={setStoryScroll}
          opener={opener}
          root={dialog}
          onClose={closeStory}
          onNext={nextStory}
        />
      )}
    </>
  );
}
