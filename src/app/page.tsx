import { About } from "@/components/About/About";
import { Certifications } from "@/components/Certifications/Certifications";
import { DriveSection } from "@/components/Drive/DriveSection";
import { Experience } from "@/components/Experience/Experience";
import { Footer } from "@/components/Footer/Footer";
import { Hero } from "@/components/Hero/Hero";
import { ResearchTeaser } from "@/components/Research/ResearchTeaser";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { Skills } from "@/components/Skills/Skills";
import { Work } from "@/components/Work/Work";
import { papers, site } from "@/lib/content";
import { personJsonLd, serializeJsonLd } from "@/lib/seo";

const paper = papers.find((entry) => entry.slug === "neat-autonomous-car");

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(personJsonLd(site)),
        }}
      />
      <main id="top">
        <div className="hero-snap">
          <Hero />
        </div>
        <section id="about" aria-label="About">
          <About />
        </section>
        <section id="experience" aria-label="Experience">
          <Experience />
        </section>
        {PAGES_LIVE.gallery && (
          <section id="projects" aria-label="Projects">
            <Work />
          </section>
        )}
        {PAGES_LIVE.research && paper && (
          <section id="research-preview" aria-label="Research">
            <ResearchTeaser paper={paper} />
          </section>
        )}
        <section id="certifications" aria-label="Certifications">
          <Certifications />
        </section>
        <section id="skills" aria-label="Skills">
          <Skills />
        </section>
        {PAGES_LIVE.drive && (
          <section id="drive" aria-label="Drive mode">
            <DriveSection />
          </section>
        )}
      </main>
      <footer id="contact" aria-label="Contact">
        <Footer />
      </footer>
    </>
  );
}
