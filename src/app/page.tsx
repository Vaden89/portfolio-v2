import { Footer } from "~/components/sections/footer";
import { BlogSection } from "~/components/sections/blog";
import { HeroSection } from "~/components/sections/hero";
import { WorkSection } from "~/components/sections/work";
import { ProjectsSection } from "~/components/sections/projects";
import { SocialsSection } from "~/components/sections/socials";

export default function Home() {
  return (
    <main className="flex flex-col gap-12">
      <HeroSection />
      <WorkSection />
      <ProjectsSection />
      <BlogSection />
      <SocialsSection />
      <Footer />
    </main>
  );
}
