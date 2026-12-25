/** The name on the first screen, made of dots. They swarm in, move away from the pointer and blow off when the ride starts. */
export function openLetters(phone: boolean) {
  const MAX = phone ? 4400 : 12000, d = new Float32Array(MAX * 4), v = new Float32Array(MAX * 2), home = new Float32Array(MAX * 3), pull = new Float32Array(MAX), mouse = { x: -999, y: -999 };
  let n = 0, w = 1, h = 1;
  return {
    d, mouse, count: () => n,
    /** Finds a dot for every spot of ink in the words, on a tilted grid like a printing screen. Dots on an edge are smaller, by how much ink they cover */
    lay(lines: string[], W: number, H: number, box: { x: number; y: number; size: number; right?: boolean }) {
      if (W < 1 || !box.size) return; w = W; h = H; const { size } = box, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!, face = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif';
      const ink = () => { g.font = `800 ${size}px ${face}`; g.letterSpacing = `${-size * 0.02}px`; }; ink(); c.width = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width)) + size * 0.1); c.height = Math.ceil(size * (0.92 * lines.length + 0.25)); ink(); lines.forEach((l, i) => g.fillText(l, 0, size * (0.82 + i * 0.92)));
      const px = g.getImageData(0, 0, c.width, c.height).data; let list: number[][] = [], step = Math.max(phone ? 2.3 : 3.1, size / 52);
      for (;;) {
        list = []; const cos = Math.cos(0.42) * step, sin = Math.sin(0.42) * step, m = Math.ceil((c.width + c.height) / step / 1.4);
        for (let a = -m; a < m; a++) for (let b = -m; b < m; b++) { const x = c.width / 2 + a * cos - b * sin, y = c.height / 2 + a * sin + b * cos; if (x < 0 || y < 0 || x >= c.width || y >= c.height) continue; let k = 0; for (let i = 0; i < 9; i++) k += (px[(Math.round(y + ((i / 3 | 0) - 1) * step * 0.36) * c.width + Math.round(x + (i % 3 - 1) * step * 0.36)) * 4 + 3] || 0) / 2295; if (k > 0.14) list.push([x + box.x, y + box.y, step * 0.56 * Math.sqrt(k)]); }
        if (list.length <= MAX) break; step *= 1.05;
      }
      const first = n === 0; n = list.length;
      for (let i = 0; i < n; i++) { home.set(list[i], i * 3); if (first || !pull[i]) { const a = Math.random() * 6.3, r = 0.3 + Math.random() * 0.7; d[i * 4] = list[i][0] + Math.cos(a) * r * W * 0.5; d[i * 4 + 1] = list[i][1] + Math.sin(a) * r * H * 0.5; pull[i] = 14 + Math.random() * 40; } }
    },
    /** away goes from 0, settled, to 1, blown off */
    step(dt: number, away: number, t: number, still: boolean) {
      const near = phone ? 60 : 105;
      for (let i = 0; i < n; i++) {
        const j = i * 4, m = i * 2, hx = home[i * 3], hy = home[i * 3 + 1], s = pull[i], late = Math.min(1, Math.max(0, away * 1.7 - (hx / w) * 0.45 - ((i * 7) % 10) * 0.025)), f = late * late;
        const tx = hx + f * w * (0.35 + (s - 14) * 0.012) + Math.sin(i * 1.7 + t) * f * 90, ty = hy - f * h * (0.1 + ((i * 13) % 17) * 0.02) + Math.cos(i * 2.3 + t * 0.8) * f * 120;
        if (still) { d[j] = tx; d[j + 1] = ty; }
        else {
          const damp = 1.6 * Math.sqrt(s); let ax = (tx - d[j]) * s - v[m] * damp, ay = (ty - d[j + 1]) * s - v[m + 1] * damp;
          const x = d[j] - mouse.x, y = d[j + 1] - mouse.y, q = x * x + y * y;
          if (q < near * near) { const r = Math.sqrt(q) + 0.1, k = (1 - r / near) * 5200; ax += (x / r) * k; ay += (y / r) * k; }
          v[m] += ax * dt; v[m + 1] += ay * dt; d[j] += v[m] * dt; d[j + 1] += v[m + 1] * dt;
        }
        d[j + 2] = home[i * 3 + 2] * (1 + 0.12 * Math.sin(t * 1.4 + hx * 0.012 + hy * 0.008)); d[j + 3] = 1 - late;
      }
    },
  };
}
