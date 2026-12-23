import Link from 'next/link';

export default function NotFound() {
  return <div className="lost"><h1>This road ends here</h1><p>The page may have moved.</p><Link href="/">Back to the start</Link></div>;
}
