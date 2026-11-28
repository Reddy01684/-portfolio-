import { ABOUT_HIGHLIGHTS, ASSETS } from '../data/portfolioData';
import { Reveal } from './Reveal';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative z-20 mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
              Behind The Lens &amp; Timeline
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
              ABOUT DHANUSH<span className="text-[#ff3b3b]">.</span>
            </h2>

            <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-[#cfc1c2] sm:text-[17px]">
              I&apos;m Dhanush Reddy—a multi-disciplinary video editor,
              photographer, and poster designer driven by cinematic pacing, bold
              key-art composition, and unforgettable visual storytelling. From
              fast-cut action teasers to theatrical film posters and editorial
              shoots, I build visuals that command attention from the very first
              frame.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {ABOUT_HIGHLIGHTS.map((highlight) => (
                <div
                  key={highlight}
                  className="glass-crimson inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium text-[#f2e8e9]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-[#ff3b3b] shadow-[0_0_10px_#ff3b3b]"
                  />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Tilted Polaroid Card */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-[360px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(229,29,37,0.32),transparent_70%)] blur-2xl"
              />
              <figure className="glass-crimson-solid relative rotate-[4deg] rounded-2xl p-3.5 pb-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0 hover:border-[#ff3b3b]/60 hover:shadow-[0_28px_72px_rgba(229,29,37,0.22)]">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0c0506]">
                  <img
                    src={ASSETS.heroPortrait}
                    alt="Dhanush Reddy monochrome editorial portrait"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/5] w-full object-cover object-[50%_76%] grayscale contrast-[1.15]"
                  />
                </div>
                <figcaption className="mt-4 flex items-center justify-between px-1">
                  <span className="font-display text-xs font-bold tracking-[0.16em] text-[#f7f4f4]">
                    DHANUSH REDDY — VISUAL ARTIST
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-6 rounded-full bg-[#e51d25]"
                  />
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
