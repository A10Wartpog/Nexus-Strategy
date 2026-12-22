import type { Metadata } from "next";
import PageCta from "@/components/page/PageCta";
import PageHero from "@/components/page/PageHero";
import PageReveals from "@/components/page/PageReveals";
import Proiecte from "@/components/proiecte/Proiecte";
import { proiectePage as page } from "@/content/proiecte";

export const metadata: Metadata = { title: page.meta };

export default function ProiectePage() {
  return (
    <PageReveals>
      <PageHero title={page.title} lead={page.lead} theme="projects" />
      <Proiecte />
      <PageCta title={page.closing.title} text={page.closing.text} theme="projects" />
    </PageReveals>
  );
}
