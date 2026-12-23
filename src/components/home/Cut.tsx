/** A title with every letter cut out separately, none of them quite straight. */
export function Cut({ text, as: Tag = 'h2' }: { text: string; as?: 'h1' | 'h2' }) {
  let n = 0;
  return <Tag className="cut" aria-label={text}>{text.split(' ').map((word, w) => <span key={w} aria-hidden="true">{[...word].map((ch, i) => { const k = n++; return <i key={i} style={{ '--n': k, '--a': `${(Math.sin(k * 4.7 + word.length) * 2.7).toFixed(2)}deg`, '--y': `${(Math.sin(k * 2.9 + 1) * 0.028).toFixed(3)}em` } as React.CSSProperties}>{ch}</i>; })}</span>)}</Tag>;
}
