import React, { useEffect, useRef } from 'react';
import { CONFETTI_CONFIG } from '../data/appConfig';

export interface ConfettiBurstTrigger {
  id: number;
  x?: number;
  y?: number;
}

interface ConfettiCanvasProps {
  burst: ConfettiBurstTrigger | null;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  shape: 'rect' | 'ribbon' | 'circle';
  opacity: number;
  bornAt: number;
}

function createBurstParticles(
  originX: number,
  originY: number,
  count: number,
  now: number,
  angleCenterRad: number,
  spreadRad: number
): ConfettiParticle[] {
  const particles: ConfettiParticle[] = [];
  const colors = CONFETTI_CONFIG.colors;
  const shapes: ConfettiParticle['shape'][] = ['rect', 'ribbon', 'circle'];

  for (let i = 0; i < count; i++) {
    const angle = angleCenterRad + (Math.random() - 0.5) * spreadRad;
    const speed = 5 + Math.random() * 10.5;
    particles.push({
      x: originX + (Math.random() - 0.5) * 16,
      y: originY + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 2.5,
      size: 6 + Math.random() * 6,
      aspect: 0.45 + Math.random() * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      tiltAngle: Math.random() * Math.PI * 2,
      tiltSpeed: 0.08 + Math.random() * 0.14,
      shape: shapes[i % shapes.length],
      opacity: 1,
      bornAt: now,
    });
  }

  return particles;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ burst }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!burst) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const now = performance.now();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = CONFETTI_CONFIG.particleCount;

    if (typeof burst.x === 'number' && typeof burst.y === 'number') {
      // Focused upward celebratory fountain from button + subtle side shower
      const mainCount = Math.round(count * 0.72);
      const sideCount = count - mainCount;
      particlesRef.current.push(
        ...createBurstParticles(burst.x, burst.y, mainCount, now, -Math.PI / 2, Math.PI * 0.78),
        ...createBurstParticles(
          Math.max(40, burst.x - 120),
          Math.min(height * 0.55, burst.y + 10),
          Math.floor(sideCount / 2),
          now,
          -Math.PI * 0.42,
          Math.PI * 0.45
        ),
        ...createBurstParticles(
          Math.min(width - 40, burst.x + 120),
          Math.min(height * 0.55, burst.y + 10),
          Math.ceil(sideCount / 2),
          now,
          -Math.PI * 0.58,
          Math.PI * 0.45
        )
      );
    } else {
      // Twin festive cannons from left and right upper-middle viewport on scroll completion
      const half = Math.floor(count / 2);
      particlesRef.current.push(
        ...createBurstParticles(width * 0.28, height * 0.32, half, now, -Math.PI * 0.35, Math.PI * 0.55),
        ...createBurstParticles(
          width * 0.72,
          height * 0.32,
          count - half,
          now,
          -Math.PI * 0.65,
          Math.PI * 0.55
        )
      );
    }

    if (rafRef.current === null) {
      let lastFrame = performance.now();

      const step = (frameTime: number) => {
        const dt = Math.min(2.2, (frameTime - lastFrame) / 16.667);
        lastFrame = frameTime;

        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        const nextParticles: ConfettiParticle[] = [];

        for (const p of particlesRef.current) {
          const age = frameTime - p.bornAt;
          if (age > CONFETTI_CONFIG.maxDurationMs || p.y > h + 40) {
            continue;
          }

          p.vx *= Math.pow(0.985, dt);
          p.vy = p.vy * Math.pow(0.99, dt) + 0.28 * dt;
          p.tiltAngle += p.tiltSpeed * dt;
          p.rotation += p.rotationSpeed * dt;
          p.x += (p.vx + Math.sin(p.tiltAngle) * 0.65) * dt;
          p.y += p.vy * dt;

          const fadeStart = CONFETTI_CONFIG.maxDurationMs * 0.7;
          p.opacity =
            age > fadeStart
              ? Math.max(0, 1 - (age - fadeStart) / (CONFETTI_CONFIG.maxDurationMs - fadeStart))
              : 1;

          if (p.opacity <= 0.02) continue;

          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          const tumbleScale = Math.cos(p.tiltAngle);
          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.ellipse(
              0,
              0,
              p.size * 0.42,
              Math.max(1.2, Math.abs(tumbleScale) * p.size * 0.42),
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          } else if (p.shape === 'ribbon') {
            ctx.fillRect(-p.size * 0.7, (-p.size * 0.24) * tumbleScale, p.size * 1.4, p.size * 0.48 * Math.max(0.25, Math.abs(tumbleScale)));
          } else {
            ctx.fillRect(
              -p.size * 0.5,
              -p.size * p.aspect * 0.5,
              p.size,
              p.size * p.aspect * Math.max(0.25, Math.abs(tumbleScale))
            );
          }

          ctx.restore();
          nextParticles.push(p);
        }

        particlesRef.current = nextParticles;

        if (nextParticles.length > 0) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, w, h);
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [burst]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
};
