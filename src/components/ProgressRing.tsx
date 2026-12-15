interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  stroke?: number;
  color?: string;
  passed?: boolean;
}

export function ProgressRing({
  percent,
  size = 44,
  strokeWidth,
  stroke,
  color,
  passed = false,
}: ProgressRingProps) {
  const effectiveStroke = stroke ?? strokeWidth ?? 4;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - effectiveStroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const strokeColor = color || (passed || clamped === 100 ? 'var(--success)' : 'var(--accent)');

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`${clamped}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="var(--panel)"
          stroke="var(--line)"
          strokeWidth={effectiveStroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={effectiveStroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span
        className={`mono absolute font-semibold tabular-nums text-[var(--text)] ${
          size >= 60 ? 'text-xs' : 'text-[10px]'
        }`}
      >
        {clamped}%
      </span>
    </div>
  );
}
