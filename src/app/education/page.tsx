import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { EDUCATION } from '@/content/site';

export const metadata: Metadata = { title: 'Education', description: 'B.Tech in Artificial Intelligence and Data Science at IIITDM Kurnool.' };

export default function Education() {
  const [now, ...before] = EDUCATION;
  return (
    <>
      <PageHead shot="forest" at={14} title="Where I studied" />
      <div className="wrap page schools">
        <article className="college">
          <p className="when">{now.from} to {now.to}</p>
          <h2>{now.school}</h2>
          <p className="lead">{now.course}, {now.place}</p>
          <div className="tags">{now.subjects.map((s) => <span key={s}>{s}</span>)}</div>
          {now.score && <p className="quiet">{now.scoreLabel}: {now.score}</p>}
        </article>
        <ol>{before.map((e) => <li key={e.school}><span className="when">{e.from} to {e.to}</span><div><h3>{e.school}</h3><p className="muted">{e.course}, {e.place}</p></div>{e.score && <p className="quiet">{e.scoreLabel}: {e.score}</p>}</li>)}</ol>
      </div>
      <Footer />
    </>
  );
}
