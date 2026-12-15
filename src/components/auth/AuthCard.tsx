import type { ReactNode } from 'react';
import { BrandPanel } from './BrandPanel';

interface AuthCardProps {
  children: ReactNode;
  onAdminAccess?: () => void;
  sideBySideAlways?: boolean;
}

export function AuthCard({
  children,
  onAdminAccess,
  sideBySideAlways = false,
}: AuthCardProps) {
  return (
    <div className="nw-arcade-card">
      <div
        className={
          sideBySideAlways
            ? 'nw-arcade-grid-split'
            : 'nw-arcade-grid-responsive'
        }
      >
        <div className={sideBySideAlways ? 'contents' : 'hidden desk:contents'}>
          <BrandPanel />
        </div>

        <div className="nw-arcade-right text-left">
          <div className="my-auto">{children}</div>

          <footer
            className="mt-[clamp(14px,2.5vw,24px)] pt-[clamp(10px,1.8vw,16px)] border-t-2 border-dashed border-[var(--arcade-border)] flex flex-wrap items-center justify-between gap-2"
            style={{ fontSize: 'clamp(10.5px, 1.5vw, 13.5px)' }}
          >
            <span className="font-medium text-[var(--arcade-muted)]">
              Davao Oriental State University
            </span>
            {onAdminAccess && (
              <button
                type="button"
                onClick={onAdminAccess}
                className="font-semibold text-[var(--arcade-cyan)] hover:underline cursor-pointer whitespace-nowrap"
              >
                Admin sign in
              </button>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
