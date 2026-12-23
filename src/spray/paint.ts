import { DOODLES, type DoodleName } from '@/content/doodles';

/** Paint colours. ink is black by day and white at night. */
export const PAINT = { o: '#ff4a17', b: '#0b4dff', y: '#ffd21c', g: '#12b866', w: '#ffffff', k: '#101114' } as const;
export type Paint = keyof typeof PAINT;
/** One puff from the can. With img it uncovers that picture, otherwise it is plain colour. */
export interface Puff { x: number; y: number; r: number; c: string; img?: HTMLCanvasElement; dust?: number }

const heads = new Map<string, HTMLCanvasElement>();
function head(c: string) {
  let h = heads.get(c); if (h) return h; h = document.createElement('canvas'); h.width = h.height = 96; const g = h.getContext('2d')!, d = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.fillStyle = c; g.fillRect(0, 0, 96, 96); d.addColorStop(0, 'rgb(0 0 0 / 1)'); d.addColorStop(0.56, 'rgb(0 0 0 / 0.94)'); d.addColorStop(0.74, 'rgb(0 0 0 / 0.3)'); d.addColorStop(1, 'rgb(0 0 0 / 0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = d; g.fillRect(0, 0, 96, 96); heads.set(c, h); return h;
}
const patch = typeof document === 'undefined' ? null : document.createElement('canvas');

export function puff(c: CanvasRenderingContext2D, p: Puff, dpr: number) {
  if (p.img && patch) {
    const s = Math.ceil(p.r * 2 * dpr); if (patch.width < s) patch.width = patch.height = s; const g = patch.getContext('2d')!; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, s, s); g.drawImage(head('#000'), 0, 0, s, s); g.globalCompositeOperation = 'source-in'; g.drawImage(p.img, Math.round((p.x - p.r) * dpr), Math.round((p.y - p.r) * dpr), s, s, 0, 0, s, s);
    c.drawImage(patch, 0, 0, s, s, Math.round((p.x - p.r) * dpr) / dpr, Math.round((p.y - p.r) * dpr) / dpr, s / dpr, s / dpr); return;
  }
  c.drawImage(head(p.c), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  if (p.dust) { c.fillStyle = p.c; for (let i = 0; i < p.dust; i++) { const a = Math.random() * 6.283, d = p.r * (0.8 + Math.random() ** 2 * 1.5), s = 0.4 + Math.random() * 1.3; c.fillRect(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, s, s); } }
}

/** A cloud of colour behind a piece */
export function cloud(x: number, y: number, w: number, h: number, c: string): Puff[] {
  const n = Math.round(26 * Math.max(1, w / h / 1.5));
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = i * 2.4; return { x: x + w * (0.1 + 0.8 * t) + Math.cos(a) * w * 0.03, y: y + h * 0.5 + Math.sin(a) * h * 0.24, r: h * (0.27 + 0.09 * Math.sin(i * 1.7)), c, dust: 9 }; });
}

/** A line drawing, sprayed three times: a black edge, the colour, then a thin shine */
export function doodle(name: DoodleName, x: number, y: number, size: number, c: string): Puff[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', DOODLES[name]); const all = path.getTotalLength(), k = size / 100, w = size * 0.034, out: Puff[] = [];
  for (const [r, col, dx, dust, gap] of [[w * 1.75, PAINT.k, w * 0.35, 1, 0.5], [w, c, 0, 0, 0.42], [w * 0.24, PAINT.w, -w * 0.3, 0, 0.9]] as const) { const step = (r * gap) / k; for (let l = 0; l <= all; l += step) { const p = path.getPointAtLength(l); out.push({ x: x + p.x * k + dx, y: y + p.y * k + dx, r, c: col, dust }); } }
  return out;
}

/** Big lettering with depth, an edge, a fade inside and a shine */
export function letters(text: string, box: DOMRect, w: number, h: number, dpr: number, fade: [string, string], rows: string[] = [text]) {
  const el = document.createElement('canvas'); el.width = w * dpr; el.height = h * dpr; const g = el.getContext('2d')!; g.scale(dpr, dpr); g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-display'), rh = box.height / rows.length, glyphs: { ch: string; x: number; y: number; s: number; a: number; q: number }[] = []; let S = 0;
  g.font = `900 100px ${face}`; const widths = rows.map((r) => [...r].reduce((a, ch) => a + g.measureText(ch).width * 0.93, 0)); S = Math.min((rh / 0.86), ...widths.map((v) => (box.width / v) * 97));
  rows.forEach((row, n) => { let x = box.x + S * 0.03; [...row].forEach((ch, i) => { const q = 1 + Math.sin(i * 2.3 + n * 2) * 0.07, wide = g.measureText(ch).width * (S / 100); glyphs.push({ ch, x: x + wide / 2, y: box.y + rh * n + rh / 2 + S * 0.36 + Math.sin(i * 1.7 + n) * S * 0.035, s: S * q, a: Math.sin(i * 2.9 + n * 1.3) * 0.075, q: -0.08 }); x += wide * 0.93; }); });
  const each = (fn: (s: number) => void) => glyphs.forEach((o) => { g.save(); g.translate(o.x, o.y); g.transform(1, o.a, o.q, 1, 0, 0); g.font = `900 ${o.s}px ${face}`; g.textAlign = 'center'; fn(o.s); g.restore(); });
  const put = (f: (ch: string, s: number) => void) => { let i = 0; each((s) => f(glyphs[i++].ch, s)); };
  g.strokeStyle = PAINT.w; put((ch, s) => { g.lineWidth = s * 0.17; g.strokeText(ch, s * 0.03, s * 0.03); });
  g.strokeStyle = PAINT.k; for (let d = 12; d >= 0; d--) put((ch, s) => { g.lineWidth = s * 0.085; g.strokeText(ch, d * s * 0.0065, d * s * 0.0065); });
  put((ch, s) => { const f = g.createLinearGradient(0, -s * 0.74, 0, 0); f.addColorStop(0.1, fade[0]); f.addColorStop(0.9, fade[1]); g.fillStyle = f; g.fillText(ch, 0, 0); });
  // The shine keeps to the top left of every letter
  const shine = document.createElement('canvas'); shine.width = el.width; shine.height = el.height; const z = shine.getContext('2d')!; z.scale(dpr, dpr); z.lineJoin = 'round'; z.textAlign = 'center';
  glyphs.forEach((o) => { z.save(); z.translate(o.x, o.y); z.transform(1, o.a, o.q, 1, 0, 0); z.font = `900 ${o.s}px ${face}`; z.fillStyle = '#fff'; z.globalCompositeOperation = 'source-over'; z.fillText(o.ch, 0, 0); z.globalCompositeOperation = 'destination-out'; z.fillText(o.ch, o.s * 0.016, o.s * 0.022); z.restore(); }); g.drawImage(shine, 0, 0, w, h);
  return { img: el, size: S, bottom: glyphs.map((o) => [o.x, o.y] as [number, number]) };
}

/** Zigzags over a box, uncovering a finished picture as if it were being filled in */
export function fill(img: HTMLCanvasElement, x: number, y: number, w: number, h: number): Puff[] {
  const r = Math.max(26, Math.min(h * 0.24, 110)), out: Puff[] = [], cols = Math.ceil(w / (r * 0.62)); for (let i = 0; i <= cols; i++) { const n = Math.ceil(h / (r * 0.5)) + 1; for (let j = 0; j <= n; j++) out.push({ x: x + (i / cols) * w + (j / n) * r * 0.5, y: y + h * (i % 2 ? 1 - j / n : j / n), r, c: '', img }); } return out;
}
