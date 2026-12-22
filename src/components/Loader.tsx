'use client';

import { useEffect, useRef } from 'react';

const DUMBBELL = 'M70 100V70H90V50H120V88H280V50H310V70H330V130H310V150H280V112H120V150H90V130H70Z';
const SHAPES = [
  // Himalayan: wheels, tail, seat, tank, handlebar and engine
  'M152 138A36 36 0 1 1 151.9 136L116 138L152 104L104 82L166 88L184 64L230 62L250 84L264 56L242 44L264 56L294 138M330 138A36 36 0 1 1 329.9 136M152 104L172 140L234 140L250 84',
  // Mountains
  'M36 152L104 84L130 108L192 36L238 96L268 68L364 152',
  // German Shepherd
  'M142 18L176 58Q200 50 224 58L258 18L268 92Q266 122 238 138L224 172Q200 188 176 172L162 138Q134 122 132 92Z',
];
const ROAD = 'M-400 170L800 170';
const GIVE_UP_MS = 5000;

export function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains('loading')) return;

    const finish = () => html.classList.remove('loading');
    const giveUp = setTimeout(finish, GIVE_UP_MS);
    let cancelled = false;
    let timeline: gsap.core.Timeline | undefined;

    Promise.all([import('gsap'), import('gsap/MorphSVGPlugin')])
      .then(([{ gsap }, { MorphSVGPlugin }]) => {
        if (cancelled) return;
        gsap.registerPlugin(MorphSVGPlugin);
        const line = el.querySelector('path');
        const face = el.querySelector('.face');
        const morph = { duration: 0.28, ease: 'power3.inOut' };

        gsap.set(line, { strokeDasharray: 'none', animation: 'none', delay: 0.2 });
        timeline = gsap.timeline({ delay: 0.2, onComplete: finish });
        SHAPES.forEach((shape) => timeline!.to(line, { morphSVG: shape, ...morph }, '+=0.07'));
        timeline
          .to(face, { opacity: 1, duration: 0.14 }, '-=0.1')
          .to(face, { opacity: 0, duration: 0.1 }, '+=0.2')
          .to(line, { morphSVG: ROAD, ...morph }, '<')
          .to(el, { opacity: 0, duration: 0.22, ease: 'power1.out' }, '-=0.08');
      })
      .catch(finish);

    return () => {
      cancelled = true;
      clearTimeout(giveUp);
      timeline?.kill();
    };
  }, []);

  return (
    <div className="loader" ref={root} aria-hidden="true">
      <svg viewBox="0 0 400 200">
        <path className="first" pathLength={1} d={DUMBBELL} />
        <g className="face">
          <circle cx="172" cy="98" r="6" />
          <circle cx="228" cy="98" r="6" />
          <path d="M188 146h24l-12 14z" />
        </g>
      </svg>
    </div>
  );
}
