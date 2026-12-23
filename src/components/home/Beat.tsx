import type { ShotId } from '@/content/ride';

/** Words that belong to one stretch of the ride. from and to are shares of that place. */
export function Beat({ shot, from, to, className = '', children }: { shot: ShotId; from: number; to: number; className?: string; children: React.ReactNode }) {
  return <div className={`beat ${className}`} data-shot={shot} data-from={from} data-to={to}>{children}</div>;
}
