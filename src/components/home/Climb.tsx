'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { clamp } from '@/lib/theme';
import { ride } from '@/world/ride';
import { END, noise, roadY, STOP } from '@/world/route';

const W = 1000, H = 60, TOP = roadY(END) + 34;
const x = (s: number) => (s / END) * W, y = (s: number) => H - 6 - ((roadY(s) + noise(s * 0.022, 4) * 46) / TOP) * (H - 14);
const LINE = 'M' + Array.from({ length: 101 }, (_, i) => `${x((i / 100) * END).toFixed(1)} ${y((i / 100) * END).toFixed(1)}`).join('L');
const NAMES: Record<string, string> = { start: 'Start', 'mr-video': 'MR. Video', 'case-diary': 'Case Diary', protoflow: 'ProtoFlow', sevasetu: 'SevaSetu', croporia: 'Croporia', 'deep-dehazing': 'Deep Dehazing', stones: 'Experience', camp: 'Camp' };

/** Wind and a single-cylinder thump, made on the spot. Nothing plays until someone asks. */
function engineSound() {
  const a = new AudioContext(), out = a.createGain(); out.gain.value = 0; out.connect(a.destination); out.gain.linearRampToValueAtTime(0.5, a.currentTime + 0.8);
  const noiseBuf = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = noiseBuf.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * 0.04) / 1.02; d[i] = v * 3; }
  const wind = a.createBufferSource(), wf = a.createBiquadFilter(), wg = a.createGain(); wind.buffer = noiseBuf; wind.loop = true; wf.type = 'bandpass'; wf.frequency.value = 420; wg.gain.value = 0.25; wind.connect(wf).connect(wg).connect(out); wind.start();
  const osc = a.createOscillator(), beat = a.createOscillator(), bg = a.createGain(), low = a.createBiquadFilter(), eg = a.createGain(); osc.type = 'sawtooth'; beat.type = 'square'; low.type = 'lowpass'; low.frequency.value = 190; bg.gain.value = 0.5; eg.gain.value = 0.16; beat.connect(bg).connect(eg.gain); osc.connect(low).connect(eg).connect(out); osc.start(); beat.start();
  const timer = setInterval(() => { const f = clamp(Math.abs(ride.speed) / 30), t = a.currentTime, camp = ride.at > 1238 ? 0 : 1; osc.frequency.setTargetAtTime(46 + f * 62, t, 0.15); beat.frequency.setTargetAtTime(11 + f * 24, t, 0.15); eg.gain.setTargetAtTime((0.10 + f * 0.13) * camp, t, 0.2); bg.gain.setTargetAtTime(0.09 * camp, t, 0.2); wf.frequency.setTargetAtTime(320 + f * 700, t, 0.3); wg.gain.setTargetAtTime(0.18 + f * 0.5, t, 0.3); }, 90);
  return () => { clearInterval(timer); out.gain.setTargetAtTime(0, a.currentTime, 0.12); setTimeout(() => a.close(), 700); };
}

/** The climb as an elevation profile. Drag it to ride anywhere. */
export function Climb() {
  const bar = useRef<HTMLDivElement>(null), dot = useRef<SVGGElement>(null), fill = useRef<SVGRectElement>(null), stop = useRef<(() => void) | null>(null);
  const [loud, setLoud] = useState(false), [name, setName] = useState('Start');

  useEffect(() => {
    let id = 0, last = '';
    const move = () => { if (!dot.current) return; id = requestAnimationFrame(move); const s = clamp(ride.at || ride.target, 0, END); dot.current!.setAttribute('transform', `translate(${x(s).toFixed(1)} ${y(s).toFixed(1)})`); fill.current!.setAttribute('width', x(s).toFixed(1)); const n = Object.entries(STOP).reduce((p, q) => (Math.abs(q[1] - s) < Math.abs(p[1] - s) ? q : p))[0]; bar.current!.parentElement!.classList.toggle('away', s > 1236); if (n !== last) { last = n; setName(NAMES[n]); } };
    move();
    return () => { cancelAnimationFrame(id); stop.current?.(); };
  }, []);

  const go = (clientX: number) => {
    const r = bar.current!.getBoundingClientRect(), s = clamp((clientX - r.left) / r.width) * END;
    const marks = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((el) => { const b = el.getBoundingClientRect(); return [Number(el.dataset.stop), b.top + scrollY + b.height / 2 - innerHeight / 2]; });
    let i = 0; while (i < marks.length - 2 && marks[i + 1][0] < s) i++;
    const [a, b] = [marks[i], marks[i + 1]]; scrollTo({ top: a[1] + ((s - a[0]) / (b[0] - a[0])) * (b[1] - a[1]), behavior: 'instant' });
  };

  return (
    <div className="hud">
      <button className="sound" onClick={() => { if (stop.current) { stop.current(); stop.current = null; setLoud(false); } else { stop.current = engineSound(); setLoud(true); } }} aria-label={loud ? 'Turn sound off' : 'Turn sound on'} aria-pressed={loud}>{loud ? <Volume2 size={20} /> : <VolumeX size={20} />}</button>
      <div className="profile" ref={bar} aria-hidden="true" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); go(e.clientX); }} onPointerMove={(e) => { if (e.buttons) go(e.clientX); }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <clipPath id="done"><rect ref={fill} width="0" height={H} /></clipPath>
          <path d={`${LINE}V${H}H0Z`} className="hill" /><path d={`${LINE}V${H}H0Z`} className="gone" clipPath="url(#done)" /><path d={LINE} className="edge" />
          <g ref={dot}><line y1={-H} y2={H} className="pinline" /></g>
        </svg>
        {Object.entries(STOP).map(([k, s]) => <i key={k} style={{ left: `${((s / END) * 100).toFixed(2)}%` }} />)}
      </div>
      <span className="where">{name}</span>
    </div>
  );
}
