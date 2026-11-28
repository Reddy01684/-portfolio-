import { useEffect, useRef } from 'react';

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  maxAlpha: number;
  hue: number;
  phase: number;
  wobbleSpeed: number;
}

export function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(54, Math.max(26, Math.floor(width / 28)));
    const createEmber = (randomY: boolean): EmberParticle => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.35 + Math.random() * 0.85),
      radius: 0.9 + Math.random() * 2.1,
      alpha: 0,
      maxAlpha: 0.28 + Math.random() * 0.52,
      hue: 354 + Math.random() * 24, // crimson to ember-orange
      phase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.008 + Math.random() * 0.018,
    });

    const embers: EmberParticle[] = Array.from({ length: count }, () =>
      createEmber(true),
    );

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < embers.length; i += 1) {
        const p = embers[i];
        if (advance) {
          p.phase += p.wobbleSpeed;
          p.x += p.vx + Math.sin(p.phase) * 0.32;
          p.y += p.vy;

          const heightRatio = 1 - p.y / height;
          if (heightRatio < 0.15) {
            p.alpha = p.maxAlpha * (heightRatio / 0.15);
          } else if (heightRatio > 0.8) {
            p.alpha = p.maxAlpha * Math.max(0, (1 - heightRatio) / 0.2);
          } else {
            p.alpha = p.maxAlpha * (0.8 + 0.2 * Math.sin(p.phase * 2));
          }

          if (p.y < -20 || p.x < -30 || p.x > width + 30) {
            embers[i] = createEmber(false);
            continue;
          }
        } else {
          p.alpha = p.maxAlpha * 0.7;
        }

        const hueNormalized = p.hue % 360;
        const glowRadius = p.radius * 4.5;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `hsla(${hueNormalized}, 100%, 72%, ${p.alpha})`);
        grad.addColorStop(
          0.4,
          `hsla(${hueNormalized}, 96%, 54%, ${p.alpha * 0.45})`,
        );
        grad.addColorStop(1, `hsla(${hueNormalized}, 90%, 40%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${hueNormalized}, 100%, 84%, ${Math.min(1, p.alpha * 1.25)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawFrame(false);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let lastTime = 0;
    const loop = (now: number) => {
      if (!document.hidden && now - lastTime >= 32) {
        lastTime = now;
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="ember-canvas"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
