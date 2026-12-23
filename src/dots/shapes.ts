/** Every picture the dots can form. Drawn in grey on a 1000 by 1000 sheet, dark means big dots. */
type C = CanvasRenderingContext2D;
export const SIZE = 1000;

const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const grey = (v: number) => { const c = Math.round(255 * (1 - v)); return `rgb(${c} ${c} ${c})`; };
const ball = (c: C, x: number, y: number, r: number) => { const g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.05, x, y, r); g.addColorStop(0, grey(0.1)); g.addColorStop(0.55, grey(0.5)); g.addColorStop(1, grey(1)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const slope = (c: C, x0: number, y0: number, x1: number, y1: number, a: number, b: number) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, grey(a)); g.addColorStop(1, grey(b)); return g; };
const poly = (c: C, p: number[][], fill: string | CanvasGradient) => { c.fillStyle = fill; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

const word = (text: string) => (c: C) => {
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-display'); let s = 620;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${s}px ${face}`; while (c.measureText(text).width > 930) c.font = `800 ${(s -= 10)}px ${face}`;
  c.fillStyle = slope(c, 100, 200, 900, 800, 0.35, 1); c.fillText(text, 500, 520);
};

export const DRAW: Record<string, (c: C) => void> = {
  // Clips, two nodes, one story
  'mr-video': (c) => {
    for (let i = 0; i < 9; i++) { const y = 70 + i * 97; c.fillStyle = slope(c, 40, y, 230, y + 74, 0.35, 0.95); c.fillRect(40, y, 190, 74); c.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { c.fillRect(50 + k * 31, y + 6, 16, 9); c.fillRect(50 + k * 31, y + 59, 16, 9); } }
    c.lineWidth = 9; for (let i = 0; i < 9; i++) { const y = 107 + i * 97, n = i < 5 ? 280 : 720; c.strokeStyle = grey(0.55); c.beginPath(); c.moveTo(236, y); c.bezierCurveTo(330, y, 330, n, 420, n); c.stroke(); }
    for (const n of [280, 720]) { c.beginPath(); c.moveTo(560, n); c.bezierCurveTo(660, n, 660, 500, 760, 500); c.lineWidth = 16; c.strokeStyle = grey(0.8); c.stroke(); ball(c, 500, n, 128); }
    ball(c, 822, 500, 158);
  },
  // A stack of paper that keeps going
  'case-diary': (c) => {
    const r = seeded(5); for (let i = 0; i < 15; i++) { const y = 850 - i * 47, x = 500 + Math.sin(i * 0.6) * 42 + (r() - 0.5) * 34, w = 330 + r() * 40, d = 120; poly(c, [[x - w, y], [x, y + d], [x + w, y], [x, y - d]], slope(c, x - w, y, x + w, y, 0.08, 0.38)); poly(c, [[x - w, y], [x, y + d], [x, y + d + 26], [x - w, y + 26]], grey(0.62)); poly(c, [[x + w, y], [x, y + d], [x, y + d + 26], [x + w, y + 26]], grey(1)); }
    c.strokeStyle = grey(0.85); c.lineWidth = 11; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(330 + i * 44, 192 - i * 13); c.lineTo(560 + i * 44, 268 - i * 13); c.stroke(); }
  },
  // A sphere of knowledge, one side coming loose
  unlearning: (c) => {
    ball(c, 460, 500, 400); const r = seeded(11); c.fillStyle = '#fff'; for (let i = 0; i < 900; i++) { const t = r(), x = 480 + t * 420, y = 60 + r() * 880; if (r() < (x - 480) / 330) { const s = 14 + r() * 46; c.fillRect(x, y, s, s); } }
    for (let i = 0; i < 90; i++) { const x = 700 + r() * 290, s = 8 + r() * 22; c.fillStyle = grey(0.5 + r() * 0.5); c.fillRect(x, 160 + r() * 680, s, s); }
  },
  // Seven gates, one inside the other
  protoflow: (c) => { for (let i = 0; i < 7; i++) { const w = 470 - i * 62, top = 520 - i * 24, w2 = w - 40, base = 960 - i * 40; c.fillStyle = slope(c, 500 - w, 0, 500 + w, 0, 0.98 - i * 0.06, 0.3); c.beginPath(); c.moveTo(500 - w, base); c.lineTo(500 - w, top); c.arc(500, top, w, Math.PI, 0); c.lineTo(500 + w, base); c.lineTo(500 + w2, base); c.lineTo(500 + w2, top); c.arc(500, top, w2, 0, Math.PI, true); c.lineTo(500 - w2, base); c.fill(); } ball(c, 500, 640, 52); },
  sevasetu: (c) => {
    c.lineWidth = 17; const at = (x: number) => 210 + 380 * (1 - ((x - 500) / 250) ** 2) * 0.95; c.strokeStyle = grey(0.95); c.beginPath(); for (let x = 250; x <= 750; x += 10) c.lineTo(x, at(x)); c.stroke(); c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(150, 470, 250, 200); c.moveTo(1000, 560); c.quadraticCurveTo(850, 470, 750, 200); c.stroke();
    c.lineWidth = 9; c.strokeStyle = grey(0.6); for (let x = 280; x < 750; x += 34) { c.beginPath(); c.moveTo(x, at(x)); c.lineTo(x, 640); c.stroke(); }
    for (const x of [250, 750]) { c.fillStyle = slope(c, x - 40, 0, x + 40, 0, 0.45, 1); c.fillRect(x - 38, 140, 76, 700); } c.fillStyle = slope(c, 0, 620, 0, 690, 1, 0.55); c.fillRect(0, 624, 1000, 62);
    for (let i = 0; i < 6; i++) { c.fillStyle = grey(0.5 - i * 0.06); c.fillRect(40 + i * 60, 800 + i * 30, 920 - i * 120, 13); }
  },
  croporia: (c) => {
    const leaf = new Path2D('M500 960C500 700 505 640 500 560C250 600 90 420 110 110C400 120 520 270 500 560C520 330 640 190 900 170C930 470 760 640 500 640'); c.fillStyle = slope(c, 120, 100, 900, 700, 0.95, 0.25); c.fill(leaf); c.strokeStyle = grey(1); c.lineWidth = 26; c.beginPath(); c.moveTo(500, 970); c.quadraticCurveTo(510, 760, 500, 560); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 11; c.beginPath(); c.moveTo(500, 550); c.quadraticCurveTo(330, 390, 150, 150); c.moveTo(512, 600); c.quadraticCurveTo(680, 420, 870, 210); for (let i = 1; i < 6; i++) { const t = i / 6; c.moveTo(500 - 330 * t, 550 - 385 * t); c.lineTo(520 - 330 * t + 50, 440 - 385 * t); c.moveTo(500 - 330 * t, 550 - 385 * t); c.lineTo(370 - 300 * t, 540 - 330 * t); c.moveTo(512 + 340 * t, 600 - 380 * t); c.lineTo(500 + 350 * t, 470 - 330 * t); c.moveTo(512 + 340 * t, 600 - 380 * t); c.lineTo(640 + 300 * t, 580 - 330 * t); } c.stroke();
  },
  // The left half is clear, the right is still in the haze
  'deep-dehazing': (c) => {
    ball(c, 640, 270, 120); const rows = [[0.35, 480, 150], [0.6, 620, 190], [1, 780, 160]]; rows.forEach(([d, y, h], k) => { const p = [[0, 1000]]; for (let x = 0; x <= 1000; x += 20) p.push([x, y - Math.abs(Math.sin(x * 0.009 + k * 1.9) * 0.7 + Math.sin(x * 0.021 + k) * 0.35) * h]); p.push([1000, 1000]); poly(c, p, grey(d)); });
    const g = c.createLinearGradient(380, 0, 900, 0); g.addColorStop(0, 'rgb(255 255 255 / 0)'); g.addColorStop(1, 'rgb(255 255 255 / 0.86)'); c.fillStyle = g; c.fillRect(0, 0, 1000, 1000);
  },
  fog: (c) => { const r = seeded(3); for (let i = 0; i < 70; i++) { const x = r() * 1000, y = 120 + r() * 760, s = 90 + r() * 170, g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, 'rgb(0 0 0 / 0.16)'); g.addColorStop(1, 'rgb(0 0 0 / 0)'); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); } },
  eye: (c) => { c.fillStyle = slope(c, 0, 250, 0, 750, 0.9, 0.3); c.beginPath(); c.moveTo(20, 500); c.quadraticCurveTo(500, -20, 980, 500); c.quadraticCurveTo(500, 1020, 20, 500); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(80, 500); c.quadraticCurveTo(500, 70, 920, 500); c.quadraticCurveTo(500, 930, 80, 500); c.fill(); ball(c, 500, 500, 208); c.fillStyle = '#000'; c.beginPath(); c.arc(500, 500, 92, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(448, 440, 40, 0, 7); c.fill(); },
  steps: (c) => { for (let i = 0; i < 6; i++) { const x = 60 + i * 148, h = 130 + i * 140; c.fillStyle = slope(c, 0, 940 - h, 0, 940, 1, 0.18); c.fillRect(x, 940 - h, 132, h); } ball(c, 866, 60 + 24, 62); },
  stone: (c) => { c.fillStyle = grey(0.95); c.beginPath(); c.moveTo(230, 420); c.arc(500, 420, 270, Math.PI, 0); c.lineTo(230, 420); c.fill(); c.fillStyle = slope(c, 230, 0, 770, 0, 0.06, 0.4); c.fillRect(230, 420, 540, 470); c.fillStyle = grey(0.7); c.fillRect(130, 890, 740, 60); const f = getComputedStyle(document.documentElement).getPropertyValue('--font-display'); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `800 150px ${f}`; c.fillText('2026', 500, 370); c.fillStyle = '#000'; c.font = `800 124px ${f}`; c.fillText('Forage', 500, 630); c.fillText('AI', 500, 770); },
  marks: word('599'),
};
// File, then the part of it to use: left, top and width as shares of the width
const ART: Record<string, [string, number, number, number]> = { portrait: ['trio-tall', 0.27, 0, 0.7], trio: ['trio', 0, 0, 1], dog: ['dog-sit', 0, 0, 1], asleep: ['dog-sleep', 0, 0, 1], walk: ['dog-walk', 0, 0, 1] };

