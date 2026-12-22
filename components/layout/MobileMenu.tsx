"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useNarrow } from "@/components/motion/media";
import { lockScroll } from "@/components/motion/SmoothScroll";
import { menu, nav } from "@/content/home";

// Phones and tablets: a text button that opens the nav as a panel under the header bar.
export default function MobileMenu() {
  const pathname = usePathname();
  const narrow = useNarrow();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [shownOn, setShownOn] = useState(pathname);

  // Closes on a route change (the page transition already covers it by then) and at 1024px
  if (shownOn !== pathname) {
    setShownOn(pathname);
    setOpen(false);
  } else if (open && !narrow) {
    setOpen(false);
  }

  // Layout effect, so `main` is usable again before the router moves focus to a new page
  useLayoutEffect(() => {
    if (!open) return;
    const main = document.querySelector("main");
    const unlock = lockScroll();
    if (main) main.inert = true;
    return () => {
      if (main) main.inert = false;
      unlock();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      button.current?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // A link to the current page (the logo included) changes no route, so close by hand
    const header = button.current?.closest("header");
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (link && link.pathname === location.pathname) close();
    };
    document.addEventListener("keydown", onKeyDown);
    header?.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      header?.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="-mr-2 min-h-11 min-w-11 px-2 lg:hidden"
      >
        {open ? menu.close : menu.open}
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        data-lenis-prevent
        className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain bg-ink px-gutter py-8 lg:hidden"
      >
        <nav aria-label="Navigare principală">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === pathname ? "page" : undefined}
              className="block border-b border-line py-5 text-title leading-tight font-bold tracking-tight aria-[current=page]:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
