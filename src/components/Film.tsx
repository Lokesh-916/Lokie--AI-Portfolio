'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { crop, dropSize, film, measureWindow, openFilm, shapeNow, win } from '@/film/player';
import tall from '@/film/pins/tall.json';
import wide from '@/film/pins/wide.json';
import { SCENES, sceneIndex, type SceneId } from '@/film/reel';
import { calm, clamp, currentTheme, mix, onTheme } from '@/lib/theme';

type Pins = Record<string, Record<string, number[]>>;
const PINS = { wide: wide as Pins, tall: tall as Pins };

// What plays behind each of the other pages: a scene, and the stretch of it that scrolling moves through
const VIEWS: Record<string, [SceneId, number, number]> = {
  '/work': ['web', 0.52, 0.84], '/experience': ['shield', 0.33, 0.66], '/education': ['road', 0.5, 0.9], '/about': ['bench', 0.04, 0.4], '/chat': ['bench', 0.98, 1], '/contact': ['road', 0.16, 0.5],
};
const viewOf = (path: string): [SceneId, number, number] => VIEWS[path] ?? (path.startsWith('/work/') ? ['suit', 0.3, 0.62] : ['hammer', 0.5, 0.8]);

/** Where a named object is on screen at this moment */
function spot(scene: number, name: string, part: number): [number, number] | null {
  const shape = shapeNow(), at = PINS[shape][SCENES[scene].id]?.[name]; if (!at) return null;
  const f = clamp(part) * (at.length / 2 - 1), i = Math.floor(f), j = Math.min(i + 1, at.length / 2 - 1), c = crop(scene, shape);
  return [(mix(at[i * 2], at[j * 2], f - i) - c[0]) / c[2], (mix(at[i * 2 + 1], at[j * 2 + 1], f - i) - c[1]) / c[3]];
}
/** Reads "0:0,.5:1" as a curve from scroll to film, so a scene can linger where there is something to read */
const curve = (s?: string) => { const k = (s ?? '0:0,1:1').split(',').map((x) => x.split(':').map(Number)); return (t: number) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] < t) i++; const [a, b] = [k[i], k[i + 1]]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); }; };
const range = (el: HTMLElement) => [Number(el.dataset.from ?? 0), Number(el.dataset.to ?? 1)];

