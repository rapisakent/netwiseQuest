import { useEffect, useState } from 'react';
import { NetWiseLogo } from './NetWiseLogo';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(24);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        onComplete();
        return;
      }
    } catch {
      // ignore URL parsing errors
    }

    const t1 = window.setTimeout(() => setProgress(58), 240);
    const t2 = window.setTimeout(() => setProgress(88), 620);
    const t3 = window.setTimeout(() => setProgress(100), 960);
    const done = window.setTimeout(() => onComplete(), 1250);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] px-6"
      role="status"
      aria-label="Loading NetWise Portal"
    >
      <div className="w-full max-w-[440px] rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-8 text-center">
        <div className="mx-auto flex justify-center py-3">
          <NetWiseLogo width={340} animated showTagline align="center" />
        </div>

        <p className="mt-4 text-sm font-medium text-[var(--text)]">
          Davao Oriental State University
        </p>

        <div className="mt-6 h-2 w-full overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--field)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mono mt-2 text-xs text-[var(--muted)] tabular-nums">
          Loading modules... {progress}%
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 inline-flex h-[48px] desk:h-[44px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-5 text-sm font-medium text-[var(--link)] hover:border-[var(--link)] transition-colors cursor-pointer whitespace-nowrap"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
