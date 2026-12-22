import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Winding } from '@/components/Winding';
import { EDUCATION } from '@/content/site';

export const metadata: Metadata = { title: 'Education', description: 'B.Tech in Artificial Intelligence and Data Science at IIITDM Kurnool.' };

export default function Education() {
  return (
    <>
      <div className="sheet">
      <div className="wrap page">
        <h1>Where I studied</h1>
        <div className="route">
          <Winding />
          {EDUCATION.map((e) => (
            <article key={e.school}>
              <div className="info">
                <p className="when">{e.from} to {e.to}</p>
                <h2>{e.school}</h2>
                <p className="lead">{e.course}</p>
                <p className="muted">{e.place}</p>
                {e.score && <div><p className="score">{e.score}</p><p className="muted">{e.scoreLabel}</p></div>}
                {e.subjects.length > 0 && <div className="tags">{e.subjects.map((s) => <span key={s}>{s}</span>)}</div>}
              </div>
            </article>
          ))}
        </div>
      </div>
      </div>
      <Footer />
    </>
  );
}
