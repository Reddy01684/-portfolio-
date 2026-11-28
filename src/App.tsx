/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { EmberCanvas } from './components/EmberCanvas';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectLightbox } from './components/ProjectLightbox';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { SkillsArsenalSection } from './components/SkillsArsenalSection';
import { StatsRow } from './components/StatsRow';
import { PRELOADED_PROJECTS } from './data/portfolioData';
import type { ProjectCategory, ProjectItem } from './types/portfolio';
import { createLocalProjectItem } from './utils/portfolioLogic';

export default function App() {
  const [projects, setProjects] = useState<ProjectItem[]>(PRELOADED_PROJECTS);
  const [activeCategory, setActiveCategory] =
    useState<ProjectCategory>('All Works');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [prefillMessage, setPrefillMessage] = useState<string>('');
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
    };
  }, []);

  const scrollToSection = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategoryAndScroll = useCallback(
    (category: ProjectCategory) => {
      setActiveCategory(category);
      scrollToSection('#projects');
    },
    [scrollToSection],
  );

  const handleUploadLocalMedia = useCallback(
    (files: FileList) => {
      const targetCat =
        activeCategory === 'All Works' ? undefined : activeCategory;
      const newItems: ProjectItem[] = [];

      Array.from(files).forEach((file, idx) => {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
          return;
        }
        const objectUrl = URL.createObjectURL(file);
        objectUrlsRef.current.push(objectUrl);
        newItems.push(
          createLocalProjectItem({
            id: `local-${Date.now()}-${idx}`,
            fileName: file.name,
            mimeType: file.type,
            objectUrl,
            targetCategory: targetCat,
          }),
        );
      });

      if (newItems.length > 0) {
        setProjects((prev) => [...newItems, ...prev]);
      }
    },
    [activeCategory],
  );

  const handleBookService = useCallback(
    (serviceTitle: string) => {
      setPrefillMessage(
        `Hi Dhanush, I'd like a custom quote for ${serviceTitle}. Here are my project details & timeline:`,
      );
      scrollToSection('#contact');
    },
    [scrollToSection],
  );

  return (
    <div className="relative min-h-screen bg-[#060203] text-[#f7f4f4]">
      {/* Fixed Radial Crimson Ambient Glow Spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-32 h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(229,29,37,0.22)_0%,rgba(229,29,37,0.06)_45%,transparent_72%)] blur-3xl" />
        <div className="absolute -right-32 top-[28%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(255,59,59,0.16)_0%,rgba(229,29,37,0.04)_50%,transparent_72%)] blur-3xl" />
        <div className="absolute bottom-[-180px] left-1/3 h-[540px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(229,29,37,0.18)_0%,rgba(229,29,37,0.04)_50%,transparent_72%)] blur-3xl" />
      </div>

      {/* Subtle Rising Crimson-Orange Ember Sparks Canvas */}
      <EmberCanvas />

      {/* Sticky Frosted-Glass Navigation */}
      <Navbar onNavigate={scrollToSection} />

      <main className="relative z-20">
        <HeroSection
          onSelectCategoryAndScroll={handleSelectCategoryAndScroll}
          onScrollTo={scrollToSection}
        />

        <StatsRow />

        <ProjectsSection
          projects={projects}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onOpenProject={setSelectedProject}
          onUploadLocalMedia={handleUploadLocalMedia}
        />

        <AboutSection />

        <ServicesSection onBookService={handleBookService} />

        <SkillsArsenalSection />

        <ContactSection prefillMessage={prefillMessage} />
      </main>

      <ProjectLightbox
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
