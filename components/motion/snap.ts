import type Lenis from "lenis";

const IDLE = 180; // ms without wheel input before a gesture counts as finished
const REACH = 0.3; // viewport heights: how early a point ahead starts pulling
const OVERSHOOT = 0.15; // viewport heights: how far past an arriving scroll is corrected

// Scroll position that fits each [data-snap] element on screen. Uses layout offsets, so
// reveal transforms do not move the points.
function snapPoints(limit: number) {
  const header = document.querySelector("header")?.offsetHeight ?? 0;
  const room = window.innerHeight - header;

  // Visited pages stay in the document while hidden, so only rendered elements count
  const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-snap]")).filter(
    (element) => element.getClientRects().length > 0,
  );

  return elements.map((element) => {
    if (element.dataset.snap === "top") return 0;
    if (element.dataset.snap === "end") return limit;

    let top = 0;
    for (let el: HTMLElement | null = element; el; el = el.offsetParent as HTMLElement | null) {
      top += el.offsetTop;
    }
    const style = getComputedStyle(element);
    const paddingTop = parseFloat(style.paddingTop);
    const height = element.offsetHeight - paddingTop - parseFloat(style.paddingBottom);
    // Centred when it fits, otherwise its start sits just under the header
    const gap = Math.max(32, (room - height) / 2);
    return Math.min(limit, Math.max(0, Math.round(top + paddingTop - header - gap)));
  });
}

// Settles the scroll on a point you are heading into. A point you are leaving never pulls
// back, because it was not ahead of where the gesture started.
export function attachSnap(lenis: Lenis) {
  let timer: number | undefined;
  let start = 0;
  let direction = 0;

  const settle = () => {
    timer = undefined;
    const rest = lenis.targetScroll;
    const vh = window.innerHeight;
    let best: number | null = null;

    for (const point of snapPoints(lenis.limit)) {
      const ahead = (point - rest) * direction; // negative once scrolled past
      if ((point - start) * direction <= 2) continue;
      if (ahead > REACH * vh || ahead < -OVERSHOOT * vh) continue;
      if (best === null || Math.abs(point - rest) < Math.abs(best - rest)) best = point;
    }

    if (best !== null) lenis.scrollTo(best);
  };

  const off = lenis.on("virtual-scroll", ({ deltaY, event }) => {
    if (lenis.isStopped || event.type !== "wheel" || !deltaY || (event as WheelEvent).ctrlKey) return;
    if (timer === undefined || Math.sign(deltaY) !== direction) start = lenis.scroll;
    direction = Math.sign(deltaY);
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, IDLE);
  });

  return () => {
    off();
    window.clearTimeout(timer);
  };
}
