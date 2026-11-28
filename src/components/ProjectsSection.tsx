import { useRef, type ChangeEvent } from 'react';
import { Camera, Film, Play, Upload } from 'lucide-react';
import { PROJECT_CATEGORIES } from '../data/portfolioData';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { filterProjectsByCategory } from '../utils/portfolioLogic';
import { Reveal } from './Reveal';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  onSelectCategory: (category: ProjectCategory) => void;
  onOpenProject: (project: ProjectItem) => void;
  onUploadLocalMedia: (files: FileList) => void;
}

function FeaturedVideoCard({
  project,
  onOpen,
}: {
  project: ProjectItem;
  onOpen: (project: ProjectItem) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleEnter = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        /* autoplay blocked */
      });
    }
  };

  const handleLeave = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
  };

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (vid && vid.currentTime < 0.5) {
      vid.currentTime = 31.4;
    }
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="glass-crimson crimson-glow-hover group relative col-span-full block w-full overflow-hidden rounded-3xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={project.src}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={handleLoadedMetadata}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060203]/95 via-[#060203]/35 to-transparent"
        />

        {/* Center Glowing Red Play Button */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 flex h-18 w-18 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-[#ff3b3b] to-[#c9141c] text-white shadow-[0_0_48px_rgba(229,29,37,0.85)] transition-transform duration-200 group-hover:scale-110 sm:h-20 sm:w-20"
        >
          <Play className="h-8 w-8 translate-x-[2px] fill-white" />
        </span>

        {/* Bottom Copy Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#ff5a5a] uppercase">
            Featured Reel · {project.category} · {project.subtitle}
          </p>
          <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-3xl lg:text-4xl">
            {project.title}
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#d4c6c7] line-clamp-2 sm:text-base">
            {project.description}
          </p>
        </div>
      </div>
    </button>
  );
}

function PosterCard({
  project,
  onOpen,
}: {
  project: ProjectItem;
  onOpen: (project: ProjectItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="glass-crimson crimson-glow-hover group flex flex-col overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#120608]">
        {project.mediaType === 'video' ? (
          <>
            <video
              src={project.src}
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#e51d25]/90 text-white shadow-[0_0_20px_rgba(229,29,37,0.7)]"
            >
              <Play className="h-4 w-4 translate-x-[1px] fill-white" />
            </span>
          </>
        ) : (
          <img
            src={project.src}
            alt={project.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060203]/92 via-[#060203]/20 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#ff5a5a] uppercase">
            {project.category} · {project.subtitle}
          </p>
          <h3 className="font-display mt-1 text-lg font-extrabold leading-snug text-[#f7f4f4] sm:text-xl">
            {project.title}
          </h3>
        </div>
      </div>
    </button>
  );
}

export function ProjectsSection({
  projects,
  activeCategory,
  onSelectCategory,
  onOpenProject,
  onUploadLocalMedia,
}: ProjectsSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const filtered = filterProjectsByCategory(projects, activeCategory);
  const featuredProject = filtered.find((item) => item.featured);
  const gridProjects = filtered.filter((item) => !item.featured);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onUploadLocalMedia(event.target.files);
      event.target.value = '';
    }
  };

  return (
    <section
      id="projects"
      className="relative z-20 mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24"
    >
      <Reveal>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
              Portfolio Archive
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
              SELECTED WORKS<span className="text-[#ff3b3b]">.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-2"
            >
              {PROJECT_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectCategory(category)}
                    className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b] sm:text-sm ${
                      isActive
                        ? 'bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] text-white shadow-[0_0_24px_rgba(229,29,37,0.5)]'
                        : 'glass-crimson text-[#cbbbbe] hover:border-[#ff3b3b]/55 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-crimson inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#f7f4f4] whitespace-nowrap transition-colors hover:border-[#ff3b3b]/60 hover:bg-[#2a0c10]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b]"
            >
              <Upload className="h-3.5 w-3.5 text-[#ff3b3b]" />
              Upload / Preview Local Media
            </button>
          </div>
        </div>
      </Reveal>

      {/* Content Grid / Empty State */}
      <div className="mt-10" data-testid="projects-grid">
        {filtered.length === 0 ? (
          <div className="glass-crimson flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ff3a3a]/30 bg-[#1a080b] text-[#ff3b3b]">
              {activeCategory === 'Photography' ? (
                <Camera className="h-6 w-6" />
              ) : (
                <Film className="h-6 w-6" />
              )}
            </div>
            <h3 className="font-display mt-5 text-2xl font-extrabold text-[#f7f4f4]">
              Photography shots coming soon
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#b7a9aa]">
              A curated monochrome and editorial portrait series is currently
              being graded. You can also load local images or videos right now
              to preview them live in this gallery.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(229,29,37,0.45)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
            >
              <Upload className="h-4 w-4" />
              Upload / Preview Local Media
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {featuredProject && (
              <FeaturedVideoCard
                project={featuredProject}
                onOpen={onOpenProject}
              />
            )}

            {gridProjects.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gridProjects.map((project) => (
                  <PosterCard
                    key={project.id}
                    project={project}
                    onOpen={onOpenProject}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
