"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Initial hidden states live in globals.css, so nothing flashes before hydration.
export default function HomeScenes() {
  // Layout effect: the pin must be reverted before React removes the pinned node
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({ defaults: { ease: "power3.out", duration: 1 } })
        .fromTo("[data-hero-waves] svg", { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0)
        .fromTo(
          "[data-hero-line]",
          { yPercent: 120, opacity: 0 },
          { yPercent: 0, opacity: 1, stagger: 0.12 },
          0.15,
        )
        .fromTo("[data-hero-fade]", { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1 }, 0.6);

      // Scrubbed tweens target wrappers, so they never fight the intro
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-hero]",
            start: "top top",
            end: "+=70%",
            pin: true,
            scrub: true,
          },
        })
        .to('[data-hero-drift="left"]', { xPercent: -10 }, 0)
        .to('[data-hero-drift="right"]', { xPercent: 14 }, 0)
        .to("[data-hero-title]", { scale: 0.9, transformOrigin: "left center" }, 0)
        .to("[data-hero-waves]", { yPercent: -18, opacity: 0 }, 0)
        .to("[data-hero-exit]", { opacity: 0, y: -32, duration: 0.6 }, 0);

      ScrollTrigger.batch("[data-reveal]", {
        start: "top 85%",
        once: true,
        onEnter: (items) =>
          gsap.fromTo(
            items,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.1 },
          ),
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((layer) => {
        gsap.fromTo(
          layer,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: layer.parentElement, scrub: true },
          },
        );
      });

      // The browser jumped to the hash before the pin spacer existed, so jump again
      const hash = decodeURIComponent(location.hash.slice(1));
      if (hash) {
        ScrollTrigger.refresh();
        document.getElementById(hash)?.scrollIntoView();
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
