/** A strip of pictures along the ride, however it is stored */
export interface Film { readonly base: string; readonly n: number; aim(at: number, dir: number): void; exact(i: number): ImageBitmap | undefined; near(at: number, within?: number): ImageBitmap | undefined; drop(): void }

/** For browsers that cannot decode the film as video: one file for every picture. Keeps the small encoded files in memory and only a few decoded pictures around the current one, so phones do not run out. */
export class Reel implements Film {
  private files: (Blob | undefined)[]; private asked = new Set<number>(); private pics = new Map<number, ImageBitmap>(); private busy = new Set<number>(); private stop = new AbortController(); private at = 0; private loading = 0;
  constructor(readonly base: string, readonly n: number, private keep: number) { this.files = Array(n); }
  private url = (i: number) => `${this.base}/${String(i).padStart(3, '0')}.avif?v=4`;

  /** What to fetch next: a loose string of pictures along the whole ride, then everything close by, ahead before behind */
  private pick() {
    let best = -1, least = 1e9;
    for (let i = 0; i < this.n; i++) {
      if (this.asked.has(i)) continue;
      const d = i - this.at, far = d < 0 ? -d * 2 : d, cost = i % 16 === 0 ? far / 12 : i % 4 === 0 ? far / 3 + 4 : far + 6;
      if (cost < least && (i % 16 === 0 || far < 150)) { least = cost; best = i; }
    }
    return best;
  }
  private pump() {
    while (this.loading < 6 && !this.stop.signal.aborted) {
      const i = this.pick(); if (i < 0) return;
      this.asked.add(i); this.loading++;
      fetch(this.url(i), { signal: this.stop.signal }).then((r) => { if (!r.ok) throw new Error(r.statusText); return r.blob(); }).then((b) => { this.files[i] = b; }).catch(() => { /* a missing picture is covered by its neighbour */ }).finally(() => { this.loading--; this.pump(); });
    }
  }
  private async decode(i: number) {
    const f = this.files[i]; if (!f || this.pics.has(i) || this.busy.has(i)) return;
    this.busy.add(i);
    try { const p = await createImageBitmap(f); if (this.stop.signal.aborted) p.close(); else this.pics.set(i, p); } catch { /* same */ } finally { this.busy.delete(i); }
  }
  /** Fetches and decodes around a position and lets go of what is far away */
  aim(at: number, dir: number) {
    const c = Math.round(at), ahead = Math.floor(this.keep * 0.6); this.at = c; this.pump();
    if (this.busy.size < 5) for (let k = 0; k <= ahead; k++) { void this.decode(c + k * dir); if (k % 2 === 0) void this.decode(c - (k / 2) * dir); }
    if (!this.near(at, 6)) for (let k = 4; k < 24; k++) if (this.files[c + k] || this.files[c - k]) { void this.decode(this.files[c + k] ? c + k : c - k); break; }
    if (this.pics.size > this.keep) { const far = [...this.pics.keys()].sort((a, b) => Math.abs(b - c) - Math.abs(a - c)); for (const i of far.slice(0, this.pics.size - this.keep)) { this.pics.get(i)!.close(); this.pics.delete(i); } }
  }
  exact = (i: number) => this.pics.get(i);
  near(at: number, within = 1e9) { let best = -1, d = within; for (const i of this.pics.keys()) if (Math.abs(i - at) < d) { d = Math.abs(i - at); best = i; } return best < 0 ? undefined : this.pics.get(best); }
  drop() { this.stop.abort(); this.pics.forEach((p) => p.close()); this.pics.clear(); }
}
