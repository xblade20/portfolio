import { AboutMetrics } from "@/components/AboutMetrics";
import { ContactSection } from "@/components/ContactSection";
import { Credentials } from "@/components/Credentials";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { Hero } from "@/components/Hero";
import { HorizontalShowcase } from "@/components/HorizontalShowcase";
import { Navbar } from "@/components/Navbar";
import { ProjectsHangar } from "@/components/ProjectsHangar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SkillsConstellation } from "@/components/SkillsConstellation";
import { SpaceCanvas } from "@/components/SpaceCanvas";
import { TechMarquee } from "@/components/TechMarquee";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--prism-void)] text-[var(--ink-primary)] transition-colors duration-300">
      <SpaceCanvas />
      <ScrollProgress />
      <Navbar />

      <main className="relative z-10">
        <Hero />
        <TechMarquee />
        <AboutMetrics />
        <ExperienceTimeline />
        <HorizontalShowcase />
        <SkillsConstellation />
        <ProjectsHangar />
        <Credentials />
        <ContactSection />
      </main>
    </div>
  );
}