/** x, y, radius on the page and radius on the lime, for each dot in sheet units */
export async function dotsOf(name: string, n: number, light: boolean) {
  const el = document.createElement('canvas'); el.width = el.height = SIZE;
  const c = el.getContext('2d', { willReadFrequently: true })!; let photo = false, cut = false;
  if (ART[name]) {
    const im = new Image(); const [file, left, top, wide] = ART[name]; im.src = `/art/${file}.webp`; await im.decode(); const sw = im.width * wide, sh = Math.min(im.height - top * im.width, wide < 1 ? sw : 1e9), k = Math.min(SIZE / sw, SIZE / sh); photo = true; cut = wide < 1;
    c.drawImage(im, left * im.width, top * im.width, sw, sh, (SIZE - sw * k) / 2, SIZE - sh * k, sw * k, sh * k);
  } else { await document.fonts.ready; c.fillStyle = '#fff'; c.fillRect(0, 0, SIZE, SIZE); (DRAW[name] ?? word(name.split('-').map((w) => w[0].toUpperCase()).join('').slice(0, 3)))(c); }
  const px = c.getImageData(0, 0, SIZE, SIZE).data; let page = 0, lime = 0;
  // Sets the darkness of a point on the page and on the lime. On a dark page dots are the light, so a photo is read the other way round.
  const read = (x: number, y: number) => {
    const i = ((y | 0) * SIZE + (x | 0)) * 4; let a = px[i + 3] / 255; const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
    if (!photo) { page = lime = 1 - l; return; }
    if (cut) a *= Math.min(1, x / 260) ** 0.8 * Math.min(1, (SIZE - y) / 130, (SIZE - x) / 130);
    lime = a * Math.min(1, Math.max(0.03, 1 - l * 1.22) ** 0.94 * 1.15); page = light ? lime : a * Math.max(0, l * 1.25 - 0.1);
  };
  let full = 0; for (let y = 10; y < SIZE; y += 20) for (let x = 10; x < SIZE; x += 20) { read(x, y); if (page > 0.05 || lime > 0.05) full++; }
  const g = Math.max(4.6, Math.sqrt((full * 400) / n) * 1.03), out: number[][] = [], cos = Math.cos(0.4), sin = Math.sin(0.4), m = Math.ceil(710 / g);
  for (let a = -m; a < m; a++) for (let b = -m; b < m; b++) { // a tilted grid, like a printing screen
    const x = 500 + (a * cos - b * sin) * g, y = 500 + (a * sin + b * cos) * g; if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    read(x, y); if (page > 0.05 || lime > 0.05) out.push([x, y, Math.sqrt(page) * g * 0.64, Math.sqrt(lime) * g * 0.64, x + ((y * 7.7) % 260)]);
  }
  out.sort((p, q) => p[4] - q[4]);
  const res = new Float32Array(n * 4), k = out.length; if (!k) return res;
  for (let i = 0; i < n; i++) { const p = out[k <= n ? i % k : Math.floor((i * k) / n)]; res[i * 4] = p[0] - 500; res[i * 4 + 1] = p[1] - 500; if (i < k) { res[i * 4 + 2] = p[2]; res[i * 4 + 3] = p[3]; } }
  return res;
}
