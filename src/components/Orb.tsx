/** The chat's face: a small sun that swirls, faster while it is thinking. */
export function Orb({ busy, small }: { busy?: boolean; small?: boolean }) {
  return <span className={`orb${busy ? ' busy' : ''}${small ? ' small' : ''}`} aria-hidden="true"><i /><i /><i /></span>;
}
