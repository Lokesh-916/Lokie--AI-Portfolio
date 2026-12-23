'use client';

import { PawPrint } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DOGS, PACK, SCREENS, SHOTS, START, SWAP, type Dog, type Tracks } from '@/content/ride';
import { calm, clamp, currentTheme, mix, onTheme, smooth } from '@/lib/theme';
import { openLetters } from '@/ride/letters';
import { motes } from '@/ride/motes';
import { openReels, type Reels } from '@/ride/reels';
import { openStage, type RGB, type Shown } from '@/ride/stage';

const LAST = SHOTS.length - 1;
/** Position inside a place, from 0 to 1. Each place keeps moving while the dots fly. */
const inside = (i: number, s: number) => { const a = i ? START[i] - SWAP / 2 : 0, b = i < LAST ? START[i + 1] + SWAP / 2 : SCREENS; return clamp((s - a) / (b - a)); };
const ALL: Dog[] = Object.values(DOGS).flat();

function paws(host: HTMLElement, x: number, y: number) {
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i'); p.className = 'paw'; p.style.left = `${x}px`; p.style.top = `${y}px`; host.appendChild(p);
    const a = -Math.PI / 2 + (i - 4) * 0.32, r = 90 + (i % 3) * 46;
    p.animate([{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1) rotate(${(i - 4) * 16}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.15}px), calc(-50% + ${Math.sin(a) * r + 70}px)) scale(0.7) rotate(${(i - 4) * 26}deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(0.2,0.8,0.3,1)' }).onfinish = () => p.remove();
  }
}

