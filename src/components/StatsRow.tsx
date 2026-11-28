import { useEffect, useRef, useState } from 'react';
import { STATS_DATA } from '../data/portfolioData';
import { computeCounterValue } from '../utils/portfolioLogic';

export function StatsRow() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [counts, setCounts] = useState<number[]>(() => STATS_DATA.map(() => 0));
  const startedRef = useRef(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const triggerAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setCounts(STATS_DATA.map((s) => s.value));
        return;
      }

      const durationMs = 1100;
      const start = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        setCounts(STATS_DATA.map((item) => computeCounterValue(item.value, progress)));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === 'undefined') {
      triggerAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          triggerAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-label="Portfolio highlights"
      className="relative z-20 mx-auto max-w-[1280px] px-5 py-6 sm:px-8"
    >
      <div
        ref={containerRef}
        className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6"
      >
        {STATS_DATA.map((stat, index) => (
          <div
            key={stat.id}
            className="glass-crimson crimson-glow-hover flex flex-col items-center justify-center rounded-2xl px-6 py-7 text-center"
          >
            <p className="font-display text-4xl font-extrabold tracking-tight text-[#ff3b3b] tabular-nums drop-shadow-[0_0_20px_rgba(229,29,37,0.35)] sm:text-5xl">
              {counts[index]}
              {stat.suffix}
            </p>
            <p className="mt-2 text-sm font-medium text-[#b7a9aa]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
