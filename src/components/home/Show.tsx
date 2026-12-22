'use client';

import { useEffect, useRef } from 'react';
import { calm, clamp, currentTheme, mix, onTheme, pacer, smooth } from '@/lib/theme';
import type { Pose } from './wheel';

const PARTS = 5;

/** Drives everything on the home page that follows the scroll: the wheel, the cards and the text. */
export function Show() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (calm()) return;
    const el = canvas.current!;
    const small = innerWidth < 800;
    const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
    const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
    const hero = $('.hero'), person = $('.hero .person'), word = $('.hero h1'), notes = $('.hero .notes');
    const anatomy = $('.anatomy'), steps = all('.anatomy .step');
    const cards = all('.deck .card'), shots = all('.deck .shot3d'), band = $('.curve'), foot = $('.foot'), words = all('.reveal span'), reveal = $('.reveal');
    const curve = document.querySelector<SVGTextPathElement>('.curve textPath');
    const letters = all('.hero h1 i');

    let wheel: ReturnType<typeof import('./wheel').createWheel> | undefined;
    let frame = 0, last = 0, spin = 0, lastY = scrollY, drift = 0, dead = false, pointerX = -1e4, pointerY = 0;
    const pose: Pose = { x: 0, y: 0, size: 1, tilt: 0, turn: 0, open: 0, focus: -1, spin: 0, clear: 0, shrink: 0 };

    import('./wheel').then(({ createWheel }) => {
      if (dead) return;
      try { wheel = createWheel(el, small); } catch { return; } // no WebGL: the page still works without the wheel
      wheel.theme(currentTheme());
      el.classList.add('ready');
    });
    const off = onTheme((t) => wheel?.theme(t));

    const place = (vh: number, tall: boolean) => {
      const h = clamp(scrollY / vh);
      const box = anatomy.getBoundingClientRect();
      const p = clamp(-box.top / (box.height - vh));
      const enter = smooth(0.25, 1, h);
      const footIn = smooth(0.1, 0.95, (vh - foot.getBoundingClientRect().top) / Math.min(vh, foot.offsetHeight));

      if (footIn > 0) {
        // Rolls in from the side and settles beside the dog
        Object.assign(pose, { x: mix(-1.8, tall ? -0.62 : -0.74, footIn), y: mix(-0.1, tall ? -0.68 : -0.56, footIn), size: tall ? 0.62 : 0.42, tilt: 0.05, turn: 0.42, open: 0, focus: -1 });
        return true;
      }
      const open = smooth(0.03, 0.17, p) * (1 - smooth(0.87, 0.97, p));
      const zoom = smooth(0.17, 0.24, p) * (1 - smooth(0.84, 0.9, p));
      // Hold on each part, then glide to the next
      const raw = clamp((p - 0.2) / 0.64) * PARTS - 0.5;
      const step = Math.floor(raw), glide = smooth(0.62, 1, raw - step);
      const focus = clamp(step + glide, 0, PARTS - 1);
      const leave = smooth(0.95, 1, p) + clamp((vh - box.bottom) / vh) * 1.4;

      pose.tilt = mix(0, tall ? -0.95 : 0.36, enter);
      pose.turn = mix(0, tall ? 0.42 : -0.98, enter) + Math.sin(p * 9) * 0.1 * zoom;
      pose.open = open;
      pose.focus = zoom > 0.001 ? mix(2, focus, zoom) : -1;
      pose.clear = zoom * 3.2;
      pose.shrink = tall ? zoom : 0;
      const whole = tall ? mix(0.86, 0.8, enter) : mix(0.64, 0.74, enter);
      pose.size = mix(mix(whole, tall ? 0.62 : 0.6, open), (tall ? 1.02 : 1.12 - Math.max(focus - 2, 0) * 0.13) + clamp(2 - focus) * (tall ? 0.62 : 0.72), zoom);
      pose.x = mix(0, tall ? 0 : 0.4, enter);
      pose.y = mix(tall ? 0 : -0.38, tall ? 0.3 : 0, enter) + leave * 2.2;
      return leave < 1.1;
    };

    const pace = pacer((q) => wheel?.resize(el.clientWidth, el.clientHeight, q));
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      pace(dt);
      const vh = innerHeight, vw = innerWidth, tall = vw < 800 || vw < vh;
      const speed = scrollY - lastY;
      lastY = scrollY;
      spin -= dt * 0.28 + speed * 0.0021;
      drift += dt * 26 + Math.abs(speed) * 0.55;

      const h = clamp(scrollY / vh);
      // Read every position first, then write, so the browser lays the page out once per frame
      const box = anatomy.getBoundingClientRect(), rr = reveal.getBoundingClientRect(), bandBox = band.getBoundingClientRect();
      const cardBoxes = cards.map((c) => c.getBoundingClientRect()), shotBoxes = shots.map((s) => s.getBoundingClientRect());
      const letterBoxes = h < 1 && !tall ? letters.map((l) => l.getBoundingClientRect()) : [];
      const visible = place(vh, tall);

      if (h < 1) {
        person.style.transform = `translate3d(-50%, ${h * 46}%, 0) scale(${1 - h * 0.16})`;
        person.style.opacity = String(1 - smooth(0.45, 0.85, h));
        word.style.transform = `translate3d(0, ${h * vh * 0.34}px, 0) scaleY(${1 + h * 0.5})`;
        word.style.opacity = String(1 - smooth(0.4, 0.8, h));
        notes.style.opacity = String(1 - smooth(0.12, 0.4, h));
        if (!tall) letters.forEach((l, i) => {
          const r = letterBoxes[i];
          const near = Math.exp(-(((pointerX - r.left - r.width / 2) / (vw * 0.1)) ** 2)) * (pointerY < r.bottom + 60 ? 1 : 0);
          const now = Number(l.dataset.near ?? 0), next = mix(now, near, 0.12);
          if (Math.abs(next - now) < 0.001) return;
          l.dataset.near = String(next);
          l.style.fontVariationSettings = `'wdth' ${Math.round(118 + next * 32)}, 'wght' ${Math.round(640 - next * 420)}`;
        });
      }

      if (wheel && visible) {
        wheel.resize(el.clientWidth, el.clientHeight);
        pose.spin = spin;
        wheel.render(pose);
      }
      if (el.dataset.off !== String(!visible)) el.dataset.off = String(!visible);

      if (box.top < vh && box.bottom > 0) {
        const p = clamp(-box.top / (box.height - vh));
        steps.forEach((s, i) => {
          // The first step introduces the wheel, the rest follow the camera
          const at = i === 0 ? 0.075 : 0.2 + ((i - 0.5) / PARTS) * 0.64, half = i === 0 ? 0.085 : 0.058;
          const d = (p - at) / half;
          const seen = i === 0 && p < at ? smooth(1, 0.55, h < 1 ? 1 - h + 0.55 : 0.5) : 1 - smooth(0.72, 1.12, Math.abs(d));
          s.style.opacity = String(seen);
          s.style.transform = `translate3d(0, ${clamp(d, -1.2, 1.2) * -44 * (i === 0 && p < at ? 0 : 1)}px, 0)`;
          s.style.visibility = seen < 0.01 ? 'hidden' : 'visible';
        });
      }

      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const r = cardBoxes[i];
        if (r.top > vh || r.bottom < -vh) return;
        // As the next card slides over, this one folds back
        const covered = clamp(1 - (cardBoxes[i + 1].top - r.top) / r.height);
        const inner = card.firstElementChild as HTMLElement;
        inner.style.transform = `perspective(1400px) translateY(${-covered * 26}px) rotateX(${-covered * 9}deg) scale(${1 - covered * 0.09})`;
      });
      shots.forEach((s, i) => {
        const r = shotBoxes[i];
        if (r.top > vh * 1.3 || r.bottom < -200) return;
        const t = smooth(0, 1, clamp((vh - r.top) / (vh * 0.75)));
        s.style.transform = `perspective(1500px) rotateX(${(1 - t) * 34}deg) rotateY(${mix(-24, -9, t)}deg) rotateZ(${mix(7, 1.5, t)}deg) translateY(${(1 - t) * 90}px)`;
      });

      if (curve && bandBox.top < vh && bandBox.bottom > 0) curve.setAttribute('startOffset', `${-(drift % curveLoop(curve))}`);
      if (rr.top < vh && rr.bottom > 0) {
        const t = (vh * 0.86 - rr.top) / (rr.height + vh * 0.28);
        words.forEach((w, i) => { w.style.opacity = String(mix(0.14, 1, smooth(i / words.length, (i + 4) / words.length, t * 1.1))); });
      }
      frame = requestAnimationFrame(draw);
    };

    let loop = 0;
    const curveLoop = (path: SVGTextPathElement) => {
      if (!loop) loop = path.getComputedTextLength() / 3;
      return loop || 1;
    };
    document.fonts.ready.then(() => { loop = 0; });

    const run = () => { cancelAnimationFrame(frame); if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointerX = e.clientX; pointerY = e.clientY; } };
    run();
    hero.dataset.live = 'true';
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      off();
      wheel?.dispose();
      removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', run);
    };
  }, []);

  return <canvas ref={canvas} className="wheel" aria-hidden="true" />;
}
