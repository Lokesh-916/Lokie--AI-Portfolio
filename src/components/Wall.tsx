'use client';

import { useEffect, useRef } from 'react';
import type { DoodleName } from '@/content/doodles';
import { calm, onTheme } from '@/lib/theme';
import { can } from '@/spray/can';
import { cloud, doodle, fill, letters, PAINT, puff, type Paint, type Puff } from '@/spray/paint';

interface Drip { x: number; y: number; end: number; r: number; c: string; v: number }

/**
 * A stretch of wall. Boxes inside it say what gets painted where:
 * data-letters for big lettering, data-doodle for a drawing, data-spray for handwriting.
 */
export function Wall({ children, className = '', ...rest }: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLElement>) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, c = cv.getContext('2d')!, still = calm(); let queue: Puff[] = [], at = 0, drips: Drip[] = [], pending: Drip[] = [], id = 0, seen = false, near = false, w = 0, h = 0, dpr = 1, rate = 20, width = 0, dead = false;
    const plan = () => {
      const base = el.getBoundingClientRect(); w = base.width; h = base.height; width = innerWidth; dpr = Math.min(devicePixelRatio, innerWidth < 860 ? 1.5 : 1.25); cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); queue = []; at = 0; drips = []; pending = [];
      const box = (e: Element) => { const r = e.getBoundingClientRect(); return new DOMRect(r.x - base.x, r.y - base.y, r.width, r.height); }, night = document.documentElement.dataset.theme === 'dark', col = (v?: string) => PAINT[(v ?? 'o') as Paint];
      const run = (x: number, y: number, r: number, colour: string, i: number) => pending.push({ x, y, end: y + r * (7 + ((i * 7.3) % 11)), r, c: colour, v: 16 + ((i * 13) % 26) });
      el.querySelectorAll<HTMLElement>('[data-cloud]').forEach((e) => { const b = box(e); queue.push(...cloud(b.x, b.y, b.width, b.height, col(e.dataset.cloud))); });
      el.querySelectorAll<HTMLElement>('[data-letters]').forEach((e) => {
        const b = box(e), rows = e.dataset.letters!.split('|'), [f1, f2] = (e.dataset.fade ?? 'yo').split('').map(col), a = letters('', b, w, h, dpr, [f1, f2], rows), pad = a.size * 0.14; queue.push(...fill(a.img, b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2)); a.bottom.forEach(([x, y], i) => i % 2 === 0 && run(x + a.size * 0.1, y + a.size * 0.09, Math.max(2, a.size * 0.011), PAINT.k, i));
      });
      el.querySelectorAll<HTMLElement>('[data-doodle]').forEach((e) => { const b = box(e), s = Math.min(b.width, b.height), x = b.x + (b.width - s) / 2, y = b.y + (b.height - s) / 2, p = doodle(e.dataset.doodle as DoodleName, x, y, s, col(e.dataset.c)); queue.push(...p); for (let i = 1; i < 6; i++) { const q = p[Math.floor((p.length * 0.45 * i) / 6)]; run(q.x, q.y + s * 0.03, Math.max(1.8, s * 0.006), col(e.dataset.c), i); } });
      // Handwriting is painted exactly over its own text, which stays in the page for reading and search
      const words = el.querySelectorAll<HTMLElement>('[data-spray] > span'); if (words.length) {
        const art = document.createElement('canvas'); art.width = cv.width; art.height = cv.height; const g = art.getContext('2d')!; g.scale(dpr, dpr); g.textBaseline = 'middle'; const lines = new Map<number, DOMRect>();
        words.forEach((s) => { const b = box(s), st = getComputedStyle(s), own = s.parentElement!.dataset.spray; g.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; g.fillStyle = own ? col(own) : night ? PAINT.w : PAINT.k; g.shadowColor = g.fillStyle; g.shadowBlur = parseFloat(st.fontSize) * 0.012 * dpr; g.fillText(s.textContent!, b.x, b.y + b.height * 0.54); g.fillText(s.textContent!, b.x + 0.8, b.y + b.height * 0.54); const l = lines.get(Math.round(b.y)); lines.set(Math.round(b.y), l ? new DOMRect(l.x, l.y, b.right - l.x, l.height) : b); });
        lines.forEach((l) => { queue.push(...fill(art, l.x - 14, l.y, l.width + 40, l.height)); run(l.x + l.width * 0.3, l.y + l.height * 0.66, 2, night ? PAINT.w : PAINT.k, 3); });
      }
      rate = Math.max(6, queue.length / 95);
    };
    const drop = (d: Drip, dt: number) => { const y = Math.min(d.end, d.y + d.v * dt * Math.max(0.12, (d.end - d.y) / 60)); c.strokeStyle = c.fillStyle = d.c; c.lineCap = 'round'; c.lineWidth = d.r * 1.5; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, y + 0.2); c.stroke(); c.beginPath(); c.arc(d.x, y, d.r, 0, 7); c.fill(); d.y = y; return d.end - y > 0.6; };
    let last = 0; const step = (t: number) => {
      id = 0; if (dead) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      if (seen) { const to = Math.min(queue.length, at + rate * dt * 60); for (; at < to; at++) puff(c, queue[at], dpr); if (at >= queue.length && pending.length && Math.random() < dt * 2.2) drips.push(pending.shift()!); }
      drips = drips.filter((d) => drop(d, dt)); if (hold) { const s = hold; if (t - s.t > 260) { s.t = t; drips.push({ x: s.x + (Math.random() - 0.5) * 12, y: s.y + 8, end: s.y + 60 + Math.random() * 130, r: 2.2, c: PAINT[can.c], v: 40 }); } }
      if (near && (at < queue.length || pending.length || drips.length || hold)) go();
    }; const go = () => { if (!id && !dead) { last = performance.now(); id = requestAnimationFrame(step); } };
    const finish = () => { for (; at < queue.length; at++) puff(c, queue[at], dpr); [...pending, ...drips].forEach((d) => { while (drop(d, 1)); }); pending = []; drips = []; };
    const redo = () => { plan(); if (seen || still) { seen = true; finish(); } };

    // Hold and drag anywhere on the wall to paint on it
    let hold: { x: number; y: number; t: number } | null = null; const spot = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.x, e.clientY - b.y]; };
    const down = (e: PointerEvent) => { if (e.button || (e.pointerType !== 'mouse' && !can.on) || (e.target as Element).closest('a,button,input,form,.poster')) return; const [x, y] = spot(e); hold = { x, y, t: performance.now() }; puff(c, { x, y, r: 17, c: PAINT[can.c], dust: 16 }, dpr); can.used(); go(); };
    const move = (e: PointerEvent) => { if (!hold) return; const [x, y] = spot(e), d = Math.hypot(x - hold.x, y - hold.y), n = Math.max(1, Math.floor(d / 5)), r = Math.max(9, 18 - d * 0.12); for (let i = 1; i <= n; i++) puff(c, { x: hold.x + ((x - hold.x) * i) / n, y: hold.y + ((y - hold.y) * i) / n, r, c: PAINT[can.c], dust: 2 }, dpr); hold = { x, y, t: d > 3 ? performance.now() : hold.t }; };
    const up = () => { hold = null; };
    let timer = 0; const resize = () => { if (innerWidth === width) return; clearTimeout(timer); timer = window.setTimeout(redo, 160); };
    let watch: IntersectionObserver | null = null; document.fonts.ready.then(() => { if (dead) return; plan(); if (still) { seen = true; finish(); } el.classList.add('painted'); watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (e.isIntersecting && (e.intersectionRect.height > innerHeight * 0.38 || e.intersectionRatio > 0.32)) { seen = true; el.classList.add('in'); } if (near) go(); }, { threshold: [0, 0.2, 0.35, 0.5, 0.65, 0.8] }); watch.observe(el); });
    const off = onTheme(redo); el.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', resize); addEventListener('wall:clean', redo);
    return () => { dead = true; cancelAnimationFrame(id); clearTimeout(timer); watch?.disconnect(); off(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', resize); removeEventListener('wall:clean', redo); };
  }, []);

  return <section ref={root} className={`wall ${className}`} {...rest}><canvas ref={canvas} className="paint" aria-hidden="true" />{children}</section>;
}

/** Text that gets sprayed on. Every word is a box so the paint lands in the right place. */
export function Sprayed({ text, c, as: Tag = 'h2' }: { text: string; c?: Paint; as?: 'h1' | 'h2' }) {
  return <Tag className="tag" data-spray={c ?? ''}>{text.split(' ').map((w, i) => <span key={i}>{w}{' '}</span>)}</Tag>;
}
