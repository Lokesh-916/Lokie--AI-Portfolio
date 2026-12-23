/** Keeps the small encoded files in memory and only a few decoded pictures around the current one, so phones do not run out. */
export class Reel {
  private files: (Blob | undefined)[]; private pics = new Map<number, ImageBitmap>(); private busy = new Set<number>(); private stop = new AbortController();
  constructor(private base: string, readonly n: number, private keep: number, private wake: () => void) { this.files = Array(n); }
  private url = (i: number) => `${this.base}/${String(i).padStart(3, '0')}.avif`;
  private async file(i: number) {
    if (!this.files[i]) { const r = await fetch(this.url(i), { signal: this.stop.signal }); if (!r.ok) throw new Error(this.url(i)); this.files[i] = await r.blob(); }
    return this.files[i]!;
  }
  /** Every 16th frame first, then the gaps, so scrolling works long before everything has arrived */
  async load(from: number, step = 1) {
    const order = [Math.round(from)]; for (let s = 16; s >= step; s /= 2) for (let i = 0; i < this.n; i += s) order.push(i);
    const list = [...new Set(order)]; let k = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (k < list.length && !this.stop.signal.aborted) { const i = list[k++]; try { await this.file(i); this.wake(); } catch { /* a missing frame is covered by its neighbour */ } } }));
  }
  async decode(i: number) {
    if (i < 0 || i >= this.n || this.pics.has(i) || this.busy.has(i)) return;
    this.busy.add(i);
    try { const p = await createImageBitmap(await this.file(i)); if (this.stop.signal.aborted) p.close(); else { this.pics.set(i, p); this.wake(); } } catch { /* same */ } finally { this.busy.delete(i); }
  }
  /** Decodes around a position and lets go of what is far away */
  aim(at: number, dir: number) {
    const c = Math.round(at), ahead = Math.floor(this.keep * 0.6);
    for (let k = 0; k <= ahead; k++) for (const i of [c + k * dir, c - Math.floor(k / 2) * dir]) if (this.files[i] || k === 0) void this.decode(i);
    if (this.pics.size > this.keep) { const far = [...this.pics.keys()].sort((a, b) => Math.abs(b - c) - Math.abs(a - c)); for (const i of far.slice(0, this.pics.size - this.keep)) { this.pics.get(i)!.close(); this.pics.delete(i); } }
  }
  exact = (i: number) => this.pics.get(i);
  near(at: number) { let best = -1, d = 1e9; for (const i of this.pics.keys()) if (Math.abs(i - at) < d) { d = Math.abs(i - at); best = i; } return best < 0 ? undefined : this.pics.get(best); }
  /** Lets go of the decoded pictures but keeps the small files */
  rest() { this.pics.forEach((p) => p.close()); this.pics.clear(); }
  drop() { this.stop.abort(); this.pics.forEach((p) => p.close()); this.pics.clear(); }
}
