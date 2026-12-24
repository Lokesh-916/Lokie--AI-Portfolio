import type { PlaceId } from '@/content/ride';
import type { RGB } from './stage';

/** Small things in the air of each place: pollen, fireflies, spray, snow and sparks. */
const KIND: Record<PlaceId, [day: Mote, night: Mote]> = {
  ghats: ['pollen', 'firefly'], forest: ['pollen', 'firefly'], falls: ['spray', 'spray'], ladakh: ['dust', 'dust'], snow: ['flake', 'flake'], camp: ['pollen', 'spark'],
};
type Mote = 'pollen' | 'firefly' | 'spray' | 'dust' | 'flake' | 'spark';
const LOOK: Record<Mote, { n: number; ink: RGB; size: number; alpha: number; vx: number; vy: number; sway: number }> = {
  pollen: { n: 46, ink: [1, 0.98, 0.86], size: 1.7, alpha: 0.6, vx: 11, vy: -5, sway: 26 }, firefly: { n: 38, ink: [0.86, 1, 0.45], size: 2, alpha: 0.95, vx: 5, vy: -3, sway: 44 },
  spray: { n: 90, ink: [0.95, 0.98, 1], size: 1.5, alpha: 0.5, vx: 20, vy: 26, sway: 14 }, dust: { n: 30, ink: [1, 0.95, 0.86], size: 1.4, alpha: 0.45, vx: 26, vy: -2, sway: 14 },
  flake: { n: 130, ink: [1, 1, 1], size: 2.1, alpha: 0.85, vx: -16, vy: 44, sway: 30 }, spark: { n: 54, ink: [1, 0.55, 0.16], size: 1.8, alpha: 0.95, vx: 8, vy: -52, sway: 26 },
};
const seed = Float32Array.from({ length: 130 * 4 }, (_, i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); });

export function motes(id: PlaceId, night: boolean, t: number, w: number, h: number, out: Float32Array, small: boolean, strength: number) {
  const kind = KIND[id][night ? 1 : 0], k = LOOK[kind], n = Math.round(k.n * (small ? 0.55 : 1)), wrap = (v: number, m: number) => ((v % m) + m) % m;
  for (let i = 0; i < n; i++) {
    const a = seed[i * 4], b = seed[i * 4 + 1], c = seed[i * 4 + 2], d = seed[i * 4 + 3], s = 0.5 + c;
    out[i * 4] = wrap(a * w + k.vx * s * t + Math.sin(t * (0.5 + d) + i) * k.sway, w + 20) - 10; out[i * 4 + 1] = wrap(b * h + k.vy * s * t + Math.cos(t * (0.4 + c) + i * 2) * k.sway * 0.4, h + 20) - 10;
    out[i * 4 + 2] = k.size * (0.5 + d); const blink = kind === 'firefly' ? Math.max(0, Math.sin(t * (0.9 + c) + i * 2.4)) ** 2 : 0.55 + 0.45 * Math.sin(t * (0.6 + c) + i); out[i * 4 + 3] = k.alpha * blink * strength;
  }
  return { n, ink: k.ink };
}
