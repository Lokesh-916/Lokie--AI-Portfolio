'use client';
/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type Project } from '@/content/projects';
import { listen, openAsk } from './open';

/** Everything about one project, in the clothes of whichever world opened it */
export function Sheet() {
  const box = useRef<HTMLDialogElement>(null);
  const [p, setP] = useState<Project | null>(null);
  useEffect(() => listen('open-project', (slug) => { const next = PROJECTS.find((x) => x.slug === slug); if (!next) return; setP(next); if (!box.current!.open) box.current!.showModal(); box.current!.scrollTop = 0; }), []);
  const close = () => box.current?.close();
  const next = p && PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
  return (
    <dialog ref={box} className="sheet" aria-labelledby="sheet-title" data-lenis-prevent onClick={(e) => { if (e.target === box.current) close(); }}>
      {p && (
        <article key={p.slug}>
          <button type="button" className="shut" onClick={close} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          <p className="kind">{p.kind}{p.team && ', with a team'}</p>
          <h2 id="sheet-title">{p.name}</h2>
          <p className="big">{p.line.replace(/([^?.!])$/, '$1.')}</p>
          {p.facts && <dl className="facts">{p.facts.map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}</dl>}
          {p.image && <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" />}
          <div className="cols"><div><h3>The problem</h3><p>{p.problem}</p></div><div><h3>How it works</h3><ol>{p.how.map((h) => <li key={h}>{h}</li>)}</ol></div></div>
          {p.extra && <img className="extra" src={p.extra.src} alt={p.extra.alt} width={p.extra.width} height={p.extra.height} loading="lazy" />}
          <h3>Built with</h3><p>{p.stack.join(', ')}</p>
          <div className="go">
            {p.live && <a href={p.live} target="_blank" rel="noopener" title={p.liveNote}>Open it <ArrowUpRight size={18} aria-hidden="true" /></a>}
            {p.code && <a href={p.code} target="_blank" rel="noopener">Code <ArrowUpRight size={18} aria-hidden="true" /></a>}
            <button type="button" onClick={() => { close(); openAsk(`Tell me more about ${p.name}`); }}>Ask about it</button>
          </div>
          {p.liveNote && <p className="note">{p.liveNote.replace(/([^?.!])$/, '$1.')}</p>}
          {next && <button type="button" className="next" onClick={() => { setP(next); box.current!.scrollTop = 0; }}><span>Next</span>{next.name}</button>}
        </article>
      )}
    </dialog>
  );
}
