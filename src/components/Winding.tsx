/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef } from 'react';
import { calm, clamp, mix } from '@/lib/theme';

/** A curving road that draws itself down the page as you scroll, with the bike at its tip. */
export function Winding() {
  const svg = useRef<SVGSVGElement>(null), bike = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = svg.current!, rider = bike.current!, line = el.querySelector<SVGPathElement>('.done')!, N = 240; let pts: number[][] = [], length = 1, now = -1, frame = 0, face = 1, lean = 0;
    // The drawing is stretched to fit, so its real length has to be measured on screen
    const measure = () => {
      const w = el.clientWidth / 100, h = el.clientHeight / 100, total = line.getTotalLength(); length = 0; pts = [];
      for (let i = 0; i <= N; i++) { const p = line.getPointAtLength((total * i) / N), x = p.x * w, y = p.y * h; if (i) length += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); pts.push([x, y, length]); }
      line.style.strokeDasharray = `${length} ${length + 100}`; now = -1; kick();
    };
    // The tip stays at reading height, wherever the road bends
    const step = () => {
      frame = 0; const r = el.getBoundingClientRect(), aim = innerHeight * 0.6 - r.top; let goal = length; if (!calm()) { const i = pts.findIndex((p) => p[1] >= aim); goal = i < 0 ? length : pts[i][2]; }
      now = now < 0 || calm() ? goal : mix(now, goal, 0.12); line.style.strokeDashoffset = String(length - now);
      const i = Math.max(1, pts.findIndex((p) => p[2] >= now - 0.01)), a = pts[i - 1], b = pts[i] ?? a, k = clamp((now - a[2]) / Math.max(0.01, b[2] - a[2])), dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.abs(dx) > 0.4) face = dx > 0 ? 1 : -1;
      lean = mix(lean, clamp((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI, 0, 16), 0.1); rider.style.transform = `translate(${mix(a[0], b[0], k).toFixed(1)}px,${mix(a[1], b[1], k).toFixed(1)}px) translate(-50%,-78%) scaleX(${face}) rotate(${lean.toFixed(1)}deg)`; rider.style.opacity = '1';
      if (Math.abs(goal - now) > 0.4) kick();
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(step); }, watch = new ResizeObserver(measure); watch.observe(el); addEventListener('scroll', kick, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', kick); watch.disconnect(); };
  }, []);

  const d = 'M50 0C50 9 92 11 92 22S8 40 8 52S92 68 92 80S50 91 50 100';
  return (
    <div className="winding" aria-hidden="true">
      <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none"><path d={d} /><path d={d} className="done" /></svg>
      <img ref={bike} src="/load/bike.webp" alt="" width={450} height={300} />
    </div>
  );
}
