import type { Theme } from '@/lib/theme';

export type Shape = 'wide' | 'tall';
/** Every scene, in the order the home page plays them. `focus` is the part of the picture kept when the window crops it. */
export const SCENES = [
  { id: 'hammer', name: 'Hello', n: 72, focus: 0.74 },
  { id: 'suit', name: 'Taken apart', n: 96, focus: 0.72 },
  { id: 'web', name: 'Work', n: 64, focus: 0.6 },
  { id: 'shield', name: 'Experience', n: 72, focus: 0.7 },
  { id: 'vault', name: 'The plan', n: 72, focus: 0.62 },
  { id: 'bench', name: 'Off duty', n: 72, focus: 0.5 },
  { id: 'road', name: 'The road', n: 72, focus: 0.62 },
] as const;
export type SceneId = (typeof SCENES)[number]['id'];
export const sceneIndex = (id: SceneId) => SCENES.findIndex((s) => s.id === id);

export const SIZE = { wide: [1600, 900], tall: [720, 1280] } as const;
const STEP = { wide: 1, tall: 2 } as const;
const pad = (i: number) => String(i).padStart(3, '0');
export const frameUrl = (theme: Theme, shape: Shape, id: string, i: number) => `/film/${theme === 'dark' ? 'night' : 'day'}/${shape}/${id}-${pad(i)}.avif`;

/** Frames of one scene in one light. Files arrive coarse to fine, and only the pictures around the playhead stay decoded. */
export class Reel {
  private files: (Blob | null)[];
  private pictures = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private asked = new Set<number>();
  readonly step: number;
  readonly last: number;
  constructor(readonly theme: Theme, readonly shape: Shape, readonly id: string, n: number, private keep: number, private queue: Queue, private ready: () => void) {
    this.step = STEP[shape]; this.last = Math.floor((n - 1) / this.step); this.files = Array(this.last + 1).fill(null);
  }
  /** Asks for frames a..b, every 8th first, so there is always something close to show. */
  load(a = 0, b = this.last, rank = 0, coarse = false) {
    for (const [gap, late] of coarse ? [[8, 0]] : [[8, 0], [4, 1], [2, 2], [1, 3]]) for (let i = Math.max(0, a); i <= Math.min(this.last, b); i++) if (i % gap === 0 || i === a || i === b) this.fetch(i, rank + late);
  }
  private fetch(i: number, rank: number) {
    if (this.asked.has(i)) return;
    this.asked.add(i);
    this.queue.add(rank, async (signal) => {
      const r = await fetch(frameUrl(this.theme, this.shape, this.id, i * this.step), { signal });
      if (!r.ok) throw new Error(String(r.status));
      this.files[i] = await r.blob(); this.ready();
    }, () => this.asked.delete(i));
  }
  /** The picture for frame i, or the closest one on hand. Also decodes what comes next. */
  at(i: number, ahead: number): [number, ImageBitmap] | null {
    const want = [0, ahead, -ahead, 2 * ahead, 3 * ahead].map((d) => i + d).filter((k) => k >= 0 && k <= this.last);
    if (!this.files[i]) { this.fetch(i, -1); for (let d = 1; d <= this.last; d++) { const k = this.files[i - d] ? i - d : this.files[i + d] ? i + d : -1; if (k >= 0) { want.push(k); break; } } }
    for (const k of want) this.decode(k);
    let best = -1;
    for (const k of this.pictures.keys()) if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k;
    if (best < 0) return null;
    if (this.pictures.size > this.keep) { const far = [...this.pictures.keys()].sort((p, q) => Math.abs(q - i) - Math.abs(p - i))[0]; if (far !== best) { this.pictures.get(far)!.close(); this.pictures.delete(far); } }
    return [best, this.pictures.get(best)!];
  }
  private decode(i: number) {
    const f = this.files[i];
    if (!f || this.pictures.has(i) || this.busy.has(i) || this.busy.size > 4) return;
    this.busy.add(i);
    createImageBitmap(f).then((p) => { this.pictures.set(i, p); this.ready(); }).catch(() => { this.files[i] = null; }).finally(() => this.busy.delete(i));
  }
  drop() { for (const p of this.pictures.values()) p.close(); this.pictures.clear(); }
}

type Job = { rank: number; run: (s: AbortSignal) => Promise<void>; failed: () => void };
/** Downloads a few files at a time, most urgent first. */
export class Queue {
  private jobs: Job[] = [];
  private live = 0;
  private stop = new AbortController();
  /** While the page moves fast only urgent files start, so scrolling stays smooth */
  calm = true;
  constructor(private lanes: number) {}
  rest(calm: boolean) { if (calm !== this.calm) { this.calm = calm; if (calm) this.next(); } }
  add(rank: number, run: Job['run'], failed: () => void) {
    let i = this.jobs.length; while (i > 0 && this.jobs[i - 1].rank > rank) i--;
    this.jobs.splice(i, 0, { rank, run, failed }); this.next();
  }
  clear() { this.jobs.splice(0).forEach((j) => j.failed()); }
  end() { this.jobs = []; this.stop.abort(); }
  private next() {
    while (this.live < this.lanes && this.jobs.length && (this.calm || this.jobs[0].rank < 2)) {
      const j = this.jobs.shift()!; this.live++;
      j.run(this.stop.signal).catch(j.failed).finally(() => { this.live--; if (!this.stop.signal.aborted) this.next(); });
    }
  }
}
