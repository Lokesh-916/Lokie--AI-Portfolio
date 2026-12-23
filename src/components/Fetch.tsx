/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import { calm, clamp } from '@/lib/theme';

const POSES = ['sit', 'run', 'jump', 'sleep', 'wave', 'surprised'] as const;
type Pose = (typeof POSES)[number];

/** Drag the ball and let go. Lokie runs after it, brings it back, and falls asleep if nobody plays. */
export function Fetch({ children }: { children?: React.ReactNode }) {
  const field = useRef<HTMLDivElement>(null), dogEl = useRef<HTMLButtonElement>(null), ballEl = useRef<HTMLButtonElement>(null), [score, setScore] = useState(0), toss = useRef<() => void>(() => {});

  useEffect(() => {
    const el = field.current!, dog = dogEl.current!, ball = ballEl.current!, imgs = Object.fromEntries(Array.from(dog.querySelectorAll('img')).map((i) => [i.dataset.pose!, i])) as Record<Pose, HTMLImageElement>;
    let w = 1, h = 1, frame = 0, last = 0, seen = false, idle = 0, pose: Pose = 'sit', face = 1, hold = 0, mode: 'rest' | 'chase' | 'carry' = 'rest', trail: [number, number, number][] = [], held = false, gx = 0, gy = 0;
    const d = { x: -160 }, b = { x: 0, y: 0, vx: 0, vy: 0, a: 0 }, R = 19, home = () => w * (w < 700 ? 0.3 : 0.24), rest = () => home() + (w < 700 ? 96 : 130), reach = () => dog.offsetWidth * 0.34;
    const wear = (p: Pose) => { if (p === pose) return; imgs[pose].hidden = true; pose = p; imgs[p].hidden = false; dog.dataset.pose = p; ball.style.opacity = p === 'jump' ? '0' : '1'; };
    const size = () => { w = el.clientWidth; h = el.clientHeight; if (d.x < 0 || mode === 'rest') { d.x = home(); if (!held) { b.x = rest(); b.y = h - R; b.vx = b.vy = 0; } } b.x = clamp(b.x, R, w - R); paint(); };
    const paint = () => { dog.style.transform = `translate(${d.x.toFixed(1)}px,0) translateX(-50%) scaleX(${face})`; ball.style.transform = `translate(${(b.x - 28).toFixed(1)}px,${(b.y - 28).toFixed(1)}px) rotate(${b.a.toFixed(0)}deg)`; };
    const go = () => { mode = 'chase'; idle = 0; hold = 0; kick(); };
    const step = (t: number) => {
      frame = 0; if (!seen || document.hidden) return; const dt = Math.min((t - last) / 1000, 0.033); last = t; const floor = h - R;
      if (held) { b.x = gx; b.y = gy; }
      else if (mode !== 'carry') {
        b.vy += 1900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt * 2.4;
        if (b.y > floor) { b.y = floor; b.vy = Math.abs(b.vy) > 90 ? -b.vy * 0.58 : 0; b.vx *= b.vy ? 0.86 : Math.exp(-dt * 1.5); }
        if (b.x < R || b.x > w - R) { b.x = clamp(b.x, R, w - R); b.vx *= -0.7; } if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * 0.4; }
      }
      if (hold > 0) hold -= dt;
      if (mode === 'chase' && !held && hold <= 0) {
        const gap = b.x - d.x, near = Math.abs(gap) < reach(), low = b.y > h - 80; if (Math.abs(gap) > 14) face = gap > 0 ? 1 : -1;
        if (!near) d.x += face * Math.min(Math.abs(gap) * 60, clamp(w * 0.62, 330, 720)) * dt;
        if (near && low) { mode = 'carry'; wear('run'); } else wear(near || (Math.abs(gap) < 170 && b.y < h - 150) ? 'jump' : 'run');
      } else if (mode === 'carry') {
        const gap = home() - d.x; if (Math.abs(gap) > 8) { face = gap > 0 ? 1 : -1; d.x += face * Math.min(Math.abs(gap) * 40, clamp(w * 0.4, 240, 440)) * dt; b.x = d.x + face * dog.offsetWidth * 0.4; b.y = h - dog.offsetHeight * 0.52; b.a += face * 90 * dt; }
        else { mode = 'rest'; face = 1; wear('wave'); hold = 1.8; b.vx = 150; b.vy = -160; setScore((s) => s + 1); }
      } else if (mode === 'rest') { idle += dt; if (held) { idle = 0; wear('surprised'); const f = gx > d.x ? 1 : -1; face = f; } else if (hold <= 0) wear(idle > 14 ? 'sleep' : 'sit'); }
      paint(); if (!(mode === 'rest' && pose === 'sleep' && !held)) frame = requestAnimationFrame(step);
    };
    const kick = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const spot = (e: PointerEvent) => { const r = el.getBoundingClientRect(); gx = clamp(e.clientX - r.left, R, r.width - R); gy = clamp(e.clientY - r.top, R, r.height - R); };
    const down = (e: PointerEvent) => { if (mode !== 'rest') return; held = true; ball.setPointerCapture(e.pointerId); spot(e); trail = [[gx, gy, e.timeStamp]]; hold = 0; kick(); };
    const move = (e: PointerEvent) => { if (!held) return; spot(e); trail.push([gx, gy, e.timeStamp]); if (trail.length > 6) trail.shift(); };
    const up = () => { if (!held) return; held = false; const a = trail[0], z = trail.at(-1)!, dt = Math.max(16, z[2] - a[2]) / 1000; b.vx = clamp((z[0] - a[0]) / dt, -1500, 1500); b.vy = clamp((z[1] - a[1]) / dt, -1500, 1200); if (Math.hypot(b.vx, b.vy) < 80) { b.vx = 620; b.vy = -780; } go(); };
    toss.current = () => { if (mode !== 'rest' || held) return; b.x = rest(); b.y = h - R - 4; b.vx = w * (0.5 + Math.random() * 0.3); b.vy = -760 - Math.random() * 260; go(); };
    const pat = () => { if (mode !== 'rest') return; idle = 0; wear(pose === 'sleep' ? 'surprised' : 'wave'); hold = 1.6; kick(); };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }), fit = new ResizeObserver(size); eye.observe(el); fit.observe(el);
    ball.addEventListener('pointerdown', down); ball.addEventListener('pointermove', move); ball.addEventListener('pointerup', up); ball.addEventListener('pointercancel', up); dog.addEventListener('click', pat); document.addEventListener('visibilitychange', kick); if (calm()) el.classList.add('calm');
    return () => { cancelAnimationFrame(frame); seen = false; eye.disconnect(); fit.disconnect(); ball.removeEventListener('pointerdown', down); ball.removeEventListener('pointermove', move); ball.removeEventListener('pointerup', up); ball.removeEventListener('pointercancel', up); dog.removeEventListener('click', pat); document.removeEventListener('visibilitychange', kick); };
  }, []);

  return (
    <div className="fetch" ref={field}>
      {children}
      <p className="hint" aria-live="polite">{score ? `Brought back ${score} ${score === 1 ? 'time' : 'times'}` : 'Drag the ball and let go'}</p>
      <button className="dog" ref={dogEl} data-pose="sit" aria-label="Pat Lokie">{POSES.map((p) => <img key={p} data-pose={p} src={`/lokie/${p}.webp`} alt="" hidden={p !== 'sit'} loading="lazy" draggable={false} />)}</button>
      <button className="ball" ref={ballEl} aria-label="Throw the ball for Lokie" onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toss.current(); } }}><svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="19" fill="#cfe23a" /><path d="M5 6C14 14 14 24 5 32M33 6C24 14 24 24 33 32" fill="none" stroke="#fff" strokeWidth="2.6" /></svg></button>
    </div>
  );
}
