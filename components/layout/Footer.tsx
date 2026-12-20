import { site } from "@/content/home";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink px-gutter py-10 font-mono text-sm text-mute">
      {site.name}
    </footer>
  );
}
