'use client';
/* eslint-disable @next/next/no-img-element */
import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, RESUME, SKILLS } from '@/content/site';
import { calm } from '@/lib/theme';
import { openAsk, openProject } from '@/shared/open';
import { Shell } from '@/shared/Shell';

type Card = 'key' | 'dumbbell' | 'ball' | 'collar' | 'letter';
// Where each thing lies: percent across and down on a wide table, then on a phone, and its size
const THINGS: { id: string; name: string; note: string; open: string; w: [number, number, number]; t: [number, number, number] }[] = [
  { id: 'reel', name: 'MR. Video', note: 'a film reel', open: 'mr-video', w: [13, 25, 21], t: [27, 20.6, 58] },
  { id: 'files', name: 'Case Diary', note: 'tied court files', open: 'case-diary', w: [31.5, 80, 18], t: [27, 28.1, 50] },
  { id: 'eraser', name: 'Model Unlearning', note: 'an eraser', open: 'unlearning', w: [75, 40, 14], t: [74, 30.0, 48] },
  { id: 'nuts', name: 'ProtoFlow', note: 'seven steel nuts, one red', open: 'protoflow', w: [55, 88, 18], t: [27, 35.6, 56] },
  { id: 'stamp', name: 'SevaSetu', note: 'a rubber stamp', open: 'sevasetu', w: [89, 71, 17], t: [27, 43.1, 54] },
  { id: 'leaf', name: 'Croporia', note: 'a wet leaf', open: 'croporia', w: [23, 55, 16], t: [74, 45.0, 50] },
  { id: 'lens', name: 'Deep Dehazing', note: 'a camera lens', open: 'deep-dehazing', w: [73, 17, 14], t: [27, 50.6, 46] },
  { id: 'chip', name: 'GPU Kernel Prediction', note: 'a processor', open: 'gpu-kernel-prediction', w: [90, 48, 12.5], t: [27, 58.1, 42] },
  { id: 'apple', name: 'AbleEat', note: 'an apple', open: 'ableeat', w: [45, 17, 11.5], t: [27, 65.6, 42] },
  { id: 'compass', name: 'AdaptIQ', note: 'a compass', open: 'adaptiq', w: [8, 60, 13], t: [74, 67.5, 44] },
  { id: 'pass', name: 'EventHive', note: 'an event pass', open: 'eventhive', w: [90, 24, 16], t: [74, 75.0, 52] },
  { id: 'tape', name: 'MelodAI', note: 'a cassette', open: 'melodai', w: [72, 65, 13], t: [27, 80.6, 46] },
  { id: 'plate', name: 'DineAssist', note: 'an empty plate', open: 'dineassist', w: [29, 17, 17], t: [74, 82.5, 54] },
  { id: 'mic', name: 'Speaker Recognition', note: 'a microphone', open: 'speaker-recognition', w: [13, 86, 16], t: [27, 88.1, 50] },
  { id: 'clock', name: 'First Light', note: 'an alarm clock, almost seven', open: 'first-light', w: [59, 16, 14], t: [74, 90.0, 48] },
  { id: 'key', name: 'Experience', note: 'a bike key', open: 'key', w: [44, 89, 12], t: [74, 37.5, 42] },
  { id: 'collar', name: 'About me', note: 'a dog collar', open: 'collar', w: [69, 87, 14], t: [74, 22.5, 46] },
  { id: 'dumbbell', name: 'Skills', note: 'a dumbbell', open: 'dumbbell', w: [23, 38, 13], t: [74, 52.5, 44] },
  { id: 'ball', name: 'Education', note: 'a cricket ball', open: 'ball', w: [59, 72, 9.5], t: [27, 73.1, 36] },
  { id: 'keycap', name: 'Ask me', note: 'a key from a keyboard', open: 'ask', w: [46.5, 72, 9.5], t: [74, 60.0, 36] },
  { id: 'letter', name: 'Write to me', note: 'a sealed letter', open: 'letter', w: [81.5, 89, 13], t: [50, 96.4, 50] },
];
const TITLE: Record<Card, string> = { key: 'Experience', dumbbell: 'What I train with', ball: 'Education', collar: 'About me', letter: 'Write to me' };

