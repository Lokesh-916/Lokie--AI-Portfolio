import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { EXPERIENCE } from '@/content/site';

export const metadata: Metadata = { title: 'Experience', description: 'Internships at Forage AI, Infosys SpringBoard and Samsung Innovation Campus.' };

export default function Experience() {
  return (
    <>
      <div className="wrap page">
        <h1>The road so far</h1>
        <div className="route">
          {EXPERIENCE.map((job) => (
            <article key={job.company}>
              <div className="kmstone"><span>{job.current ? 'Now' : 'Until'}</span><b>{job.current ? job.from : job.to}</b></div>
              <div className="info">
                <h2>{job.company}</h2>
                <p className="muted">{job.role}, {job.place}. {job.from} to {job.to}</p>
                <p className="lead" style={{ color: 'var(--ink)', maxWidth: '54ch' }}>{job.summary}</p>
                <ul>{job.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <div className="tags">{job.tools.map((t) => <span key={t}>{t}</span>)}</div>
                {job.project && <p><Link className="link" href={`/work/${job.project}`}>See what I built there</Link></p>}
              </div>
            </article>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
