import Link from "next/link";
import { nav, site } from "@/content/home";

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-line bg-ink px-gutter font-mono text-sm">
      <Link href="/" className="font-bold">
        {site.name}
      </Link>
      <nav aria-label="Navigare principală" className="flex gap-10">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="transition-colors hover:text-accent">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