function Note({ card }: { card: Card }) {
  if (card === 'key') return <>{EXPERIENCE.map((e) => <section key={e.company}><h3>{e.company}</h3><p className="when">{e.role}, {e.from} to {e.to}</p><p>{e.summary}</p></section>)}</>;
  if (card === 'ball') return <>{EDUCATION.map((s) => <section key={s.school}><h3>{s.school}</h3><p className="when">{s.course}, {s.from} to {s.to}</p>{s.score && <p>{s.scoreLabel}: {s.score}</p>}</section>)}</>;
  if (card === 'dumbbell') return <>{SKILLS.map((s) => <section key={s.name}><h3>{s.name}</h3><p>{s.items.join(', ')}</p></section>)}</>;
  if (card === 'collar') return <><p>It started with a LEGO robot. I won the competition, wanted to know what was going on inside, and never really stopped.</p><p>I learn by building something, breaking it, fixing it and then explaining it to someone else. If I do not know a thing, I say so and go and find out.</p><p>Mountains over beaches. Dogs, always. The gym, Telugu cinema, RCB, and a lot of reading about how money grows.</p></>;
  return <><p>I am open to full-time AI engineer roles, and always glad to hear about a problem worth solving.</p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p className="ways"><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><a href={RESUME} target="_blank" rel="noopener">Resume</a></p></>;
}

