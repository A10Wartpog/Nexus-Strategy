"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { attachSnap } from "./snap";

gsap.registerPlugin(ScrollTrigger);

let active: Lenis | null = null;

// Panels can overlap (menu and page transition), so the page unfreezes with the last release
let locks = 0;
let unfrozen = { overflow: "", scrollbarGutter: "" };

// Freezes page scrolling, e.g. under a full-screen panel. Returns the release.
export function lockScroll() {
  const html = document.documentElement;
  if (locks++ === 0) {
    const { overflow, scrollbarGutter } = html.style;
    unfrozen = { overflow, scrollbarGutter };
    // The gutter stays reserved so the layout does not shift
    html.style.overflow = "hidden";
    html.style.scrollbarGutter = "stable";
  }
  active?.stop();
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    if (--locks > 0) return;
    Object.assign(html.style, unfrozen);
    active?.start();
  };
}

// Brings Lenis in line after a route change, optionally jumping to a position
export function syncScroll(top?: number) {
  if (top !== undefined) window.scrollTo({ top, behavior: "instant" });
  // Restarting makes Lenis forget any scroll still in flight
  active?.stop();
  if (!locks) active?.start();
  active?.resize();
}

export default function SmoothScroll() {
  useEffect(() => {
    // matchMedia also tears down and restores if the preference changes live
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false });
      active = lenis;
      const raf = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      const detachSnap = attachSnap(lenis);

      // Capture phase, so this runs before the Next <Link> handler
      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest("a");
        if (!link?.hash || link.target === "_blank") return;
        if (link.origin !== location.origin || link.pathname !== location.pathname) return;
        const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        if (!target) return;
        event.preventDefault();
        // Lenis honours the target's scroll-margin-top, which clears the fixed header
        lenis.scrollTo(target);
        history.pushState(null, "", link.hash);
      };
      document.addEventListener("click", onClick, true);

      return () => {
        document.removeEventListener("click", onClick, true);
        detachSnap();
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33); // GSAP defaults
        lenis.destroy();
        active = null;
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
