/** Words that belong to one stretch of the ride, from and to in metres */
export function Beat({ from, to, className = '', children }: { from: number; to: number; className?: string; children: React.ReactNode }) {
  return <div className={`beat ${className}`} data-from={from} data-to={to}>{children}</div>;
}
