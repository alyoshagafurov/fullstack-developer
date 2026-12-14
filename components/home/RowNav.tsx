'use client';

/** Two round arrow buttons, the counter beside them. */
export function RowNav({
  at,
  count,
  go,
  labels,
  className,
}: {
  at: number;
  count: number;
  go: (i: number) => void;
  labels: [string, string];
  className: string;
}) {
  const path = <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <div className={className}>
      <span className="h-count">
        <b>{String(at + 1).padStart(2, '0')}</b> / {String(count).padStart(2, '0')}
      </span>
      <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label={labels[0]}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={{ transform: 'scaleX(-1)' }}>
          {path}
        </svg>
      </button>
      <button type="button" onClick={() => go(at + 1)} disabled={at === count - 1} aria-label={labels[1]}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
          {path}
        </svg>
      </button>
    </div>
  );
}
