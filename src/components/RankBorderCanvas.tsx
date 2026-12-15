import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { RankTier } from '../styles/tokens';
import { getReduceMotionPreference } from '../utils/theme';

interface RankFrameConfig {
  label: string;
  alt: string;
  imageSrc: string;
  runnerGlow: string;
  sparkColors: [string, string, string];
  imageFilter?: string;
}

export const RANK_BORDER_THEMES: Record<RankTier, RankFrameConfig> = {
  gold: {
    label: '1ST',
    alt: 'Gold Core Router rank border',
    imageSrc: '/assets/aistudio/gold_border_034f9eb2.png',
    runnerGlow: '#ffbe2e',
    sparkColors: ['#ffffff', '#ffe787', '#3cf0ff'],
  },
  silver: {
    label: '2ND',
    alt: 'Silver Main Switch rank border',
    imageSrc: '/assets/aistudio/silver_border_f6754ed1.png',
    runnerGlow: '#38bdf8',
    sparkColors: ['#ffffff', '#dbeafe', '#3cf0ff'],
  },
  bronze: {
    label: '3RD',
    alt: 'Bronze Access Point rank border',
    imageSrc: '/assets/aistudio/bronze_border_e8ced758.png',
    runnerGlow: '#ff8a3d',
    sparkColors: ['#ffffff', '#ffbe8a', '#3cf0ff'],
  },
  elite: {
    label: 'TOP 10',
    alt: 'Elite Top 10 rank border',
    imageSrc: '/assets/aistudio/legendary_border_303b8f8a.png',
    runnerGlow: '#4fd8f0',
    sparkColors: ['#ffffff', '#9b82ff', '#4fd8f0'],
    imageFilter: 'hue-rotate(-25deg) saturate(1.1)',
  },
  emerald: {
    label: '4TH',
    alt: 'Emerald rank border',
    imageSrc: '/assets/aistudio/legendary_border_303b8f8a.png',
    runnerGlow: '#2fd68a',
    sparkColors: ['#ffffff', '#86efac', '#3cf0ff'],
    imageFilter: 'hue-rotate(-135deg) saturate(1.1)',
  },
  sapphire: {
    label: '5TH',
    alt: 'Sapphire rank border',
    imageSrc: '/assets/aistudio/legendary_border_303b8f8a.png',
    runnerGlow: '#3b82f6',
    sparkColors: ['#ffffff', '#93c5fd', '#3cf0ff'],
    imageFilter: 'hue-rotate(-65deg) saturate(1.1)',
  },
  mythic: {
    label: 'MVP',
    alt: 'Legendary Network Legend rank border',
    imageSrc: '/assets/aistudio/legendary_border_303b8f8a.png',
    runnerGlow: '#d73cff',
    sparkColors: ['#ffffff', '#e9a6ff', '#3cf0ff'],
  },
};

const FRAME_W = 440;
const FRAME_H = 560;
const SPARK_COUNT = 42;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  color: string;
}

function createSpark(colors: readonly string[], initialStagger = false): Spark {
  const a = Math.random() * Math.PI * 2;
  const speed = 0.4 + Math.random() * 1.4;
  const vx = Math.cos(a) * speed;
  const vy = Math.sin(a) * speed;
  const step = initialStagger ? Math.random() * 24 : 0;
  return {
    x: 220 + Math.cos(a) * 135 + vx * step,
    y: 270 + Math.sin(a) * 135 + vy * step + 0.006 * step * step,
    vx,
    vy: vy + 0.012 * step,
    life: initialStagger ? 0.2 + Math.random() * 0.8 : 1,
    fade: 0.01 + Math.random() * 0.02,
    color: colors[Math.floor(Math.random() * colors.length)],
  };
}

interface RankBorderCanvasProps {
  tier: RankTier;
  sizePx?: number;
  label?: string;
  reducedMotion?: boolean;
  className?: string;
  children?: ReactNode;
}

export function RankBorderCanvas({
  tier,
  sizePx,
  reducedMotion,
  className = '',
  children,
}: RankBorderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [storedReduceMotion, setStoredReduceMotion] = useState<boolean>(() =>
    typeof reducedMotion === 'boolean' ? reducedMotion : getReduceMotionPreference()
  );

  const theme = RANK_BORDER_THEMES[tier] || RANK_BORDER_THEMES.gold;

  useEffect(() => {
    setImgFailed(false);
  }, [theme.imageSrc]);

  useEffect(() => {
    if (typeof reducedMotion === 'boolean') {
      setStoredReduceMotion(reducedMotion);
      return;
    }
    setStoredReduceMotion(getReduceMotionPreference());
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setStoredReduceMotion(detail);
      }
    };
    window.addEventListener('netwise:reduce-motion', onCustom);
    return () => window.removeEventListener('netwise:reduce-motion', onCustom);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks: Spark[] = Array.from({ length: SPARK_COUNT }, () =>
      createSpark(theme.sparkColors, true)
    );

    const renderFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, FRAME_W, FRAME_H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (advance) {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.012;
          s.life -= s.fade;
          if (s.life <= 0) {
            sparks[i] = createSpark(theme.sparkColors, false);
            continue;
          }
        }
        const alpha = Math.max(0, Math.min(1, s.life));
        const tx = s.x - s.vx * 6;
        const ty = s.y - s.vy * 6;
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.28;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.restore();
    };

    if (storedReduceMotion) {
      renderFrame(false);
      return;
    }

    let rafId = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      if (!document.hidden && now - lastDraw >= 32) {
        lastDraw = now;
        renderFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [tier, theme.sparkColors, storedReduceMotion]);

  const frameStyle =
    typeof sizePx === 'number'
      ? { width: sizePx, height: Math.round((sizePx * FRAME_H) / FRAME_W) }
      : undefined;

  return (
    <div
      className={`relative inline-block shrink-0 select-none aspect-[440/560] ${className}`}
      style={frameStyle}
    >
      {/* Inner hexagonal viewport tucked cleanly inside the metallic bezel */}
      {children && (
        <div
          className="absolute z-20 flex items-center justify-center overflow-hidden bg-[var(--field)]"
          style={{
            left: '50%',
            top: '48.2%',
            width: '38%',
            height: '32%',
            transform: 'translate(-50%, -50%)',
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          }}
        >
          {children}
        </div>
      )}

      {/* Winged hexagonal rank border artwork */}
      {!imgFailed ? (
        <img
          src={theme.imageSrc}
          alt={theme.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
          style={theme.imageFilter ? { filter: theme.imageFilter } : undefined}
        />
      ) : (
        <svg
          viewBox="0 0 440 560"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          <polygon
            points="220,128 343,199 343,341 220,412 97,341 97,199"
            fill="none"
            stroke={theme.runnerGlow}
            strokeWidth="12"
          />
        </svg>
      )}

      {/* Light running around the hexagon */}
      <svg
        viewBox="0 0 440 560"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
        aria-hidden="true"
      >
        <polygon
          fill="none"
          className={storedReduceMotion ? 'stroke-white/75' : 'stroke-white/80'}
          pathLength={100}
          points="220,128 343,199 343,341 220,412 97,341 97,199"
          strokeWidth={3}
        />
      </svg>

      {/* Flying sparks */}
      <canvas
        ref={canvasRef}
        width={FRAME_W}
        height={FRAME_H}
        className="pointer-events-none absolute inset-0 z-40 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
}