/** One film stays behind every page. Home plays it from end to end, other pages hold on one scene of it. */
export function Film() {
  const canvas = useRef<HTMLCanvasElement>(null), path = usePathname(), live = useRef<(at: number) => void>(() => {});

  useEffect(() => {
    const root = document.documentElement; measureWindow(); film.theme = currentTheme(); film.still = calm(); film.snap = true;
    const off = onTheme((t) => { film.theme = t; dispatchEvent(new Event('resize')); });
    const close = openFilm(canvas.current!, (at) => live.current(at), () => root.classList.add('film-on'));
    let raf = 0;
    // Without the canvas a still picture shows instead, and the words keep working
    if (!close) { root.classList.add('no-film'); const loop = () => { film.at = film.target; live.current(film.at); raf = requestAnimationFrame(loop); }; loop(); }
    return () => { off(); close?.(); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const home = path === '/'; film.home = home; film.snap = true; film.name = home; film.view = { x: 0.5, y: 0.5, zoom: 1 }; film.hidden = false;
    if (!home) {
      const [id, a, b] = viewOf(path), i = sceneIndex(id); film.span = [a, b]; live.current = () => {};
      const go = () => { film.target = i * 2 + mix(a, b, clamp(scrollY / (innerHeight * 1.1))); film.hidden = path !== '/chat' && scrollY > innerHeight * 1.15 && scrollY < document.body.scrollHeight - innerHeight * 2.1; };
      // The chat puts the lamp beside the conversation
      const look = () => { film.view = path === '/chat' && innerWidth >= 1000 ? { x: 0.68, y: 0.3, zoom: 1.56 } : { x: 0.5, y: 0.5, zoom: 1 }; go(); };
      look(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', look); return () => { removeEventListener('scroll', go); removeEventListener('resize', look); };
    }
    film.span = [0, 1];
    const parts = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => ({
      el, i: sceneIndex(el.dataset.scene as SceneId), run: curve(el.dataset.run), top: 0, h: 1, t: -1,
      beats: [...el.querySelectorAll<HTMLElement>('[data-from]:not([data-pin])')].map((b) => ({ el: b, r: range(b), on: false })),
      pins: [...el.querySelectorAll<HTMLElement>('[data-pin]')].map((b) => ({ el: b, r: range(b), on: false })),
    }));
    film.pictures = [...document.querySelectorAll<HTMLElement>('.lens')].map((l) => ({ src: l.dataset.src, slug: l.dataset.slug! }));
    const steer = () => {
      const y = scrollY; let k = 0; while (k < parts.length - 1 && parts[k + 1].top <= y) k++;
      const p = parts[k], play = p.h - win.h, t = (y - p.top) / play;
      film.target = t <= 1 ? p.i * 2 + p.run(clamp(t)) : k < parts.length - 1 ? p.i * 2 + 1 + clamp((y - p.top - play) / win.h) : p.i * 2 + 1;
      parts.forEach((q, n) => { q.t = n === k ? t : n < k ? 2 : -1; });
    };
    const measure = () => { measureWindow(); for (const p of parts) { const r = p.el.getBoundingClientRect(); p.top = r.top + scrollY; p.h = r.height; } steer(); };
    const dots = [...document.querySelectorAll<HTMLElement>('.reel-nav a')], view = { x: 0.5, y: 0.5, zoom: 1 }; let chosen = -1, shown = -1;
    live.current = (at) => {
      const i = Math.floor(at / 2 + 0.25); if (i !== shown) { shown = i; dots.forEach((d, n) => (n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))); }
      for (const p of parts) {
        for (const b of p.beats) { const on = p.t >= b.r[0] && p.t < b.r[1]; if (on !== b.on) { b.on = on; b.el.classList.toggle('in', on); } }
        if (p.t < -0.5 || p.t > 1.6) { for (const b of p.pins) if (b.on) { b.on = false; b.el.classList.remove('in'); } continue; }
        const part = clamp(at - p.i * 2);
        for (const b of p.pins) {
          const s = spot(p.i, b.el.dataset.pin!, part), on = !!s && p.t >= b.r[0] && p.t < b.r[1] && s[0] > (shapeNow() === 'tall' ? -0.08 : 0.03) && s[0] < 0.97 && s[1] > 0.1 && s[1] < 0.94;
          if (s && b.el.classList.contains('note')) s[0] = clamp(s[0], 0.3, 0.72);
          if (s && (on || b.on)) b.el.style.transform = `translate(${(s[0] * win.w).toFixed(1)}px,${(s[1] * win.h).toFixed(1)}px)`;
          if (on !== b.on) { b.on = on; b.el.classList.toggle('in', on); }
        }
        // On the web, the view leans in on one drop at a time
        if (SCENES[p.i].id === 'web') {
          const cards = p.beats.filter((b) => b.el.dataset.drop), n = cards.findIndex((b) => b.on), t = n < 0 ? null : PINS[shapeNow()].web[`p${cards[n].el.dataset.drop}`], port = shapeNow() === 'tall', e = film.still ? 1 : 0.055;
          const z = t && part > 0.98 ? (port ? 1.5 : 1.75) : 1, [x, y] = t ? t.slice(-2) : [0.5, 0.5];
          view.zoom = mix(view.zoom, z, e); view.x = mix(view.x, z > 1 ? x - (port ? 0 : 0.17 / z) : 0.5, e); view.y = mix(view.y, z > 1 ? y + (port ? 0.17 / z : 0) : 0.5, e); film.view = view;
          if (n !== chosen) { chosen = n; p.el.querySelectorAll('.lens').forEach((l, k) => l.classList.toggle('now', k === n)); }
          const s = n < 0 ? null : spot(p.i, `p${cards[n].el.dataset.drop}`, part); film.drop = { i: s && part > 0.98 && p.t <= 1.02 ? n : -1, x: s ? s[0] : film.drop.x, y: s ? s[1] : film.drop.y };
          // The drop grows on its thread, but never under the words or off the window
          const R = dropSize(), rx = (R * win.h) / win.w; if (port) { film.drop.x = clamp(film.drop.x, rx + 0.04, 0.96 - rx); film.drop.y = clamp(film.drop.y, 0.1 + R, 0.6 - R); } else { film.drop.x = clamp(film.drop.x, 0.43 + rx, 0.95 - rx); film.drop.y = clamp(film.drop.y, 0.1 + R, 0.94 - R); }
          const wide = `${(R * 2 * win.h).toFixed(0)}px`; if (p.el.style.getPropertyValue('--drop') !== wide) p.el.style.setProperty('--drop', wide); if (n >= 0) p.el.querySelectorAll<HTMLElement>('.lens')[n].style.transform = `translate(${(film.drop.x * win.w).toFixed(1)}px,${(film.drop.y * win.h).toFixed(1)}px)`;
        }
      }
      const tip = spot(0, 'head', clamp(at)); if (tip) film.tip = [tip[0], tip[1] - (shapeNow() === 'tall' ? 0.09 : 0.16)];
    };
    measure(); const watch = new ResizeObserver(measure); watch.observe(document.body);
    addEventListener('scroll', steer, { passive: true }); addEventListener('resize', measure);
    return () => { watch.disconnect(); removeEventListener('scroll', steer); removeEventListener('resize', measure); live.current = () => {}; };
  }, [path]);

  return <><div className={`still ${path === '/' ? 'home' : viewOf(path)[0]}`} aria-hidden="true" /><canvas ref={canvas} className="film" aria-hidden="true" /></>;
}