export function Table() {
  const desk = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDialogElement>(null), items = useRef(new Map<string, { el: HTMLElement; x: number; y: number; r: number; vx: number; vy: number; tx: number | null; ty: number; tr: number }>());
  const held = useRef<{ id: string; px: number; py: number; moved: number; lx: number; ly: number; t: number; touch: boolean } | null>(null), top = useRef(30);
  const [card, setCard] = useState<Card>('key'), [tidy, setTidy] = useState(false);

  const open = useCallback((what: string) => { if (what === 'ask') openAsk(); else if (what in TITLE) { setCard(what as Card); dialog.current!.showModal(); } else openProject(what); }, []);

  useEffect(() => {
    const map = items.current, still = calm(); let raf = 0, last = 0;
    const show = (o: { el: HTMLElement; x: number; y: number; r: number }) => { o.el.style.transform = `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg)`; };
    // A thing that was thrown slides, turns a little and stops at the edge of the table
    const step = (t: number) => {
      raf = requestAnimationFrame(step); const dt = Math.min(0.04, (t - last) / 1000); last = t;
      for (const [id, o] of map) {
        if (held.current?.id === id) continue;
        if (o.tx !== null) { const k = still ? 1 : 1 - Math.exp(-dt * 7); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.r += (o.tr - o.r) * k; if (Math.hypot(o.tx - o.x, o.ty - o.y) < 0.4) o.tx = null; show(o); continue; }
        if (Math.hypot(o.vx, o.vy) < 6) continue;
        o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vx * dt * 0.05; const f = Math.exp(-dt * 4.2); o.vx *= f; o.vy *= f;
        const d = desk.current!, bx = o.el.offsetLeft, by = o.el.offsetTop; if (bx + o.x < 0 && o.vx < 0) o.vx *= -0.4; if (bx + o.x > d.clientWidth && o.vx > 0) o.vx *= -0.4; if (by + o.y < 60 && o.vy < 0) o.vy *= -0.4; if (by + o.y > d.clientHeight && o.vy > 0) o.vy *= -0.4; show(o);
      }
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, []);

  const item = (id: string) => items.current.get(id)!;
  const down = (e: Press<HTMLButtonElement>, id: string) => {
    if (e.button) return; const o = item(id); held.current = { id, px: e.clientX - o.x, py: e.clientY - o.y, moved: 0, lx: e.clientX, ly: e.clientY, t: e.timeStamp, touch: e.pointerType !== 'mouse' };
    e.currentTarget.setPointerCapture(e.pointerId); o.vx = o.vy = 0; o.tx = null; o.el.style.zIndex = String(++top.current); o.el.dataset.up = '';
  };
  const move = (e: Press<HTMLButtonElement>) => {
    const h = held.current; if (!h) return; const o = item(h.id), dt = Math.max(1, e.timeStamp - h.t) / 1000, dx = e.clientX - h.lx, dy = e.clientY - h.ly; h.moved += Math.hypot(dx, dy);
    if (h.moved < 6) return; o.vx = o.vx * 0.6 + (dx / dt) * 0.4; o.vy = o.vy * 0.6 + (dy / dt) * 0.4; h.lx = e.clientX; h.ly = e.clientY; h.t = e.timeStamp; o.x = e.clientX - h.px; o.y = e.clientY - h.py; o.r += dx * 0.03; o.el.style.transform = `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg) scale(1.05)`;
  };
  const up = (e: Press<HTMLButtonElement>, cancelled = false) => {
    const h = held.current; if (!h) return; held.current = null; const o = item(h.id); delete o.el.dataset.up; o.el.style.transform = `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg)`;
    if (e.timeStamp - h.t > 90) o.vx = o.vy = 0; const cap = 2600, v = Math.hypot(o.vx, o.vy); if (v > cap) { o.vx *= cap / v; o.vy *= cap / v; }
    if (h.moved < 6) { o.vx = o.vy = 0; if (!cancelled) o.el.dataset.tap = ''; }
  };
  const click = (id: string, what: string, detail: number) => { const o = item(id); if (detail === 0 || 'tap' in o.el.dataset) { delete o.el.dataset.tap; open(what); } };
  // Neat rows, or back to how they were left
  const sort = () => {
    const d = desk.current!, W = d.clientWidth, H = d.clientHeight, wide = W / innerHeight > 0.8, cols = wide ? 7 : 3, rows = Math.ceil(THINGS.length / cols), next = !tidy, y0 = wide ? 0.09 : 0.04; setTidy(next);
    THINGS.forEach((th, i) => { const o = item(th.id), x = ((i % cols) + 0.5) / cols, y = y0 + ((Math.floor(i / cols) + 0.5) / rows) * (0.97 - y0); o.vx = o.vy = 0; o.tx = next ? x * W - o.el.offsetLeft : 0; o.ty = next ? y * H - o.el.offsetTop : 0; o.tr = 0; });
    d.dataset.tidy = next ? 'yes' : '';
  };

  return (
    <Shell id="table" links={[]} scroll={false}>
      <div className="desk" ref={desk}>
        <div className="paper"><h1>Lokesh Babu</h1><p>AI engineer. This is my table. Pick something up to see what it is about, or throw it if you like.</p><button type="button" onClick={sort}>{tidy ? 'Mess it up again' : 'Tidy up'}</button></div>
        {THINGS.map((th, i) => (
          <div key={th.id} className="thing" style={{ '--x': th.w[0], '--y': th.w[1], '--s': th.w[2], '--tx': th.t[0], '--ty': th.t[1], '--ts': th.t[2], '--i': i } as React.CSSProperties}
            ref={(el) => { if (el && !items.current.has(th.id)) items.current.set(th.id, { el, x: 0, y: 0, r: 0, vx: 0, vy: 0, tx: null, ty: 0, tr: 0 }); else if (el) item(th.id).el = el; }}>
            <button type="button" aria-label={`${th.name}, ${th.note}`} onPointerDown={(e) => down(e, th.id)} onPointerMove={move} onPointerUp={(e) => up(e)} onPointerCancel={(e) => up(e, true)} onClick={(e) => click(th.id, th.open, e.detail)}>
              <img className="day" src={`/worlds/table/light/${th.id}.webp`} alt="" draggable={false} width={900} height={900} loading="lazy" /><img className="eve" src={`/worlds/table/dark/${th.id}.webp`} alt="" draggable={false} width={900} height={900} loading="lazy" />
              <span className="tag">{th.name}</span>
            </button>
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="note" aria-labelledby="note-title" onClick={(e) => { if (e.target === dialog.current) dialog.current!.close(); }}><div><button type="button" className="shut" onClick={() => dialog.current!.close()} aria-label="Close"><X size={22} aria-hidden="true" /></button><h2 id="note-title">{TITLE[card]}</h2><Note card={card} /></div></dialog>
    </Shell>
  );
}
