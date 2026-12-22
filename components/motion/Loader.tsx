"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export const LOADER_DONE = "nexus:loader-done";

// The loader belongs to the first visit only; moving back home must not replay it
let seen = false;
export const loaderSeen = () => seen;
export const markLoaderSeen = () => {
  seen = true;
};

// Covers the page from the first server-rendered paint, then hands off to the hero intro.
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (seen) {
      // Set directly, not through GSAP, so no revert can bring it back
      if (root.current) root.current.style.display = "none";
      return;
    }
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const html = document.documentElement;
      // Native scroll is locked; the gutter stays reserved so the layout does not shift
      html.style.overflow = "hidden";
      html.style.scrollbarGutter = "stable";
      const unlock = () => {
        html.style.overflow = "";
        html.style.scrollbarGutter = "";
      };

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-loader-line]",
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.1 },
        0,
      )
        .fromTo(
          "[data-loader-bar]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.2, ease: "power2.inOut" },
          0.1,
        )
        .to("[data-loader-line]", { yPercent: -120, duration: 0.45, ease: "power3.in", stagger: 0.06 }, 1.35)
        .to("[data-loader-bar]", { opacity: 0, duration: 0.3 }, 1.35)
        .to("[data-loader]", { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, 1.55)
        // The hero intro starts while the panel is still lifting
        .add(() => window.dispatchEvent(new Event(LOADER_DONE)), 1.85)
        .add(() => {
          markLoaderSeen();
          gsap.set("[data-loader]", { display: "none" });
          unlock();
        });

      return unlock;
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={root}
      data-loader
      data-lenis-prevent
      aria-hidden="true"
      className="fixed inset-0 z-[100] grid place-items-center bg-ink"
    >
      <div className="w-fit">
        <p className="font-mono text-title leading-none font-extrabold tracking-tighter">
          <span className="block overflow-hidden pb-[0.15em]">
            <span data-loader-line className="block">
              Nexus
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.15em]">
            <span data-loader-line className="block">
              Strategy
            </span>
          </span>
        </p>
        <div className="mt-6 h-px w-full bg-line">
          <div data-loader-bar className="h-full origin-left bg-accent" />
        </div>
      </div>
    </div>
  );
}
