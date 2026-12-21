"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { attachSnap } from "./snap";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    // matchMedia also tears down and restores if the preference changes live
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false });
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
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
