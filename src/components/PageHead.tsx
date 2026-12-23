import { Still } from '@/components/Still';
import type { ShotId } from '@/content/ride';

/** The top of an inner page: a place from the ride, printed in dots that fill in, with the title on it. */
export function PageHead({ shot, at, title, children }: { shot: ShotId; at: number; title: string; children?: React.ReactNode }) {
  return <header className="head"><Still shot={shot} at={at} dots eager /><div className="wrap"><h1>{title}</h1>{children}</div></header>;
}
