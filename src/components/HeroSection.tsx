import { useRef, useState } from 'react';
import { ArrowDownRight, Play } from 'lucide-react';
import { ASSETS, HERO_QUICK_FILTERS } from '../data/portfolioData';
import type { ProjectCategory } from '../types/portfolio';

interface HeroSectionProps {
  onSelectCategoryAndScroll: (category: ProjectCategory) => void;
  onScrollTo: (href: string) => void;
}

export function HeroSection({
  onSelectCategoryAndScroll,
  onScrollTo,
}: HeroSectionProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleVideoEnter = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        /* ignore autoplay restrictions */
      });
    }
  };

  const handleVideoLeave = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
  };

  const handleVideoLoaded = () => {
    const vid = videoRef.current;
    if (vid && vid.currentTime < 0.5) {
      vid.currentTime = 18.2;
    }
  };

  return (
    <section
      id="top"
      className="relative z-20 mx-auto max-w-[1280px] px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-14"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column */}
        <div className="flex min-w-0 flex-col lg:col-span-7">
          <div className="mb-5 inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[2px] w-9 bg-gradient-to-r from-[#ff3b3b] to-[#e51d25] shadow-[0_0_12px_#ff3b3b]"
            />
            <span className="text-xs font-semibold tracking-[0.26em] text-[#ff5a5a] uppercase">
              VISUAL CREATOR
            </span>
          </div>

          <h1 className="font-display max-w-full text-[clamp(2.15rem,8.4vw,3.35rem)] font-extrabold leading-[0.95] tracking-[-0.025em] text-[#f7f4f4] sm:text-[clamp(2.85rem,5.4vw,4.1rem)] lg:text-[clamp(3.15rem,4.35vw,4.35rem)]">
            <span className="block">DHANUSH</span>
            <span className="block text-[#ff3b3b] drop-shadow-[0_0_32px_rgba(229,29,37,0.48)]">
              REDDY
            </span>
          </h1>

          <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-[#e7d8d9] uppercase sm:text-sm">
            VIDEO EDITOR • PHOTOGRAPHER • POSTER DESIGNER
          </p>

          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#b7a9aa] sm:text-[17px]">
            Crafting high-impact concept trailers, theatrical film posters, and
            moody visual photography designed to stop the scroll and elevate
            films, creators, and brands.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                onScrollTo('#projects');
              }}
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-7 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(229,29,37,0.52)] whitespace-nowrap transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(255,59,59,0.72)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
            >
              My Works
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onScrollTo('#contact');
              }}
              className="glass-crimson inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full px-7 py-3 text-sm font-semibold text-[#f7f4f4] whitespace-nowrap transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#ff3b3b]/60 hover:bg-[#2a0d11]/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
            >
              Get In Touch
            </a>
          </div>

          {/* 3 Quick-Filter Preview Cards */}
          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {HERO_QUICK_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategoryAndScroll(item.category)}
                onMouseEnter={item.mediaType === 'video' ? handleVideoEnter : undefined}
                onMouseLeave={item.mediaType === 'video' ? handleVideoLeave : undefined}
                className="glass-crimson crimson-glow-hover group relative overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#120608]">
                  {item.mediaType === 'video' ? (
                    <>
                      <video
                        ref={videoRef}
                        src={item.src}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onLoadedMetadata={handleVideoLoaded}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#e51d25]/90 text-white shadow-[0_0_16px_rgba(229,29,37,0.7)]"
                      >
                        <Play className="h-3.5 w-3.5 translate-x-[1px] fill-white" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={item.src}
                      alt={`${item.label} preview`}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105 ${
                        item.grayscale ? 'grayscale contrast-125' : ''
                      }`}
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060203]/92 via-[#060203]/30 to-transparent"
                  />
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold leading-tight text-[#f7f4f4]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#cbbbbe]">
                        {item.caption}
                      </p>
                    </div>
                    <ArrowDownRight className="h-4 w-4 shrink-0 text-[#ff3b3b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Dramatic Portrait with Crimson Backlight Aura */}
        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_50%_42%,rgba(229,29,37,0.38)_0%,rgba(229,29,37,0.12)_42%,transparent_72%)] blur-2xl"
          />
          <div className="relative overflow-hidden rounded-3xl border border-[#ff3a3a]/25 bg-[#0e0406]">
            {!portraitFailed ? (
              <img
                src={ASSETS.heroPortrait}
                alt="Dhanush Reddy cover portrait"
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="aspect-[4/5] w-full object-cover object-[50%_78%] contrast-[1.08]"
              />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-b from-[#1f090d] to-[#060203] p-8 text-center">
                <p className="font-display text-2xl font-extrabold text-[#ff3b3b]">
                  DHANUSH REDDY
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#060203] via-[#060203]/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-[#ff3b3b]/20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
