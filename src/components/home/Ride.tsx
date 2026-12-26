'use client';

import { Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DOGS, FRAMES, METRES, PLACES, SCREENS, STRIP, metresAt, type Dog, type Tracks } from '@/content/ride';
import { calm, clamp, currentTheme, mix, onTheme, smooth } from '@/lib/theme';
import { Reel, type Film } from '@/lib/reel';
import { Strip, canStrip } from '@/lib/strip';
import { startEngine, type Engine } from '@/ride/engine';
import { openLetters } from '@/ride/letters';
import { motes } from '@/ride/motes';
import { openStage, type Shown } from '@/ride/stage';

type Shape = keyof typeof FRAMES;
/** The bike parks here */
const PARKED = 226;

function paws(host: HTMLElement, x: number, y: number) {
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i'); p.className = 'paw'; p.style.left = `${x}px`; p.style.top = `${y}px`; host.appendChild(p);
    const a = -Math.PI / 2 + (i - 4) * 0.32, r = 90 + (i % 3) * 46;
    p.animate([{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1) rotate(${(i - 4) * 16}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.15}px), calc(-50% + ${Math.sin(a) * r + 70}px)) scale(0.7) rotate(${(i - 4) * 26}deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(0.2,0.8,0.3,1)' }).onfinish = () => p.remove();
  }
}

