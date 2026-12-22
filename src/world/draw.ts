import * as THREE from 'three';
import { DOODLES } from '@/content/doodles';

/** Small drawings for signs, film frames and the painted wall. All are made of strokes, nothing is loaded. */
type Ctx = CanvasRenderingContext2D;
const font = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'sans-serif';
export const DISPLAY = () => font('--font-display');
export const TAG = () => font('--font-tag');

export function sheet(w: number, h: number, paint: (c: Ctx, w: number, h: number) => void) {
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  const c = el.getContext('2d')!;
  c.lineCap = c.lineJoin = 'round';
  paint(c, w, h);
  const t = new THREE.CanvasTexture(el);
  t.anisotropy = 4;
  t.generateMipmaps = true;
  return t;
}

const path = (c: Ctx, d: string, x: number, y: number, k: number, fill = false) => { c.save(); c.translate(x, y); c.scale(k, k); const p = new Path2D(d); if (fill) c.fill(p); else c.stroke(p); c.restore(); };


export const frameArt = (which: keyof typeof DOODLES, tint: string) => sheet(256, 176, (c, w, h) => {
  c.fillStyle = '#1b1613'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f3e6d0'; for (let i = 0; i < 9; i++) { c.fillRect(12 + i * 27, 8, 14, 12); c.fillRect(12 + i * 27, h - 20, 14, 12); }
  c.fillStyle = tint; c.fillRect(14, 30, w - 28, h - 60);
  c.strokeStyle = '#1b1613'; c.lineWidth = 6; path(c, DOODLES[which], 74, 34, 1.08);
});

export const label = (text: string, o: { w?: number; h?: number; bg?: string; ink?: string; size?: number; sub?: string } = {}) => sheet(o.w ?? 512, o.h ?? 160, (c, w, h) => {
  if (o.bg) { c.fillStyle = o.bg; c.fillRect(0, 0, w, h); }
  c.fillStyle = o.ink ?? '#1b1613'; c.textAlign = 'center'; c.textBaseline = 'middle';
  let size = o.size ?? h * 0.62; c.font = `700 ${size}px ${DISPLAY()}`;
  while (c.measureText(text).width > w * 0.9) c.font = `700 ${(size -= 4)}px ${DISPLAY()}`;
  c.fillText(text, w / 2, h * (o.sub ? 0.38 : 0.54));
  if (o.sub) { c.font = `600 ${h * 0.19}px ${DISPLAY()}`; c.fillText(o.sub, w / 2, h * 0.76); }
});

/** A kilometre stone the way they stand beside Indian highways: yellow cap, white body, black letters */
export const stoneFace = (name: string, role: string, years: string) => sheet(512, 720, (c, w, h) => {
  c.fillStyle = '#f7f1e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b01e'; c.fillRect(0, 0, w, 250);
  c.fillStyle = '#1b1613'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 74px ${DISPLAY()}`; c.fillText(years, w / 2, 172);
  const words = name.split(' '); let y = 340 + (3 - words.length) * 34;
  for (const word of words) { let s = 104; c.font = `760 ${s}px ${DISPLAY()}`; while (c.measureText(word).width > w * 0.86) c.font = `760 ${(s -= 4)}px ${DISPLAY()}`; c.fillText(word, w / 2, y); y += 100; }
  c.font = `600 44px ${DISPLAY()}`; c.fillText(role, w / 2, h - 62);
});

const spray = (c: Ctx, colour: string, x: number, y: number, r: number, n: number) => { c.fillStyle = colour; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, d = Math.random() ** 0.6 * r; c.globalAlpha = Math.random() * 0.5; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, Math.random() * 2.6, 0, 7); c.fill(); } c.globalAlpha = 1; };

/** The long retaining wall, painted by hand */
export const mural = () => sheet(4096, 256, (c, w, h) => {
  const word = (text: string, x: number, size: number, fill: string, edge: string, tilt = -0.03) => {
    c.save(); c.translate(x, h * 0.56); c.rotate(tilt); c.font = `400 ${size}px ${TAG()}`; c.textBaseline = 'middle';
    spray(c, fill, c.measureText(text).width / 2, 0, size * 1.1, 420);
    c.lineWidth = size * 0.17; c.strokeStyle = edge; c.strokeText(text, 0, 0); c.lineWidth = size * 0.05; c.strokeStyle = '#fbf3e4'; c.strokeText(text, 5, -5); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
  };
  const mark = (k: keyof typeof DOODLES, x: number, y: number, s: number, colour: string, lw = 7) => { c.strokeStyle = colour; c.lineWidth = lw; path(c, DOODLES[k], x, y, s); };
  word('break it', 90, 170, '#ff5a1c', '#1b1613'); mark('bolt', 640, 40, 1.7, '#f2b01e', 6); mark('net', 850, 30, 1.9, '#fbf3e4', 5);
  word('find out why', 1080, 165, '#f2b01e', '#1b1613', 0.02); mark('eye', 1880, 40, 1.8, '#2f8f83', 6); mark('spiral', 2080, 30, 1.8, '#ff5a1c', 6);
  word('build it right', 2300, 170, '#2f8f83', '#1b1613'); mark('dog', 3130, 24, 2, '#fbf3e4', 5); mark('crown', 3350, 56, 1.3, '#f2b01e', 6);
  word('undeniable', 3500, 150, '#ff5a1c', '#1b1613', 0.02);
});
