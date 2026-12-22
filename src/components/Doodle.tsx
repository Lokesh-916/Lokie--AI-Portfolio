import { DOODLES, type DoodleName } from '@/content/doodles';

export function Doodle({ name }: { name: DoodleName }) {
  return <svg className="doodle" viewBox="0 0 100 100" aria-hidden="true"><path pathLength={100} d={DOODLES[name]} /></svg>;
}