/** The film on the home page. Scrolling moves one unbroken shot along the road, and the words sit on top as normal page content. */
export function Ride({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), spots = useRef<HTMLDivElement>(null), motor = useRef<Engine | null>(null);
  const [loud, setLoud] = useState(false), [found, setFound] = useState<string[]>([]), [met, setMet] = useState<Dog | null>(null);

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
    const beats = Array.from(box.querySelectorAll<HTMLElement>('.beat')).map((b) => ({ b, from: Number(b.dataset.from), to: Number(b.dataset.to), on: false }));
    const title = box.querySelector<HTMLElement>('.ghost'), buttons = new Map(Array.from(spots.current!.querySelectorAll<HTMLElement>('button')).map((b) => [b.dataset.dog!, b]));
    const phone = () => box.clientWidth < 800 || box.clientWidth < box.clientHeight;
    const letters = openLetters(phone());
    let small = phone(), w = 1, h = 1, dpr = 1, frame = 0, last = 0, cur = -1, pace = 0, time = 0, told = -99, dead = false, shown = false, seen = true, tracks: Tracks | null = null, hush = 0, quality = 1, slow = 0, stale = false;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, air = new Float32Array(130 * 4);
    let reel: Film | null = null, next: Film | null = null, turn = 0, shape: Shape = 'wide', video = false;      // next is the other theme on its way in
    const open = (theme: string) => { shape = box.clientWidth < box.clientHeight ? 'tall' : 'wide'; const base = `/ride/${theme}/${shape}`; return video ? new Strip(`${base}/v3`, STRIP, small ? 3 : 4, plainer) : new Reel(base, FRAMES[shape], small ? 10 : 16); };
    // A decoder that gives up is replaced by single pictures
    const plainer = () => { if (!video || dead) return; video = false; shown = false; next?.drop(); next = null; turn = 0; reel?.drop(); reel = open(currentTheme()); kick(); };

    const lay = () => {
      small = phone(); w = box.clientWidth; h = box.clientHeight; dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.6) * quality; stage?.size(Math.round(w * dpr), Math.round(h * dpr));
      if (title) document.fonts.ready.then(() => { if (dead) return; const r = title.getBoundingClientRect(), t = box.getBoundingClientRect(), size = parseFloat(getComputedStyle(title).fontSize); letters.lay(Array.from(title.querySelectorAll('span')).map((x) => x.textContent!), w, h, { x: r.left - t.left, y: r.top - t.top, size }); });
      if (reel && shape !== (w < h ? 'tall' : 'wide')) { reel.drop(); next?.drop(); next = null; reel = open(currentTheme()); }
    };

    const picture = (r: Film, at: number): Shown | undefined => {
      const f = (at / METRES) * (r.n - 1), q = Math.round(f), held = mix(f, q, hush), a = Math.floor(held), m = smooth(0.1, 0.9, held - a), A = r.exact(a), B = r.exact(a + 1); r.aim(f, dir);
      if (A && B && m > 0.02 && m < 0.98) return { a: A, b: B, m }; const one = (m >= 0.5 ? B : A) ?? A ?? B ?? r.near(f); return one && { a: one, m: 0 };
    };
    let dir = 1;

    const step = (t: number) => {
      if (dead) return; frame = 0; if (!seen || document.hidden) { motor.current?.drive(0, 0, 0.1); return; } frame = requestAnimationFrame(step);
      const dt = Math.min((t - last) / 1000, 0.05), raw = (t - last); last = t; time += dt; if (stale) { stale = false; lay(); }      // resizing wipes the canvas, so it only happens right before a new picture is drawn
      const r = el.getBoundingClientRect(), goal = metresAt(-r.top / (r.height - h)), before = cur, gap = goal - cur;
      // The camera glides after the scroll, with a top speed, so a flick of the wheel is still one smooth move
      if (cur < 0 || still) cur = goal; else { const top = Math.max(30, Math.abs(gap) * 1.8), want = Math.max(-top, Math.min(top, gap * 5.5)); pace = mix(pace, want, 1 - Math.exp(-dt * 9)); cur = clamp((cur + pace * dt) / METRES) * METRES; }
      const moved = cur - before; if (Math.abs(moved) > 0.004) dir = moved > 0 ? 1 : -1;
      motor.current?.drive(Math.min(1, Math.abs(pace) / 24), cur > PARKED - 6 ? clamp((PARKED + 2 - cur) / 8) : 1, dt);
      hush = still ? 1 : clamp(hush + (Math.abs(moved) < 0.008 ? dt * 2.2 : -dt * 6));
      mouse.x = mix(mouse.x, mouse.tx + Math.sin(time * 0.23) * 0.35, 1 - Math.exp(-dt * 3)); mouse.y = mix(mouse.y, mouse.ty + Math.cos(time * 0.19) * 0.3, 1 - Math.exp(-dt * 3));
      for (const b of beats) { const on = cur >= b.from && cur <= b.to; if (on !== b.on) { b.on = on; b.b.classList.toggle('on', on); b.b.inert = !on; } }
      if (Math.abs(cur - told) > 1) { told = cur; dispatchEvent(new CustomEvent('ride', { detail: cur })); }      // Lokie's questions follow the ride
      if (!stage || !reel) return;
      const view = { zoom: still ? 1 : 1.045, x: still ? 0 : mouse.x, y: still ? 0 : mouse.y, focus: 0.5 }, now = picture(reel, cur), fresh = next ? picture(next, cur) : undefined; if (!now) return;
      if (fresh) turn = still ? 1 : turn + dt / 0.9;
      stage.draw(now, fresh, smooth(0, 1, turn), view); if (fresh && turn >= 1) { reel.drop(); reel = next!; next = null; turn = 0; }
      if (!shown) { shown = true; box.classList.add('live'); }
      let i = PLACES.length - 1; while (i && cur < PLACES[i].from) i--; const edge = Math.min(i ? cur - PLACES[i].from : 99, i < PLACES.length - 1 ? PLACES[i + 1].from - cur : 99);
      if (!still) { const k = motes(PLACES[i].id, currentTheme() === 'dark', time, w, h, air, small, clamp(edge / 6)); stage.letters(air, k.n, w, h, dpr, k.ink); }
      const away = clamp((cur - 2.5) / 9); if (title && away < 1) { letters.step(dt, away, time, still); stage.letters(letters.d, letters.count(), w, h, dpr, [1, 1, 1]); }
      // An unseen button follows each dog
      const at = (cur / METRES) * (STRIP - 1) / 2;
      for (const [id, btn] of buttons) {
        const k = tracks?.[shape][id], v = k?.at[Math.round(at) - k.from]; if (!v) { if (btn.style.visibility !== 'hidden') btn.style.visibility = 'hidden'; continue; }
        const [px, py, ph] = stage.place(now.a, view, v[0], v[1], v[2]), size = clamp((ph * h) / h, 44 / h, 0.8) * h, ok = px > 0 && px < 1 && py > 0.06 && py < 0.97 && ph * h > 22; btn.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { btn.style.width = btn.style.height = `${size.toFixed(0)}px`; btn.style.transform = `translate(${(px * w).toFixed(1)}px,${(py * h).toFixed(1)}px) translate(-50%,-50%)`; }
      }
      // A device that cannot keep up gets a slightly softer picture
      slow = mix(slow, raw > 30 && raw < 200 ? 1 : 0, 0.02); if (slow > 0.6 && quality > 0.6) { quality *= 0.8; slow = 0; stale = true; }
    };
    const kick = () => { if (!frame && !dead) { last = performance.now(); frame = requestAnimationFrame(step); } };

    if (!stage) box.classList.add('plain'); lay(); kick();
    if (stage) canStrip().then((yes) => { if (dead) return; video = yes; reel = open(currentTheme()); kick(); });
    fetch('/ride/dogs.json').then((x) => (x.ok ? x.json() : null)).then((x) => { tracks = x; }).catch(() => {});
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse' && !e.buttons) return; const r = box.getBoundingClientRect(); letters.mouse.x = e.clientX - r.left; letters.mouse.y = e.clientY - r.top; if (e.pointerType === 'mouse') { mouse.tx = (e.clientX / w - 0.5) * 1.3; mouse.ty = (e.clientY / h - 0.5) * 1.3; } }, leave = () => { letters.mouse.x = letters.mouse.y = -999; };
    const off = onTheme((t) => { if (!stage || !reel) return; next?.drop(); next = null; turn = 0; if (!reel.base.includes(`/${t}/`)) next = open(t); kick(); });
    const hide = () => { if (document.hidden) motor.current?.drive(0, 0, 0.1); kick(); };
    const size = new ResizeObserver(() => { stale = true; kick(); }), eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }); size.observe(box); eye.observe(el);
    const lost = (e: Event) => { e.preventDefault(); box.classList.remove('live'); box.classList.add('plain'); dead = true; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', leave); document.addEventListener('visibilitychange', hide); cv.addEventListener('webglcontextlost', lost);
    return () => { dead = true; cancelAnimationFrame(frame); off(); size.disconnect(); eye.disconnect(); reel?.drop(); next?.drop(); motor.current?.stop(); motor.current = null; removeEventListener('pointermove', move); removeEventListener('pointerup', leave); document.removeEventListener('visibilitychange', hide); cv.removeEventListener('webglcontextlost', lost); };
  }, []);

  const key = () => { if (motor.current) { motor.current.stop(); motor.current = null; setLoud(false); } else { motor.current = startEngine(); setLoud(true); } };

  return (
    <section className="ride" ref={root} style={{ '--long': SCREENS } as React.CSSProperties} aria-label="One long motorcycle ride, from green hills to a camp under snow peaks">
      <div className="ride-pin" ref={pin}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="spots" ref={spots}>{DOGS.map((d) => <button key={d.id} data-dog={d.id} style={{ visibility: 'hidden' }} aria-label={`Pat the ${d.name}`} onClick={(e) => pat(d, e)} />)}</div>
        {children}
        <div className={`met${met ? ' on' : ''}`} role="status">{met && (found.length >= DOGS.length ? <p><b>You patted the whole pack</b>Lokie would like to <Link href="/chat">meet you too</Link></p> : <p><b>{met.name}</b>{met.says}</p>)}</div>
        <button className={`ignition${loud ? ' on' : ''}`} onClick={key} aria-pressed={loud}>{loud ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}<span>{loud ? 'Engine on' : 'Start the engine'}</span></button>
      </div>
    </section>
  );
}
