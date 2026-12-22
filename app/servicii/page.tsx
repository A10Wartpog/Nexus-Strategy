import type { Metadata } from "next";
import PageCta from "@/components/page/PageCta";
import PageHero from "@/components/page/PageHero";
import PageReveals from "@/components/page/PageReveals";
import Connect from "@/components/servicii/Connect";
import Faq from "@/components/servicii/Faq";
import ServiceIndex from "@/components/servicii/ServiceIndex";
import Ways from "@/components/servicii/Ways";
import { serviciiPage as page } from "@/content/servicii";

export const metadata: Metadata = { title: page.meta };

export default function ServiciiPage() {
  return (
    <PageReveals>
      <PageHero title={page.title} lead={page.lead} theme="services" />
      <ServiceIndex />
      <Connect />
      <Ways />
      <Faq />
      <PageCta title={page.closing.title} text={page.closing.text} theme="services" />
    </PageReveals>
  );
}
