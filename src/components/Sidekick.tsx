/* eslint-disable @next/next/no-img-element */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ArrowUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '@/content/projects';
import { PAGE_ASKS, RIDE_ASKS, howAsk } from '@/content/suggestions';
import { ask, keep, restore, type Message } from '@/lib/ask';

/** The reply as plain text, since the bubble is too small for headings and tables */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`#]+/g, '').replace(/\n{2,}/g, '\n');

/** Lokie sits in the corner of every page with one good question about whatever is on screen. One tap and he answers on the spot. */
export function Sidekick() {
  const path = usePathname(), [metres, setMetres] = useState(0), [away, setAway] = useState(false), [open, setOpen] = useState(false), [small, setSmall] = useState(false), [ready, setReady] = useState(false);
  const [q, setQ] = useState(''), [answer, setAnswer] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [text, setText] = useState('');
  const job = useRef<AbortController | null>(null), box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), home = path === '/', project = PROJECTS.find((p) => path === `/work/${p.slug}`);

  const line = home ? [...RIDE_ASKS].reverse().find((r) => metres >= r.from)!.ask : project ? howAsk(project.name) : PAGE_ASKS[path] ?? PAGE_ASKS['/about'];
  const first = home && metres < 9;

  useEffect(() => { setReady(true); const on = (e: Event) => setMetres((e as CustomEvent<number>).detail); addEventListener('ride', on); return () => removeEventListener('ride', on); }, []);
  // A new page starts quiet. An answer that is still open stays open.
  useEffect(() => { setMetres(0); setSmall(false); if (path === '/chat') { job.current?.abort(); setOpen(false); } }, [path]);
  // He is already in the footer, playing fetch, so he leaves the corner there
  useEffect(() => { const foot = document.querySelector('.foot'); setAway(false); if (!foot) return; const eye = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: '0px 0px -12% 0px' }); eye.observe(foot); return () => eye.disconnect(); }, [path]);
  useEffect(() => { if (!open) return; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [open]);
  useEffect(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; }, [answer]);
  // Off the first screen the question shows for a while, then only his face and name stay. Phones have no room for the question.
  useEffect(() => { if (first) { setSmall(false); return; } if (matchMedia('(max-width: 860px)').matches) { setSmall(true); return; } setSmall(false); const t = setTimeout(() => setSmall(true), 7000); return () => clearTimeout(t); }, [line, first]);

  if (path === '/chat') return null;

  const send = async (content: string) => {
    const c = content.trim(); if (!c || busy) return;
    const run = new AbortController(), history: Message[] = [...restore(), { role: 'user', content: c }]; job.current = run;
    setOpen(true); setQ(c); setAnswer(''); setError(''); setText(''); setBusy(true); let got = '', sealed: string | undefined;
    try { await ask(history, run.signal, (t, seal) => { got = t; sealed = seal; setAnswer(plain(t)); }); if (got) keep([...history, { role: 'assistant', content: got, seal: sealed }]); }
    catch (e) { if (!run.signal.aborted) setError((e as Error).message); }
    finally { if (job.current === run) setBusy(false); }
  };
  const close = () => { setOpen(false); };
  const pose = open ? (error ? 'surprised' : busy && !answer ? 'think' : 'sit') : first ? 'wave' : 'face';
  const gone = !open && (away || (home && metres > 208));

  return (
    <aside className={`kick${ready ? ' in' : ''}${first ? ' start-here' : ''}${open ? ' up' : ''}${small && !first ? ' small' : ''}${gone ? ' gone' : ''}${home ? ' onride' : ''}`} aria-label="Ask Lokie" inert={gone}>
      <button className="pup" onClick={() => (open ? close() : (setOpen(true), setTimeout(() => field.current?.focus({ preventScroll: true }), 60)))} aria-expanded={open} aria-label={open ? 'Close Lokie' : 'Ask Lokie, the AI that knows Lokesh'}><img key={pose} src={`/lokie/${pose}.webp`} alt="" draggable={false} /></button>
      {open ? (
        <div className="talkbox">
          <header><b>Lokie</b><span>the AI that knows Lokesh</span><button onClick={close} aria-label="Close"><X size={18} aria-hidden="true" /></button></header>
          <div className="reply" ref={box} aria-live="polite">
            {q ? <><p className="mine">{q}</p>{error ? <p role="alert">{error}</p> : answer ? <p>{answer}</p> : <span className="dots3" aria-label="Lokie is thinking"><i /><i /><i /></span>}</> : <><p>Ask me what you would ask Lokesh. I know the projects, the work and the life away from the screen.</p><button className="tryit" onClick={() => send(line)}>{line}<ArrowRight size={17} aria-hidden="true" /></button></>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }}><input ref={field} value={text} onChange={(e) => setText(e.target.value)} placeholder={q ? 'Ask something harder' : 'Ask anything about Lokesh'} aria-label="Your question" maxLength={300} autoComplete="off" enterKeyHint="send" /><button aria-label="Ask" disabled={!text.trim() || busy}><ArrowUp size={19} aria-hidden="true" /></button></form>
          {q && !busy && <Link href="/chat" className="more">Keep talking on the full page</Link>}
        </div>
      ) : (
        <div className="nudge">
          {first && <p><b>I am Lokie, an AI that knows Lokesh.</b> Skip the resume and ask me. Try to catch me out.</p>}
          <button className="ask" onClick={() => send(line)}><span key={small && !first ? 'name' : line}>{small && !first ? 'Ask Lokie' : line}</span><i><ArrowRight size={17} aria-hidden="true" /></i></button>
        </div>
      )}
    </aside>
  );
}
