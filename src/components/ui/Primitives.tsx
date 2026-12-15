import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 desk:flex-row desk:items-end desk:justify-between">
      <div className="min-w-0">
        <h1 className="text-[17px] sm:text-[22px] leading-[1.45] text-[var(--text)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base text-[var(--muted)] max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface CardProps {
  children: ReactNode;
  className?: string;
  tone?: 'panel' | 'field' | 'side';
}

export function Card({ children, className = '', tone = 'panel' }: CardProps) {
  const bg =
    tone === 'field'
      ? 'bg-[var(--field)]'
      : tone === 'side'
        ? 'bg-[var(--side)]'
        : 'bg-[var(--panel)]';
  return (
    <div
      className={`${bg} border-2 border-[var(--line)] rounded-none shadow-[5px_5px_0_#000] ${className}`}
    >
      {children}
    </div>
  );
}

interface StatTileProps {
  label: string;
  value: string | number;
  detail?: string;
  accent?: 'default' | 'gold' | 'silver' | 'bronze';
}

export function StatTile({ label, value, detail, accent = 'default' }: StatTileProps) {
  const valueColor =
    accent === 'gold'
      ? 'text-[var(--gold)]'
      : accent === 'silver'
        ? 'text-[var(--silver)]'
        : accent === 'bronze'
          ? 'text-[var(--bronze)]'
          : 'text-[var(--link)]';
  return (
    <div className="bg-[var(--panel)] border-2 border-[var(--line)] rounded-none shadow-[5px_5px_0_#000] p-4 min-w-0">
      <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)] truncate">{label}</div>
      <div className={`nw-arcade-pixel mt-2 text-base sm:text-lg tabular-nums truncate ${valueColor}`}>
        {value}
      </div>
      {detail && <div className="mt-1.5 text-xs text-[var(--muted)] truncate">{detail}</div>}
    </div>
  );
}