/** The film on the home page. Scrolling rides through six places, and the words sit on top as normal page content. */
export function Ride({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), spots = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null);
  const [place, setPlace] = useState(0), [found, setFound] = useState<string[]>([]), [met, setMet] = useState<Dog | null>(null);

  useEffect(() => { try { setFound(JSON.parse(sessionStorage.getItem('dogs') || '[]')); } catch { /* storage can be blocked */ } }, []);
  useEffect(() => { if (!met) return; const t = setTimeout(() => setMet(null), 3200); return () => clearTimeout(t); }, [met, found]);

  const pat = (d: Dog, e: React.MouseEvent) => {
    const r = pin.current!.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect();
    if (!calm()) paws(pin.current!, b.left + b.width / 2 - r.left, b.top + b.height * 0.3 - r.top);
    setMet(d);
    setFound((f) => { const n = f.includes(d.id) ? f : [...f, d.id]; try { sessionStorage.setItem('dogs', JSON.stringify(n)); } catch { /* same */ } return n; });
  };

  useEffect(() => {
    const el = root.current!, box = pin.current!, cv = canvas.current!, still = calm(), stage = openStage(cv);
    const beats = Array.from(box.querySelectorAll<HTMLElement>('.beat')).map((b) => { const i = SHOTS.findIndex((s) => s.id === b.dataset.shot), n = SHOTS[i].screens; return { b, from: START[i] + Number(b.dataset.from) * n, to: START[i] + Number(b.dataset.to) * n, on: false }; });
    const stops = Array.from(bar.current!.querySelectorAll<HTMLElement>('button i')), title = box.querySelector<HTMLElement>('.ghost'), buttons = new Map(Array.from(spots.current!.querySelectorAll<HTMLElement>('button')).map((b) => [b.dataset.dog!, b]));
    const phone = () => box.clientWidth < 800 || box.clientWidth < box.clientHeight;
    const letters = openLetters(phone());
    let small = phone(), w = 1, h = 1, dpr = 1, frame = 0, last = 0, cur = -1, time = 0, dead = false, shown = false, now = -1, seen = true, tracks: Tracks | null = null, paper: RGB = [0, 0, 0], hush = 0, quality = 1, slow = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, air = new Float32Array(130 * 4), speck = Float32Array.from({ length: SHOTS.length }, () => -1);
    let reels: Reels | null = null, next: Reels | null = null, turn = 0;      // next is the other theme on its way in
    const keep = () => (small ? 9 : 14), shape = () => (box.clientWidth < box.clientHeight ? 'tall' : 'wide') as 'wide' | 'tall';
    const colours = () => { const c = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); paper = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as RGB; };

    const lay = () => {
      small = phone(); w = box.clientWidth; h = box.clientHeight; dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.6) * quality; stage?.size(Math.round(w * dpr), Math.round(h * dpr));
      if (title) document.fonts.ready.then(() => { if (dead) return; const r = title.getBoundingClientRect(), t = box.getBoundingClientRect(), size = parseFloat(getComputedStyle(title).fontSize); letters.lay(Array.from(title.querySelectorAll('span')).map((x) => x.textContent!), w, h, { x: r.left - t.left, y: r.top - t.top, size }); });
      if (reels && reels.shape !== shape()) { reels.drop(); next?.drop(); next = null; reels = openReels(currentTheme(), shape(), keep(), () => {}); }
    };

    const picture = (set: Reels, i: number, s: number): Shown | undefined => {
      const r = set.of(i); if (!r) return;
      const f = inside(i, s) * (r.n - 1), q = Math.round(f), held = mix(f, q, hush), a = Math.floor(held), m = smooth(0.18, 0.82, held - a), A = r.exact(a), B = r.exact(a + 1); r.aim(f, dir);
      if (A && B && m > 0.02 && m < 0.98) return { a: A, b: B, m }; const one = (m >= 0.5 ? B : A) ?? A ?? B ?? r.near(f); return one && { a: one, m: 0 };
    };
    let dir = 1;

    const step = (t: number) => {
      if (dead) return; frame = 0; if (!seen || document.hidden) return; frame = requestAnimationFrame(step);
      const dt = Math.min((t - last) / 1000, 0.05), raw = (t - last); last = t; time += dt;
      const r = el.getBoundingClientRect(), goal = clamp(-r.top / (r.height - h)) * SCREENS, before = cur;
      cur = cur < 0 || still ? goal : mix(cur, goal, 1 - Math.exp(-dt * 8)); const moved = cur - before; if (Math.abs(moved) > 0.0006) dir = moved > 0 ? 1 : -1;
      hush = still ? 1 : clamp(hush + (Math.abs(moved) < 0.0012 ? dt * 2.2 : -dt * 6));
      mouse.x = mix(mouse.x, mouse.tx + Math.sin(time * 0.23) * 0.35, 1 - Math.exp(-dt * 3)); mouse.y = mix(mouse.y, mouse.ty + Math.cos(time * 0.19) * 0.3, 1 - Math.exp(-dt * 3));
      // Which place, and whether the dots are flying
      let i = 0; while (i < LAST && cur >= START[i + 1] - SWAP / 2) i++; const p = i && cur < START[i] + SWAP / 2 ? (cur - START[i]) / SWAP + 0.5 : 1, main = p < 0.5 ? i - 1 : i;
      if (main !== now) { now = main; setPlace(main); }
      for (const b of beats) { const on = cur >= b.from && cur <= b.to; if (on !== b.on) { b.on = on; b.b.classList.toggle('on', on); b.b.inert = !on; } }
      stops.forEach((x, k) => { const v = Math.round(clamp((cur - START[k]) / SHOTS[k].screens) * 200) / 200; if (v !== speck[k]) { speck[k] = v; x.style.scale = `${v} 1`; } });
      if (!stage || !reels) return;
      const at = inside(main, cur) * (SHOTS[main][reels.shape] - 1); reels.want(main, at); next?.want(main, at);
      const view = { zoom: still ? 1 : 1.045, x: still ? 0 : mouse.x, y: still ? 0 : mouse.y, focus: 0.5, cell: Math.max(small ? 9 : 10, w / 150) * dpr }, a = p < 1 ? picture(reels, i - 1, cur) : undefined, b = picture(reels, i, cur), fresh = next && picture(next, main, cur);
      const x = a ?? b, y = a ? b : undefined; if (!x) return;
      if (fresh) {
        turn = still ? 1 : turn + dt / 1.15; stage.draw(p < 0.5 && a ? a : b ?? x, fresh, turn, paper, view);
        if (turn >= 1) { reels.drop(); reels = next!; next = null; turn = 0; }
      } else stage.draw(x, y, still ? (p < 0.5 ? 0 : 1) : p, paper, view);
      if (!shown) { shown = true; box.classList.add('live'); }
      if (!still) { const k = motes(SHOTS[main].id, currentTheme() === 'dark', time, w, h, air, small); stage.letters(air, k.n, w, h, dpr, k.ink); }
      const away = clamp((cur - 0.35) / 1.15); if (title && away < 1) { letters.step(dt, away, time, still); stage.letters(letters.d, letters.count(), w, h, dpr, [1, 1, 1]); }
      // Buttons follow the dogs
      const here = p >= 1 || p <= 0 ? tracks?.[reels.shape][SHOTS[main].id] : undefined;
      for (const [id, btn] of buttons) {
        const list = here?.[id], v = list?.[Math.round(inside(main, cur) * (list.length - 1))]; if (!v) { if (btn.style.visibility !== 'hidden') btn.style.visibility = 'hidden'; continue; }
        const [px, py, ph] = stage.place(x.a, view, v[0], v[1], v[2]), size = clamp(ph * h, 44, h * 0.8), ok = px > 0 && px < 1 && py > 0.06 && py < 0.97 && ph * h > 26; btn.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { btn.style.width = btn.style.height = `${size.toFixed(0)}px`; btn.style.transform = `translate(${(px * w).toFixed(1)}px,${(py * h).toFixed(1)}px) translate(-50%,-50%)`; }
      }
      // A device that cannot keep up gets a slightly softer picture
      slow = mix(slow, raw > 30 && raw < 200 ? 1 : 0, 0.02); if (slow > 0.6 && quality > 0.6) { quality *= 0.8; slow = 0; lay(); }
    };
    const kick = () => { if (!frame && !dead) { last = performance.now(); frame = requestAnimationFrame(step); } };

    colours(); if (stage) reels = openReels(currentTheme(), shape(), keep(), () => {}); else box.classList.add('plain'); lay(); kick();
    fetch('/film/dogs.json').then((x) => (x.ok ? x.json() : null)).then((x) => { tracks = x; }).catch(() => {});
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse' && !e.buttons) return; const r = box.getBoundingClientRect(); letters.mouse.x = e.clientX - r.left; letters.mouse.y = e.clientY - r.top; if (e.pointerType === 'mouse') { mouse.tx = (e.clientX / w - 0.5) * 1.3; mouse.ty = (e.clientY / h - 0.5) * 1.3; } }, leave = () => { letters.mouse.x = letters.mouse.y = -999; };
    const off = onTheme((t) => { colours(); if (!stage || !reels) return; next?.drop(); next = null; turn = 0; if (reels.theme !== t) next = openReels(t, shape(), keep(), () => {}); kick(); });
    const size = new ResizeObserver(lay), eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }); size.observe(box); eye.observe(el);
    const lost = (e: Event) => { e.preventDefault(); box.classList.remove('live'); box.classList.add('plain'); dead = true; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', leave); document.addEventListener('visibilitychange', kick); cv.addEventListener('webglcontextlost', lost);
    return () => { dead = true; cancelAnimationFrame(frame); off(); size.disconnect(); eye.disconnect(); reels?.drop(); next?.drop(); removeEventListener('pointermove', move); removeEventListener('pointerup', leave); document.removeEventListener('visibilitychange', kick); cv.removeEventListener('webglcontextlost', lost); };
  }, []);

  const go = (i: number) => { const el = root.current!, h = pin.current!.clientHeight; window.scrollTo({ top: el.offsetTop + ((START[i] + (i ? SWAP * 0.7 : 0)) / SCREENS) * (el.offsetHeight - h), behavior: calm() ? 'auto' : 'smooth' }); };
  const everyone = found.length >= PACK;

  return (
    <section className="ride" ref={root} style={{ height: `${(SCREENS + 1) * 100}svh` }} aria-label="A motorcycle ride through six places">
      <div className="ride-pin" ref={pin}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="spots" ref={spots}>{ALL.map((d) => <button key={d.id} data-dog={d.id} style={{ visibility: 'hidden' }} aria-label={`Pat the ${d.name}`} onClick={(e) => pat(d, e)} className={found.includes(d.id) ? 'done' : ''}><i aria-hidden="true" /></button>)}</div>
        {children}
        <div className={`met${met ? ' on' : ''}`} role="status">{met && (everyone ? <p><b>You patted the whole pack</b>Lokie would like to <Link href="/chat">meet you too</Link></p> : <p><b>{met.name}</b>{met.says}</p>)}</div>
        <nav className="route-bar" ref={bar} aria-label="Places on the ride">
          <ol>{SHOTS.map((s, i) => <li key={s.id} style={{ flexGrow: s.screens }}><button onClick={() => go(i)} aria-current={i === place}><span>{s.name}</span><b><i /></b></button></li>)}</ol>
          <p className="pack" title="Dogs patted so far"><PawPrint size={18} aria-hidden="true" /><span>{found.length}<i> / {PACK}</i></span></p>
        </nav>
      </div>
    </section>
  );
}
