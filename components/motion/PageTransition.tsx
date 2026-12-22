"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { markLoaderSeen } from "./Loader";
import { lockScroll, syncScroll } from "./SmoothScroll";

export const PAGE_REVEALED = "nexus:page-revealed";

const COVER = 0.35;
const LIFT = 0.45;
const FAILSAFE = 4000; // ms: the panel lifts even if the new page never arrives

let covered = false;
// True while the panel hides the page, so intros know to wait for PAGE_REVEALED
export const isCovered = () => covered;

// A violet panel rises over the page, the route changes underneath, and it lifts away.
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const arrive = useRef<(() => void) | null>(null);
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    // The home loader only belongs to a visit that starts on the home page
    if (location.pathname !== "/") markLoaderSeen();
  }, []);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let busy = false;
      let timer: number | undefined;
      let unlock: (() => void) | null = null;

      // Fetch the 3D library while the browser is idle, so a page change does not wait for it
      const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 2000));
      const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
      const warm = idle(() => {
        void import("three");
        void import("three/examples/jsm/environments/RoomEnvironment.js");
        void import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
      });

      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest("a");
        if (!link?.href || link.target === "_blank" || link.hasAttribute("download")) return;
        if (link.origin !== location.origin || link.pathname === location.pathname) return;
        event.preventDefault();
        if (busy) return;
        busy = true;
        covered = true;
        unlock = lockScroll();

        const href = link.pathname + link.search + link.hash;
        const top = link.hash ? undefined : 0;

        const lift = () => {
          window.clearTimeout(timer);
          arrive.current = null;
          unlock?.();
          unlock = null;
          syncScroll(top);
          ScrollTrigger.refresh();
          covered = false;
          window.dispatchEvent(new Event(PAGE_REVEALED));
          gsap.to(element, {
            yPercent: -100,
            duration: LIFT,
            ease: "power4.inOut",
            onComplete: () => {
              gsap.set(element, { visibility: "hidden" });
              busy = false;
            },
          });
        };

        gsap.fromTo(
          element,
          { yPercent: 100, visibility: "visible" },
          {
            yPercent: 0,
            duration: COVER,
            ease: "power4.inOut",
            onComplete: () => {
              arrive.current = lift;
              timer = window.setTimeout(lift, FAILSAFE);
              router.push(href);
            },
          },
        );
      };
      // Capture phase, so this runs before the Next <Link> handler
      document.addEventListener("click", onClick, true);

      return () => {
        document.removeEventListener("click", onClick, true);
        cancelIdle(warm);
        window.clearTimeout(timer);
        arrive.current = null;
        unlock?.();
        covered = false;
        gsap.killTweensOf(element);
        gsap.set(element, { visibility: "hidden" });
      };
    });

    return () => mm.revert();
  }, [router]);

  // Runs once the new route is on screen
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    // Two frames, so the new page has laid out and created its triggers
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (arrive.current) {
          arrive.current();
        } else {
          // Back and Forward: no panel, just bring Lenis and the triggers up to date
          syncScroll();
          ScrollTrigger.refresh();
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div
      ref={panel}
      data-lenis-prevent
      aria-hidden="true"
      className="invisible fixed inset-0 z-[90] bg-[color-mix(in_srgb,var(--color-accent)_40%,var(--color-ink))]"
    />
  );
}
