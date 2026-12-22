/** The road, and the ground around it. `s` is the distance ridden in metres; the world runs along -z. */
export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const STOP = { start: 0, 'mr-video': 190, 'case-diary': 335, protoflow: 480, sevasetu: 650, croporia: 805, 'deep-dehazing': 965, stones: 1110, camp: 1290 } as const;
export const END = STOP.camp;

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const ridge = (x: number, y: number) => { let h = 0, a = 0.55, f = 1; for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(noise(x * f + i * 17, y * f) * 2 - 1); h += n * n * a; a *= 0.48; f *= 2.1; } return h; };

const bend = (s: number) => 24 * Math.sin(s * 0.0105 + 0.4) + 11 * Math.sin(s * 0.023 + 1);
export const roadX = (s: number) => bend(s) - bend(0);
export const roadY = (s: number) => { const t = clamp(s, -200, END - 30); return t * 0.068 + 2.4 * Math.sin(t * 0.021); };
export const heading = (s: number) => Math.atan2(roadX(s + 1) - roadX(s - 1), 2);
/** +1 when the mountain is on the right, -1 when it is on the left */
export const mountainSide = (s: number) => clamp(Math.sin(s * 0.0092 + 3.5) * 1.8, -1, 1);

export const gorge = (s: number) => smooth(612, 632, s) * (1 - smooth(668, 688, s));
export const terraces = (s: number) => smooth(715, 745, s) * (1 - smooth(870, 900, s));
export const plateau = (s: number) => smooth(1225, 1255, s);

export function ground(x: number, s: number) {
  const d = x - roadX(s), room = 4.6 + 5 * smooth(1035, 1060, s) * (1 - smooth(1175, 1200, s)), away = Math.max(0, Math.abs(d) - room), up = Math.sign(d) * mountainSide(s), y = roadY(s);
  let h = up > 0 ? up * (away * 0.5 + away * away * 0.0045) : up * Math.min(away * 0.42, 30);
  h += (ridge(x * 0.017, s * 0.017) - 0.35) * 22 * smooth(6, 60, away) + (noise(x * 0.22, s * 0.22) - 0.45) * 1.7 * smooth(0, 7, away);
  const t = terraces(s);
  if (t > 0 && away > 0) {
    const soft = up > 0 ? away * 0.34 : -Math.min(away * 0.3, 24), wavy = soft + Math.sin(s * 0.05 + x * 0.03) * 1.1 * smooth(0, 12, away), step = 1.5, k = wavy / step, f = k - Math.floor(k);
    h = mix(h, (Math.floor(k) + smooth(0.76, 1, f)) * step, t);
  }
  const p = plateau(s);
  if (p > 0) h = mix(h, (noise(x * 0.12, s * 0.12) - 0.5) * 0.5 - smooth(26, 90, Math.abs(d)) * 34, p);
  h -= gorge(s) * (40 + 10 * noise(x * 0.06, s * 0.1)) * (1 - 0.35 * smooth(20, 90, away) * Number(up > 0));
  return y + h - 0.12 * Number(away <= 0);
}
