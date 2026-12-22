"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { LOADER_DONE, loaderSeen } from "./Loader";
import { NARROW } from "./media";
import { isCovered, PAGE_REVEALED } from "./PageTransition";

gsap.registerPlugin(ScrollTrigger);

// Initial hidden states live in globals.css, so nothing flashes before hydration.
export default function HomeScenes() {
  // Layout effect: the pin must be reverted before React removes the pinned node
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    let jumped = false;
    const conditions = { motion: "(prefers-reduced-motion: no-preference)", narrow: NARROW };

    // Rebuilt when either condition changes
    mm.add(conditions, (context) => {
      const { motion, narrow } = context.conditions as Record<keyof typeof conditions, boolean>;
      if (!motion) return;

      // Wait for the loader if it is still covering the page
      const loader = document.querySelector<HTMLElement>("[data-loader]");
      const loading = !loaderSeen() && !!loader && getComputedStyle(loader).display !== "none";
      // Coming back from another page, wait for the transition panel instead
      const waitFor = loading ? LOADER_DONE : isCovered() ? PAGE_REVEALED : null;

      const intro = gsap
        .timeline({ paused: waitFor !== null, defaults: { ease: "power3.out", duration: 1 } })
        .fromTo("[data-hero-waves] svg", { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0)
        .fromTo(
          "[data-hero-line]",
          { yPercent: 120, opacity: 0 },
          { yPercent: 0, opacity: 1, stagger: 0.12 },
          0.15,
        )
        .fromTo("[data-hero-fade]", { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1 }, 0.6);

      const start = () => intro.play();
      if (waitFor) window.addEventListener(waitFor, start, { once: true });

      // Scrubbed tweens target wrappers, so they never fight the intro
      gsap
        .timeline({
          defaults: { ease: "none" },
          // Pinning jitters under native touch scrolling, so narrow screens drift on the way out
          scrollTrigger: {
            trigger: "[data-hero]",
            start: narrow ? "clamp(bottom bottom)" : "top top",
            end: narrow ? "bottom top" : "+=70%",
            pin: !narrow,
            scrub: true,
          },
        })
        .to('[data-hero-drift="left"]', { xPercent: -10 }, 0)
        .to('[data-hero-drift="right"]', { xPercent: 14 }, 0)
        .to("[data-hero-title]", { scale: 0.9, transformOrigin: "left center" }, 0)
        .to("[data-hero-waves]", { yPercent: -18, opacity: 0 }, 0)
        .to("[data-hero-exit]", { opacity: 0, y: -32, duration: 0.6 }, 0);

      // Manifest: words light up one by one as the section scrolls through. Opacity only.
      gsap.to("[data-manifest-word]", {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: {
          trigger: "[data-manifest]",
          start: "top 80%",
          end: "center center", // fully lit where the scroll snaps
          scrub: true,
        },
      });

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

      // Services: the active item stays bright and drives the counter. Opacity only, no layout shift.
      const services = gsap.utils.toArray<HTMLElement>("[data-service]");
      const counter = document.querySelector<HTMLElement>("[data-services-count]");
      const total = String(services.length).padStart(2, "0");
      services.forEach((service, i) => {
        const body = service.querySelector("[data-service-body]");
        // Narrow: each text is full strength until it scrolls up to the pyramid's foot
        if (narrow) {
          gsap.fromTo(
            body,
            { opacity: 1 },
            {
              opacity: 0,
              ease: "none",
              // Timed by the text itself, not its much taller list item
              scrollTrigger: { trigger: body, start: "top 54%", end: "top 44%", scrub: true },
            },
          );
        } else gsap.set(body, { opacity: i === 0 ? 1 : 0.35 });
        ScrollTrigger.create({
          trigger: service,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            if (!narrow) {
              gsap.to(body, { opacity: self.isActive ? 1 : 0.35, duration: 0.4, overwrite: true });
            }
            if (self.isActive && counter) {
              counter.textContent = `${String(i + 1).padStart(2, "0")} / ${total}`;
            }
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-cover]").forEach((cover) => {
        gsap.to(cover.querySelectorAll("path"), {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: "power2.out",
          stagger: 0.05,
          scrollTrigger: { trigger: cover, start: "top 80%", once: true },
        });
      });

      // The browser jumped to the hash before the pin spacer existed, so jump again
      const hash = decodeURIComponent(location.hash.slice(1));
      if (hash && !jumped) {
        jumped = true;
        ScrollTrigger.refresh();
        document.getElementById(hash)?.scrollIntoView();
      }

      return () => {
        if (waitFor) window.removeEventListener(waitFor, start);
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
