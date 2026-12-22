'use client';

import { useEffect, useRef } from 'react';
import { calm, clamp } from '@/lib/theme';

/** A curving road that draws itself down the page as you scroll. */
export function Winding() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const line = el.querySelector<SVGPathElement>('.done')!;
    // The drawing is stretched to fit, so its real length has to be measured on screen
    let length = 0;
    const measure = () => {
      const w = el.clientWidth / 100, h = el.clientHeight / 100, total = line.getTotalLength();
      length = 0;
      let last = line.getPointAtLength(0);
      for (let i = 1; i <= 160; i++) {
        const p = line.getPointAtLength((total * i) / 160);
        length += Math.hypot((p.x - last.x) * w, (p.y - last.y) * h);
        last = p;
      }
      line.style.strokeDasharray = `${length} ${length + 100}`;
      draw();
    };
    const draw = () => {
      const r = el.getBoundingClientRect();
      const t = calm() ? 1 : clamp((innerHeight * 0.62 - r.top) / r.height);
      line.style.strokeDashoffset = String(length * (1 - t));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    addEventListener('scroll', draw, { passive: true });
    return () => { removeEventListener('scroll', draw); watch.disconnect(); };
  }, []);

  const d = 'M50 0C50 9 92 11 92 22S8 40 8 52S92 68 92 80S50 91 50 100';
  return (
    <svg ref={svg} className="winding" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
      <path d={d} className="done" />
    </svg>
  );
}
