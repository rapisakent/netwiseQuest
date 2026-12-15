import { useEffect, useRef } from 'react';
import { getReduceMotionPreference } from '../utils/theme';

interface NetWiseLogoProps {
  width?: number;
  animated?: boolean;
  showTagline?: boolean;
  align?: 'start' | 'center';
  className?: string;
}

const LOGO_W = 1360;
const LOGO_H = 360;
const CX = 925;
const CY = 126;
const CYAN_RGB = '79, 216, 240';
const LOOP_DURATION_MS = 2160; // 54 frames @ 25fps (40 + 14 hold frames)

function ease(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function drawWifiFrame(ctx: CanvasRenderingContext2D, rawProgress: number) {
  ctx.clearRect(0, 0, LOGO_W, LOGO_H);

  // Remap 0..1 loop: 0..0.653 active build/spark, 0.653..0.91 hold, 0.91..1.0 fade
  let t: number;
  if (rawProgress <= 0.653) {
    t = (rawProgress / 0.653) * 0.88;
  } else if (rawProgress <= 0.91) {
    t = 0.88;
  } else {
    t = 0.88 + ((rawProgress - 0.91) / 0.09) * 0.12;
  }

  const stages: ReadonlyArray<[number, number]> = [
    [0.0, 0.12],
    [0.12, 0.24],
    [0.24, 0.36],
    [0.36, 0.48],
  ];
  const fade = 1 - ease(Math.max(0, (t - 0.9) / 0.1));
  const amt = (idx: number) => {
    const [a, b] = stages[idx];
    return ease(Math.min(1, Math.max(0, (t - a) / (b - a)))) * fade;
  };

  const sparkPulse =
    t >= 0.36 && t < 0.78
      ? Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.36) / 0.42)))
      : 0;
  const glowAmt = 0.35 + 0.65 * sparkPulse;

  ctx.save();
  ctx.shadowColor = `rgba(${CYAN_RGB}, ${Math.min(1, glowAmt * 0.95).toFixed(3)})`;
  ctx.shadowBlur = 14;

  // Center Wi-Fi dot
  const dotA = amt(0);
  if (dotA > 0.01) {
    const rr = 7 * (0.6 + 0.4 * dotA);
    ctx.fillStyle = `rgba(${CYAN_RGB}, ${dotA.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(CX, CY, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Three upward Wi-Fi arcs (228deg .. 312deg)
  const radii = [18, 32, 46];
  const startRad = (228 * Math.PI) / 180;
  const endRad = (312 * Math.PI) / 180;
  radii.forEach((rad, i) => {
    const a = amt(i + 1);
    if (a <= 0.01) return;
    ctx.strokeStyle = `rgba(${CYAN_RGB}, ${a.toFixed(3)})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, rad, startRad, endRad);
    ctx.stroke();
  });

  // Starburst + radiating spark particles at top of outer arc
  if (t >= 0.36 && t < 0.78) {
    const p = (t - 0.36) / 0.42;
    const sx = CX;
    const sy = CY - 46;
    const L = 22 * Math.sin(Math.PI * Math.min(1, p * 1.4));

    if (L > 0.2) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
      ctx.lineCap = 'round';
      for (const ang of [0, 45, 90, 135]) {
        const rad = (ang * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = Math.sin(rad);
        const len = ang === 0 || ang === 90 ? L : L * 0.6;
        ctx.lineWidth = ang === 0 || ang === 90 ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(sx - dx * len, sy - dy * len);
        ctx.lineTo(sx + dx * len, sy + dy * len);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let k = 0; k < 10; k++) {
      const ang = ((k * 36 + 18) * Math.PI) / 180;
      const dist = 8 + 40 * ease(p);
      const r = Math.max(0, 3.2 * (1 - p));
      if (r <= 0.05) continue;
      const px = sx + dist * Math.cos(ang);
      const py = sy + dist * Math.sin(ang);
      const alpha = Math.max(0, 1 - p);
      ctx.fillStyle = k % 2 === 1 ? `rgba(255, 255, 255, ${alpha.toFixed(3)})` : `rgba(${CYAN_RGB}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function NetWiseLogo({
  width = 150,
  animated = false,
  showTagline = false,
  align = 'start',
  className = '',
}: NetWiseLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!animated) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const checkReduced = () => {
      try {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      } catch {
        // ignore
      }
      return getReduceMotionPreference();
    };

    if (checkReduced()) {
      drawWifiFrame(ctx, 0.75);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (checkReduced()) {
        drawWifiFrame(ctx, 0.75);
        return;
      }
      const elapsed = (now - start) % LOOP_DURATION_MS;
      drawWifiFrame(ctx, elapsed / LOOP_DURATION_MS);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animated]);

  return (
    <div
      className={`inline-flex max-w-full flex-col ${
        align === 'center' ? 'items-center text-center' : 'items-start text-left'
      } ${animated ? 'nw-arcade-logo-bob' : ''} select-none ${className}`}
      style={{ width: `${width}px` }}
    >
      <div className="relative w-full aspect-[1360/360]">
        {animated ? (
          <>
            <img
              src="/netwise-wordmark-base.png"
              alt="NetWise"
              draggable={false}
              className="block h-full w-full object-contain"
            />
            <canvas
              ref={canvasRef}
              width={LOGO_W}
              height={LOGO_H}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          </>
        ) : (
          <img
            src="/assets/aistudio/netwise-logo_bede3762.png"
            alt="NetWise"
            draggable={false}
            className="block h-full w-full object-contain"
          />
        )}
      </div>

      {showTagline && (
        <span
          className="nw-arcade-pixel relative z-10 block leading-tight whitespace-nowrap text-[#c7bff0]"
          style={{
            fontSize: 'clamp(5.2px, 1.05vw, 9px)',
            letterSpacing: 'clamp(0.05em, 0.25vw, 0.14em)',
            marginTop: `${-Math.round(width * 0.015)}px`,
          }}
        >
          PLAY, QUEST &amp; LEARN NETWORKING
        </span>
      )}
    </div>
  );
}
