import { Still } from '@/components/Still';

/** The top of an inner page: a moment of the ride, printed in dots that fill in, with the title on it. */
export function PageHead({ at, title, children }: { at: number; title: string; children?: React.ReactNode }) {
  return <header className="head"><Still at={at} dots eager /><div className="wrap"><h1>{title}</h1>{children}</div></header>;
}
