import type { Metadata } from "next";
import PageCta from "@/components/page/PageCta";
import PageHero from "@/components/page/PageHero";
import PageReveals from "@/components/page/PageReveals";
import AfterLaunch from "@/components/proces/AfterLaunch";
import Journey from "@/components/proces/Journey";
import Outcome from "@/components/proces/Outcome";
import { procesPage as page } from "@/content/proces";

export const metadata: Metadata = { title: page.meta };

export default function ProcesPage() {
  return (
    <PageReveals>
      <PageHero title={page.title} lead={page.lead} theme="steps" />
      <Journey />
      <Outcome />
      <AfterLaunch />
      <PageCta title={page.closing.title} text={page.closing.text} theme="steps" />
    </PageReveals>
  );
}
