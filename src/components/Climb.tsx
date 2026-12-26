'use client';

import { useEffect, useRef, useState } from 'react';
import { calm, clamp, mix, smooth } from '@/lib/theme';
import { EDUCATION } from '@/content/site';

const SCHOOLS = [...EDUCATION].reverse(), N = SCHOOLS.length;
// Camps on a 3000 by 900 mountain, one for each school, the first one lowest
const CAMPS = [[340, 742], [900, 640], [1480, 520], [2010, 372], [2560, 196]];
const TRAIL = `M-60 812C120 800 210 760 ${CAMPS[0]}S640 720 ${CAMPS[1]}S1210 600 ${CAMPS[2]}S1770 470 ${CAMPS[3]}S2330 300 ${CAMPS[4]}`;

/** Every classroom is a camp on the way up. Scrolling climbs the trail, with Lokie in front. */
export function Climb() {
  const root = useRef<HTMLDivElement>(null), [now, setNow] = useState(0);

  useEffect(() => {
    const el = root.current!, svg = el.querySelector<SVGSVGElement>('.mountain')!, line = svg.querySelector<SVGPathElement>('.walked')!, dog = svg.querySelector<SVGGElement>('.hiker')!, far = svg.querySelectorAll<SVGGElement>('.range');
    const total = line.getTotalLength(), pts = Array.from({ length: 301 }, (_, i) => line.getPointAtLength((total * i) / 300)); let frame = 0, at = -1, last = 0;
    // Where along the trail each camp sits
    const stops = CAMPS.map(([x]) => pts.findIndex((p) => p.x >= x - 1)).map((i) => (i < 0 ? 300 : i));
    const step = (t: number) => {
      frame = 0; const dt = Math.min(0.05, (t - last) / 1000); last = t; const r = el.getBoundingClientRect(), k = clamp(-r.top / Math.max(1, r.height - innerHeight)) * (N - 1);
      const a = Math.min(N - 2, Math.floor(k)), rest = smooth(0.18, 0.82, k - a), goal = mix(stops[a], stops[a + 1], rest); at = at < 0 || calm() ? goal : mix(at, goal, 1 - Math.exp(-dt * 7));
      const i = Math.min(299, Math.floor(at)), p = pts[i], q = pts[i + 1], x = mix(p.x, q.x, at - i), y = mix(p.y, q.y, at - i), tilt = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      const tall = innerHeight > innerWidth, h = tall ? 760 : 900, w = Math.min(3000, (h * svg.clientWidth) / svg.clientHeight), left = clamp(x - w * (tall ? 0.5 : 0.62), 0, 3000 - w), top = tall ? clamp(y - 470, -290, 240) : clamp(y - 430, -140, 0);
      svg.setAttribute('viewBox', `${left.toFixed(1)} ${top.toFixed(1)} ${w.toFixed(1)} ${h}`); far.forEach((g, n) => g.setAttribute('transform', `translate(${(left * [0.72, 0.42][n]).toFixed(1)} 0)`));
      line.style.strokeDasharray = `${(at / 300) * total} ${total}`; dog.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tilt * 0.6).toFixed(1)})`);
      const going = Math.abs(goal - at) > 0.25; dog.classList.toggle('going', going); setNow(clamp(Math.round(k), 0, N - 1)); if (going) kick();
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame((t) => { if (t - last > 200) last = t - 16; step(t); }); };
    kick(); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', kick); removeEventListener('resize', kick); };
  }, []);

  const go = (i: number) => { const el = root.current!; scrollTo({ top: el.offsetTop + (i / (N - 1)) * (el.offsetHeight - innerHeight), behavior: calm() ? 'auto' : 'smooth' }); };

  return (
    <section className="climb" ref={root} style={{ '--stops': N - 1 } as React.CSSProperties} aria-label="My schools, from the first to the latest">
      <div className="pin">
        <svg className="mountain" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle className="orb" cx="2700" cy="120" r="74" />
          <g className="range r0"><path d="M-200 900V560L60 470L210 520L420 380L560 450L760 300L930 420L1120 330L1300 430L1520 270L1720 400L1900 320L2150 460L2400 340L2700 470L3300 380V1100Z" /><path className="snow" d="M760 300L700 352L742 344L770 372L800 340L838 356ZM1520 270L1450 326L1496 318L1526 350L1560 312L1602 328ZM420 380L374 415L410 408L432 428L468 412Z" /></g>
          <g className="range r1"><path d="M-200 900V680L120 610L330 660L560 540L760 620L1010 500L1260 610L1500 470L1760 590L2050 440L2330 560L2600 430L3300 560V1100Z" /></g>
          <path className="hill" d="M-60 830C120 818 210 782 340 762S640 742 900 662S1210 622 1480 544S1770 492 2010 396S2330 324 2560 220C2660 176 2740 90 2806 60C2870 104 2930 190 3060 240V1100H-60Z" /><path className="snow" d="M2806 60C2768 78 2730 116 2690 152L2744 138L2782 166L2822 128L2872 158L2908 146C2872 116 2840 84 2806 60Z" />
          {TREES.map(([x, y, k], i) => <path key={i} className={`fir f${i % 3}`} d={`M${x} ${y - 92 * k}L${x + 26 * k} ${y - 38 * k}H${x + 13 * k}L${x + 34 * k} ${y}H${x - 34 * k}L${x - 13 * k} ${y - 38 * k}H${x - 26 * k}Z`} />)}
          <path className="trail" d={TRAIL} /><path className="walked" d={TRAIL} />
          {CAMPS.map(([x, y], i) => <g key={x} className={`camp${i <= now ? ' on' : ''}`}><path className="tent" d={`M${x + 34} ${y - 2}L${x + 74} ${y - 66}L${x + 120} ${y - 14}Z`} /><path className="flap" d={`M${x + 62} ${y - 6}L${x + 74} ${y - 66}L${x + 84} ${y - 9}Z`} /><path className="pole" d={`M${x} ${y}V${y - 122}`} /><path className="flag" d={`M${x} ${y - 122}L${x + 62} ${y - 102}L${x} ${y - 82}Z`} /><circle cx={x} cy={y} r="13" /></g>)}
          <g className="hiker"><image href="/lokie/run.webp" x="-66" y="-112" width="124" height="115" /></g>
        </svg>
        <div className="camps">{SCHOOLS.map((e, i) => (
          <article key={e.school} className={i === now ? 'on' : ''} inert={i !== now}>
            <p className="when">{e.from} to {e.to}</p><h2>{e.school}</h2><p className="lead">{e.course}, {e.place}</p>
            {e.score && <dl><div><dd>{e.score}</dd><dt>{e.scoreLabel}</dt></div>{e.latest && <div><dd>{e.latest.value}</dd><dt>{e.latest.label}</dt></div>}</dl>}
          </article>
        ))}</div>
        <div className="heights" role="group" aria-label="Jump to a school">{SCHOOLS.map((e, i) => <button key={e.school} aria-current={i === now} aria-label={e.school} onClick={() => go(i)}><i />{e.from}</button>)}</div>
      </div>
    </section>
  );
}
/** Firs along the slope: x, ground height and size */
const TREES = [[70, 832, 1.1], [150, 836, 0.8], [470, 768, 1.2], [560, 764, 0.9], [640, 770, 1.35], [720, 742, 0.8], [1050, 648, 1.1], [1130, 650, 1.4], [1230, 628, 0.9], [1320, 612, 1.15], [1620, 526, 0.95], [1700, 520, 1.2], [1800, 494, 0.8], [2130, 366, 0.7], [2210, 356, 0.85]];
