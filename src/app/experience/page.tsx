import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { Winding } from '@/components/Winding';
import { EXPERIENCE } from '@/content/site';

export const metadata: Metadata = { title: 'Experience', description: 'Internships at Forage AI, Infosys SpringBoard and Samsung Innovation Campus.' };

export default function Experience() {
  return (
    <>
      <PageHead shot="ladakh" at={30} title="The road so far" />
      <div className="wrap page">
        <div className="route">
          <Winding />
          {EXPERIENCE.map((job) => (
            <article key={job.company}>
              <div className="info">
                <p className="when">{job.from} to {job.to}{job.current && <b>Now</b>}</p>
                <h2>{job.company}</h2>
                <p className="muted">{job.role}, {job.place}</p>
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
