/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap page" style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
      <img src="/lokie/surprised.webp" width={200} height={313} alt="Lokie looking surprised" />
      <h1>This road ends here</h1>
      <p className="lead">The page may have moved.</p>
      <Link href="/" className="btn">Back to the start</Link>
    </div>
  );
}
