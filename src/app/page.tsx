import { About } from "@/components/about/About";
import { Architecture } from "@/components/architecture/Architecture";
import { Contact } from "@/components/contact/Contact";
import { Hero } from "@/components/hero/Hero";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { StageRoot } from "@/components/stage/StageRoot";

export default function Home() {
  return (
    <StageRoot>
      <main className="relative z-10">
        <Hero />
        <ProjectShowcase />
        <About />
        <Architecture />
        <Contact />
      </main>
    </StageRoot>
  );
}
