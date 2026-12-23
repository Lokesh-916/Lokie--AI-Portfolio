import { clamp, mix } from '@/lib/theme';
import { sceneOf, type Cut, type Ink } from './scenes';

export interface Place { scene: string; x: number; y: number; size: number }
type RGB = number[];
const DAY: Record<Exclude<Ink, 'x'>, RGB> = { r: [201, 44, 24], m: [240, 172, 40], t: [13, 98, 98], k: [24, 18, 16], c: [246, 235, 214] };
const M = 44, MAX = 18;

/** Spreads points round a shape, keeping its corners, always clockwise from the top left so shapes morph without twisting */
function even(p: number[][]) {
  let area = 0; p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; area += x * b - a * y; }); const q = area < 0 ? [...p].reverse() : p;
  let s = 0, best = 1e9; q.forEach(([x, y], i) => { if (x + y < best) { best = x + y; s = i; } }); const r = [...q.slice(s), ...q.slice(0, s)], len = r.map(([x, y], i) => Math.hypot(r[(i + 1) % r.length][0] - x, r[(i + 1) % r.length][1] - y)), all = len.reduce((a, b) => a + b, 0) || 1;
  const spare = M - r.length, n = len.map((l) => Math.floor((l / all) * spare)); n[len.indexOf(Math.max(...len))] += spare - n.reduce((a, b) => a + b, 0);
  const out = new Float32Array(M * 2); let k = 0; r.forEach(([x, y], i) => { const [a, b] = r[(i + 1) % r.length]; for (let j = 0; j <= n[i]; j++) { out[k++] = mix(x, a, j / (n[i] + 1)); out[k++] = mix(y, b, j / (n[i] + 1)); } }); return out;
}

export function openStage(canvas: HTMLCanvasElement, still: boolean) {
  const c = canvas.getContext('2d', { alpha: false }); if (!c) return null;
  let w = 1, h = 1, id = 0, dead = false, place: Place | null = null, start = 0, slide = 0, drawn = 0; const night = () => document.documentElement.dataset.theme === 'dark';
  const now = Array.from({ length: MAX }, () => ({ p: new Float32Array(M * 2), rgb: [0, 0, 0] as RGB })), from = now.map((s) => ({ p: new Float32Array(M * 2), rgb: [...s.rgb] })), to = now.map((s) => ({ p: new Float32Array(M * 2), rgb: [...s.rgb] }));
  let wall: RGB = [...DAY.m], wall0 = wall, wall1 = wall;
  const grain = document.createElement('canvas'); grain.width = grain.height = 220; { const g = grain.getContext('2d')!, d = g.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0; d.data[i + 3] = Math.random() * 17; } g.putImageData(d, 0, 0); } const paper = c.createPattern(grain, 'repeat')!;
  const size = () => { const d = Math.min(devicePixelRatio, innerWidth < 860 ? 1.75 : 1.5); w = innerWidth; h = canvas.clientHeight || innerHeight; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const set = (first = false) => {
    if (!place) return; const s = sceneOf(place.scene), dark = night(), k = (Math.min(w, h) * place.size) / 1000, ox = place.x * w - 500 * k, oy = place.y * h - 500 * k;
    // After dark the wall goes black, and black paper takes the wall's colour
    const ink = (i: Ink) => DAY[i === 'x' ? (dark ? 'k' : s.wall) : dark && i === 'k' ? s.wall : dark && i === s.wall ? 'k' : i];
    wall0 = [...wall]; wall1 = dark ? DAY.k : DAY[s.wall];
    for (let i = 0; i < MAX; i++) { from[i].p.set(now[i].p); from[i].rgb = [...now[i].rgb]; const cut: Cut | undefined = s.cuts[i]; if (cut) { to[i].p = even(cut.p.map(([x, y]) => (cut.wide ? [(x / 1000) * w, (y / 1000) * h] : [ox + x * k, oy + y * k]))); to[i].rgb = ink(cut.c); } else { const px = i % 2 ? w + 60 : -60, py = h * ((i * 0.37) % 1); for (let j = 0; j < M; j++) { to[i].p[j * 2] = px; to[i].p[j * 2 + 1] = py; } } }
    start = first || still ? -1e9 : performance.now(); kick();
  };
  const ease = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
  const draw = (t: number) => {
    if (dead) return; if (!still) id = requestAnimationFrame(draw); const age = (t - start) / 1000, busy = age < 1.5;
    // Between scenes the paper only shifts a little, twelve times a second, like stop motion
    if (!busy && !still && t - drawn < 82) return; drawn = t; const e0 = ease(clamp(age / 0.8)); wall = wall0.map((v, i) => mix(v, wall1[i], e0)); c.fillStyle = `rgb(${wall.map(Math.round)})`; c.fillRect(0, 0, w, h);
    const beat = still ? 0 : Math.floor(t / 82) * 0.082;
    for (let i = 0; i < MAX; i++) {
      const e = ease(clamp((age - i * 0.028) / 0.95)), s = now[i], a = from[i], b = to[i]; let x0 = 1e9, x1 = -1e9; for (let j = 0; j < M * 2; j++) { s.p[j] = mix(a.p[j], b.p[j], e); if (!(j % 2)) { x0 = Math.min(x0, s.p[j]); x1 = Math.max(x1, s.p[j]); } } s.rgb = a.rgb.map((v, n) => mix(v, b.rgb[n], e)); if (x1 - x0 < 1) continue;
      const dx = Math.sin(beat * 0.7 + i * 1.9) * 3.2, dy = Math.cos(beat * 0.55 + i * 2.7) * 3.2 + slide * (i - 4) * 5; const path = (ax: number, ay: number) => { c.beginPath(); for (let j = 0; j < M; j++) c.lineTo(s.p[j * 2] + ax, s.p[j * 2 + 1] + ay); c.closePath(); c.fill(); };
      c.fillStyle = 'rgb(12 6 4 / 0.2)'; path(dx + 5, dy + 8); c.fillStyle = `rgb(${s.rgb.map(Math.round)})`; path(dx, dy);
    }
    c.fillStyle = paper; c.fillRect(0, 0, w, h);
  };
  const kick = () => { cancelAnimationFrame(id); if (!dead && !document.hidden) id = requestAnimationFrame((t) => { drawn = 0; draw(t); }); };
  const resize = () => { size(); set(true); }; size(); addEventListener('resize', resize); document.addEventListener('visibilitychange', kick);
  return { show: (p: Place, first = false) => { place = p; set(first); }, slide: (v: number) => { slide = v; }, theme: () => set(), close: () => { dead = true; cancelAnimationFrame(id); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', kick); } };
}
