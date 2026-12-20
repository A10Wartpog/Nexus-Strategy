import Hero from "@/components/sections/Hero";
import Manifest from "@/components/sections/Manifest";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";

export default function Home() {
  return (
    <>
      <Hero />
      <Manifest />
      <Services />
      <Projects />
      <Process />
    </>
  );
}
