import Link from "next/link";
import type { ReactNode } from "react";

// A section title that leads to its own page. It looks like plain text until hovered;
// the arrow is absolutely placed, so showing it moves nothing. Below 1024px there is no
// hover to count on, so the arrow always shows.
export default function TitleLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group relative inline-block transition-colors hover:text-accent focus-visible:text-accent max-lg:py-1"
    >
      {children}
      <span
        aria-hidden="true"
        className="absolute top-0 left-full ml-4 -translate-x-3 opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none max-lg:top-1 max-lg:translate-x-0 max-lg:opacity-100"
      >
        →
      </span>
    </Link>
  );
}
