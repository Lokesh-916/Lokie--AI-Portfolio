'use client';

import { useEffect } from 'react';
import { scene } from '@/lib/scene';
import { calm, clamp, mix, smooth } from '@/lib/theme';

/** Drives everything on the home page that follows the scroll. */
export function Show() {
  useEffect(() => {
    if (calm()) return;
    const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
    const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
    const person = $('.hero .person'), word = $('.hero h1'), notes = $('.hero .notes'), climb = $('.climb'), steps = all('.climb .step');
    const tiles = all('.bento > *'), band = $('.curve'), curve = document.querySelector<SVGTextPathElement>('.curve textPath');
    const letters = all('.hero h1 i');
    const lift = letters.map(() => 0);
    let centres: number[] = [];
    let frame = 0, last = 0, lastY = scrollY, drift = 0, pointerX = -1e4, pointerY = 0, loop = 0;

    // offsetLeft ignores transforms, so a moving letter can never push its own hover area around
    const measure = () => { centres = letters.map((l) => l.offsetLeft + l.offsetWidth / 2); loop = 0; };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const vh = innerHeight, vw = innerWidth, y = scrollY;
      drift += dt * 26 + Math.abs(y - lastY) * 0.55;
      lastY = y;
      const box = climb.getBoundingClientRect(), bandBox = band.getBoundingClientRect();
      const tileBoxes = tiles.map((t) => t.getBoundingClientRect());

      const h = clamp(y / vh);
      const p = clamp((vh * 0.4 - box.top) / (box.height - vh * 0.6));
      const cover = smooth(1.0, 0.15, box.bottom / vh);
      scene.drive = {
        travel: 0.3 + h * 0.5 + p * 4.2,
        fog: smooth(0.16, 0.34, p) * (1 - smooth(0.5, 0.64, p)) * 0.95,
        rise: mix(mix(0, -0.45, smooth(0.05, 0.6, h)), 1, cover),
        sun: 1 + smooth(0.72, 1, p) * 0.5,
      };

      if (h < 1) {
        // The camera moves past you and into the valley
        person.style.transform = `translate3d(-50%, ${h * 62}%, 0) scale(${1 + h * 0.5})`;
        person.style.opacity = String(1 - smooth(0.4, 0.72, h));
        word.style.transform = `translate3d(0, ${h * vh * 0.2}px, 0) scale(${1 + h * 0.35})`;
        word.style.opacity = String(1 - smooth(0.25, 0.6, h));
        notes.style.opacity = String(1 - smooth(0.08, 0.3, h));
        const reach = pointerY < vh * 0.55 ? 1 : 0;
        letters.forEach((l, i) => {
          const near = reach * Math.exp(-(((pointerX - centres[i]) / (vw * 0.085)) ** 2));
          lift[i] = mix(lift[i], near, 1 - Math.exp(-dt * 9));
          l.style.transform = lift[i] < 0.002 ? '' : `translate3d(0, ${lift[i] * -3.5}%, 0) scaleY(${1 + lift[i] * 0.16})`;
        });
      }

      if (box.top < vh && box.bottom > 0) steps.forEach((s, i) => {
        const d = (p - (0.14 + i * 0.235)) / 0.118;
        const last_ = i === steps.length - 1 && d > 0;
        const seen = last_ ? 1 - smooth(0.9, 0.5, box.bottom / vh) : 1 - smooth(0.62, 1, Math.abs(d));
        s.style.opacity = String(seen);
        s.style.visibility = seen < 0.01 ? 'hidden' : 'visible';
        s.style.transform = `translate3d(0, ${last_ ? 0 : clamp(d, -1, 1) * -50}px, 0) scale(${last_ ? 1 : 1 + clamp(d, -1, 1) * 0.07})`;
      });

      tiles.forEach((t, i) => {
        const r = tileBoxes[i];
        if (r.top > vh * 1.4 || r.bottom < -100) return;
        const inner = t.firstElementChild as HTMLElement, k = smooth(1.04, 0.72, (r.top - Math.min(r.height * 0.15, 80)) / vh);
        inner.style.transform = `translate3d(0, ${(1 - k) * 90}px, 0) scale(${0.9 + k * 0.1})`;
        inner.style.opacity = String(k);
      });

      if (curve && bandBox.top < vh && bandBox.bottom > 0) {
        loop ||= curve.getComputedTextLength() / 3;
        curve.setAttribute('startOffset', String(-(drift % (loop || 1))));
      }
      frame = requestAnimationFrame(draw);
    };

    // Nothing off screen keeps animating
    const rest = new IntersectionObserver((seen) => seen.forEach((e) => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '80px' });
    all('.orbits, .bento .orb').forEach((el) => rest.observe(el));

    const run = () => { cancelAnimationFrame(frame); if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointerX = e.clientX; pointerY = e.clientY; } };
    const gone = () => { pointerX = -1e4; };
    measure();
    document.fonts.ready.then(measure);
    run();
    addEventListener('resize', measure);
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', gone);
    document.addEventListener('visibilitychange', run);
    return () => {
      cancelAnimationFrame(frame);
      rest.disconnect();
      scene.drive = null;
      removeEventListener('resize', measure);
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', gone);
      document.removeEventListener('visibilitychange', run);
    };
  }, []);

  return null;
}
