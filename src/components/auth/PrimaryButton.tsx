import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'purple' | 'ghost';
  children: ReactNode;
}

export function PrimaryButton({
  variant = 'purple',
  className = '',
  children,
  ...rest
}: PrimaryButtonProps) {
  const styles =
    variant === 'ghost'
      ? 'border border-[var(--line)] bg-[var(--field)] hover:border-[var(--link)] text-[var(--text)]'
      : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white';

  return (
    <button
      className={`h-[48px] desk:h-[44px] w-full rounded-[8px] px-4 text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
