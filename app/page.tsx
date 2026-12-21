import ClosingWaves from "@/components/ClosingWaves";
import GlassScene from"@/components/motion/GlassScene";
import HomeScenes from "@/components/motion/HomeScenes";
import ContactCta from "@/components/sections/ContactCta";
import Loader from "@/components/motion/Loader";
import Hero from "@/components/sections/Hero";
import Manifest from "@/components/sections/Manifest";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";

export default function Home() {
  return (
    <>
      {/* First, so its cleanup runs before the pinned hero is removed */}
      <HomeScenes />
      <GlassScene />
      <Loader />
      <Hero />
      <Manifest />
      <Services />
      <Projects />
      <div data-closing className="relative isolate overflow-hidden">
        <ClosingWaves />
        <Process />
        <ContactCta />
      </div>
    </>
  );
}
