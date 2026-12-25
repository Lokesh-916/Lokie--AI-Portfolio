import { ICONS } from '@/content/icons';

/** A row of technologies, each with its logo when there is one. */
export function Tech({ items, bare }: { items: string[]; bare?: boolean }) {
  return (
    <ul className={`tech${bare ? ' bare' : ''}`}>
      {(bare ? items.filter((n) => ICONS[n]) : items).map((n) => (
        <li key={n} title={bare ? n : undefined}>
          {ICONS[n] && <svg viewBox="0 0 24 24" role={bare ? 'img' : undefined} aria-label={bare ? n : undefined} aria-hidden={bare ? undefined : true}><path d={ICONS[n]} /></svg>}
          {!bare && n}
        </li>
      ))}
    </ul>
  );
}
