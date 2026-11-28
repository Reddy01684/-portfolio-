import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040102]/92 p-4 backdrop-blur-lg sm:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="glass-crimson-solid relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-[0_0_80px_rgba(229,29,37,0.22)]">
        <div className="flex items-start justify-between gap-4 border-b border-[#ff3a3a]/20 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#ff4d4d] uppercase">
              {project.category} · {project.subtitle}
            </p>
            <h3
              id="lightbox-project-title"
              className="font-display mt-1 truncate text-xl font-extrabold text-[#f7f4f4] sm:text-2xl"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ff3a3a]/30 bg-[#1a0a0d] text-[#f7f4f4] transition-colors hover:border-[#ff3b3b] hover:bg-[#e51d25] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-[#060203]/90 p-4 sm:p-6">
          {project.mediaType === 'video' ? (
            <video
              key={project.src}
              src={project.src}
              controls
              autoPlay
              playsInline
              className="max-h-[62vh] w-full rounded-2xl border border-[#ff3a3a]/20 bg-black object-contain"
            />
          ) : (
            <img
              src={project.src}
              alt={project.title}
              referrerPolicy="no-referrer"
              className="max-h-[65vh] w-auto max-w-full rounded-2xl border border-[#ff3a3a]/20 object-contain shadow-2xl"
            />
          )}
        </div>

        <div className="border-t border-[#ff3a3a]/20 bg-[#0d0406] px-5 py-4 sm:px-7">
          <p className="max-w-3xl text-sm leading-relaxed text-[#cfc1c2]">
            {project.description}
          </p>
        </div>
      </div>
    </div>
  );
}
