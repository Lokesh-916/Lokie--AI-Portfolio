'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ICONS } from '@/content/icons';
import { calm, mix } from '@/lib/theme';

export interface Base { name: string; used?: { slug: string; name: string }[] }

/** Skills as the bases of a turning double strand. Drag it to spin, pick a base to see where it was used. */
export function Strand({ bases, small }: { bases: Base[]; small?: boolean }) {
  const box = useRef<HTMLDivElement>(null), art = useRef<HTMLCanvasElement>(null), [pick, setPick] = useState(0), hold = useRef(false);
  const list = bases.length % 2 ? [...bases, bases[0]] : bases, half = Math.max(small ? 9 : 14, list.length / 2);
  const rungs = Array.from({ length: half }, (_, i) => [(i * 2) % list.length, (i * 2 + 1) % list.length]);

  useEffect(() => {
    const el = box.current!, cv = art.current!, g = cv.getContext('2d')!, nodes = Array.from(el.querySelectorAll<HTMLElement>('.base')), n = nodes.length / 2, still = calm();
    let w = 1, h = 1, frame = 0, last = 0, seen = false, off = 0, speed = 26, held = false, px = 0, ink = '', hot = '', tone: number[][] = [];
    const size = () => { w = el.clientWidth; h = el.clientHeight; const d = Math.min(devicePixelRatio, 2); cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); const c = getComputedStyle(el); ink = c.getPropertyValue('--ink').trim(); hot = c.getPropertyValue('--hot').trim(); tone = [ink, hot, c.getPropertyValue('--bg').trim()].map((v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))); draw(); };
    const gap = () => Math.max(small ? 92 : 104, (w + 160) / n), twist = () => (w < 700 ? 0.0092 : 0.0066);
    const draw = () => {
      const s = gap(), all = s * n, A = h * (small ? 0.27 : 0.36), k = twist(); g.clearRect(0, 0, w, h);
      const at = (x: number, side: number) => { const a = x * k + off * 0.011 + (side ? Math.PI : 0); return [h / 2 + Math.sin(a) * A, Math.cos(a)] as const; };
      const rung = Array.from({ length: n }, (_, i) => ((((i * s + off) % all) + all) % all) - 80);
      const band = (front: boolean) => { for (const side of [0, 1]) for (let x = -20; x < w + 20; x += 5) { const [y, z] = at(x, side), [y2] = at(x + 6, side); if (z > 0 !== front) continue; const f = 0.2 + 0.4 * (z + 1); g.strokeStyle = `rgb(${tone[side].map((v, i) => Math.round(v * f + tone[2][i] * (1 - f))).join(' ')})`; g.lineWidth = 3 + 9 * (z + 1) / 2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y2); g.stroke(); } };
      band(false); g.globalAlpha = 0.28; g.strokeStyle = ink; g.lineWidth = 2; for (const x of rung) { const [a] = at(x, 0), [b] = at(x, 1); g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); } g.globalAlpha = 1; band(true);
      rung.forEach((x, i) => [0, 1].forEach((side) => { const [y, z] = at(x, side), e = nodes[i * 2 + side], f = (z + 1) / 2; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(0.56 + 0.5 * f).toFixed(3)})`; e.style.zIndex = String(Math.round(f * 20) + 1); e.style.setProperty('--far', (1 - f).toFixed(2)); }));
    };
    const step = (t: number) => { frame = 0; if (!seen || document.hidden) return; frame = requestAnimationFrame(step); const dt = Math.min((t - last) / 1000, 0.05); last = t; if (!held) { speed = mix(speed, hold.current || still ? 0 : 26, 1 - Math.exp(-dt * 2.4)); off += speed * dt; } draw(); };
    const kick = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(step); } };
    let lastT = 0;
    const down = (e: PointerEvent) => { held = true; px = e.clientX; speed = 0; lastT = e.timeStamp; }, move = (e: PointerEvent) => { if (!held) return; const d = e.clientX - px; px = e.clientX; off += d; speed = mix(speed, (d / Math.max(8, e.timeStamp - lastT)) * 1000, 0.5); lastT = e.timeStamp; }, up = () => { held = false; };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }), fit = new ResizeObserver(size), look = new MutationObserver(size); eye.observe(el); fit.observe(el); look.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('visibilitychange', kick);
    return () => { cancelAnimationFrame(frame); seen = false; eye.disconnect(); fit.disconnect(); look.disconnect(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('visibilitychange', kick); };
  }, [small]);

  const now = list[pick];
  return (
    <div className={`strand${small ? ' small' : ''}`}>
      <div className="helix" ref={box} onPointerEnter={(e) => { hold.current = e.pointerType === 'mouse'; }} onPointerLeave={() => { hold.current = false; }}>
        <canvas ref={art} aria-hidden="true" />
        {rungs.flatMap((r, i) => r.map((b, side) => { const again = i * 2 + side >= list.length, { name } = list[b]; return <button key={`${i}-${side}`} className="base" aria-hidden={again || undefined} tabIndex={again ? -1 : undefined} aria-pressed={b === pick} onClick={() => setPick(b)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setPick(b); }}>{ICONS[name] ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg> : <em>{name[0].toUpperCase()}</em>}<span>{name}</span></button>; }))}
      </div>
      {!small && <p className="used" aria-live="polite" key={now.name}><b>{now.name}</b>{now.used?.map((p) => <Link key={p.slug} href={`/work/${p.slug}`}>{p.name}</Link>)}</p>}
    </div>
  );
}
