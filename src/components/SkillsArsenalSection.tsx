import { useEffect, useRef, useState } from 'react';
import { ARSENAL_TOOLS, SKILLS_DATA } from '../data/portfolioData';
import { CinemaRig3D } from './CinemaRig3D';
import { Reveal } from './Reveal';

export function SkillsArsenalSection() {
  const skillsRef = useRef<HTMLDivElement | null>(null);
  const [animateBars, setAnimateBars] = useState(false);

  useEffect(() => {
    const node = skillsRef.current;
    if (!node) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setAnimateBars(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setAnimateBars(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Technical Skills */}
      <section
        id="skills"
        className="relative z-20 mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24"
      >
        <Reveal>
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
              Core Craft
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
              TECHNICAL SKILLS<span className="text-[#ff3b3b]">.</span>
            </h2>
          </div>

          <div
            ref={skillsRef}
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6"
          >
            {SKILLS_DATA.map((skill) => (
              <div
                key={skill.id}
                className="glass-crimson crimson-glow-hover rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-[#f7f4f4] sm:text-base">
                    {skill.name}
                  </span>
                  <span className="font-display text-sm font-extrabold text-[#ff3b3b] tabular-nums">
                    {skill.percentage}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={skill.name}
                  aria-valuenow={skill.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#240d11]"
                >
                  <div
                    style={{
                      transform: animateBars
                        ? `scaleX(${skill.percentage / 100})`
                        : 'scaleX(0)',
                    }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#e51d25] via-[#ff3b3b] to-[#ff6b57] shadow-[0_0_16px_rgba(255,59,59,0.6)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* My Arsenal + Interactive 3D Cinema Rig */}
      <section
        id="arsenal"
        className="relative z-20 mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24"
      >
        <Reveal>
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
              Production Suite &amp; Gear
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
              MY ARSENAL<span className="text-[#ff3b3b]">.</span>
            </h2>
          </div>

          <div className="mt-10 flex flex-wrap items-stretch justify-center gap-4 sm:gap-5">
            {ARSENAL_TOOLS.map((tool) => (
              <div
                key={tool.id}
                className="glass-crimson crimson-glow-hover group flex w-[148px] flex-col items-center rounded-2xl p-5 text-center sm:w-[168px]"
              >
                <div
                  style={{
                    boxShadow: `0 0 26px ${tool.accent}24`,
                    borderColor: `${tool.accent}55`,
                  }}
                  className="font-display flex h-16 w-16 items-center justify-center rounded-2xl border bg-[#120608] text-2xl font-extrabold tracking-tight text-[#f7f4f4] transition-transform duration-200 group-hover:-translate-y-1"
                >
                  <span style={{ color: tool.accent }}>{tool.monogram}</span>
                </div>
                <p className="font-display mt-4 text-base font-bold text-[#f7f4f4]">
                  {tool.name}
                </p>
                <p className="mt-1 text-xs text-[#b7a9aa]">{tool.role}</p>
              </div>
            ))}
          </div>

          {/* Three.js Interactive 3D Cinema Camera Rig */}
          <CinemaRig3D />
        </Reveal>
      </section>
    </>
  );
}
