import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { EDUCATION } from '@/content/site';

export const metadata: Metadata = { title: 'Education', description: 'B.Tech in Artificial Intelligence and Data Science at IIITDM Kurnool.' };

export default function Education() {
  return (
    <>
      <div className="wrap page">
        <h1>Where I studied</h1>
        <div className="route">
          {EDUCATION.map((e) => (
            <article key={e.school}>
              <div className="kmstone"><span>{e.from}</span><b>{e.to}</b></div>
              <div className="info">
                <h2>{e.school}</h2>
                <p className="lead">{e.course}</p>
                <p className="muted">{e.place}</p>
                <div><p className="score">{e.score}</p><p className="muted">{e.scoreLabel}</p></div>
                <div className="tags">{e.subjects.map((s) => <span key={s}>{s}</span>)}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
