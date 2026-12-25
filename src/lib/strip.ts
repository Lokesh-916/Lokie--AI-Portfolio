import type { Film } from './reel';

const RUN = 8; // frames in one piece
export const CODEC: VideoDecoderConfig = { codec: 'avc1.640028', optimizeForLatency: true };

/** Can this browser decode the film as video? */
export async function canStrip() {
  try { return typeof VideoDecoder === 'function' && !!(await VideoDecoder.isConfigSupported(CODEC)).supported; } catch { return false; }
}

/** The film in short pieces of video. A piece is decoded on the graphics chip in a few milliseconds, forwards or backwards. */
export class Strip implements Film {
  private files: (ArrayBuffer | undefined)[]; private asked = new Set<number>(); private pics = new Map<number, ImageBitmap>(); private done = new Set<number>(); private stop = new AbortController();
  private at = 0; private dir = 1; private loading = 0; private busy = -1; private missed = 0; private tool: VideoDecoder | null = null; private readonly pieces: number;
  constructor(readonly base: string, readonly n: number, private keep: number, private failed: () => void) { this.pieces = Math.ceil(n / RUN); this.files = Array(this.pieces); }

  /** What to fetch next: every fourth piece along the whole ride, then everything close by, ahead before behind */
  private pick() {
    let best = -1, least = 1e9;
    for (let i = 0; i < this.pieces; i++) {
      if (this.asked.has(i)) continue;
      const d = (i - this.at) * this.dir, far = d < 0 ? -d * 2 : d, cost = far < 3 ? far : i % 4 === 0 ? 3 + far / 4 : far + 4;
      if (cost < least && (i % 4 === 0 || far < 18)) { least = cost; best = i; }
    }
    return best;
  }
  private pump() {
    while (this.loading < 4 && !this.stop.signal.aborted) {
      const i = this.pick(); if (i < 0) return;
      this.asked.add(i); this.loading++;
      fetch(`${this.base}/${String(i).padStart(3, '0')}.bin?v=5`, { signal: this.stop.signal }).then((r) => { if (!r.ok) throw new Error(r.statusText); return r.arrayBuffer(); }).then((b) => { this.files[i] = b; this.work(); }).catch(() => { if (!this.stop.signal.aborted && ++this.missed > 2 && !this.pics.size) this.failed(); /* one missing piece is covered by its neighbour */ }).finally(() => { this.loading--; this.pump(); });
    }
  }
  /** The pieces worth having decoded now, most wanted first */
  private wanted() { const c = this.at, d = this.dir, w = this.keep > 3 ? [c, c + d, c + 2 * d, c - d] : [c, c + d, c - d]; return w.filter((i) => i >= 0 && i < this.pieces); }
  private work() {
    if (this.busy >= 0 || this.stop.signal.aborted) return;
    let i = this.wanted().find((k) => !this.done.has(k) && this.files[k]);
    if (i === undefined && !this.pics.size) i = this.files.reduce<number | undefined>((b, f, k) => (f && (b === undefined || Math.abs(k - this.at) < Math.abs(b - this.at)) ? k : b), undefined);
    if (i !== undefined) void this.decode(i);
  }
  private async decode(i: number) {
    this.busy = i;
    const copies: Promise<void>[] = [];
    try {
      if (!this.tool || this.tool.state === 'closed') { this.tool = new VideoDecoder({ output: (f) => this.take(f), error: () => { /* flush reports it */ } }); this.tool.configure(CODEC); }
      this.sink = copies;
      const b = this.files[i]!, h = new DataView(b), count = h.getUint32(0, true); let at = 4 + count * 4;
      for (let k = 0; k < count; k++) { const size = h.getUint32(4 + k * 4, true); this.tool.decode(new EncodedVideoChunk({ type: k ? 'delta' : 'key', timestamp: (i * RUN + k) * 1000, data: new Uint8Array(b, at, size) })); at += size; }
      await this.tool.flush(); await Promise.all(copies); this.done.add(i);
    } catch { if (!this.stop.signal.aborted) { this.busy = -1; this.failed(); return; } }
    this.busy = -1; this.tidy(); this.work();
  }
  private sink: Promise<void>[] = [];
  private take(f: VideoFrame) {
    const i = Math.round(f.timestamp / 1000);
    this.sink.push(createImageBitmap(f).then((p) => { if (this.stop.signal.aborted || this.pics.has(i)) p.close(); else this.pics.set(i, p); }).finally(() => f.close()));
  }
  private tidy() {
    if (this.done.size <= this.keep) return;
    const far = [...this.done].sort((a, b) => Math.abs(b - this.at) - Math.abs(a - this.at));
    for (const i of far.slice(0, this.done.size - this.keep)) { this.done.delete(i); for (let k = i * RUN; k < (i + 1) * RUN; k++) { this.pics.get(k)?.close(); this.pics.delete(k); } }
  }
  aim(at: number, dir: number) { this.at = Math.min(this.pieces - 1, Math.floor(at / RUN)); this.dir = dir; this.pump(); this.work(); }
  exact = (i: number) => this.pics.get(i);
  near(at: number, within = 1e9) { let best = -1, d = within; for (const i of this.pics.keys()) if (Math.abs(i - at) < d) { d = Math.abs(i - at); best = i; } return best < 0 ? undefined : this.pics.get(best); }
  drop() { this.stop.abort(); if (this.tool && this.tool.state !== 'closed') this.tool.close(); this.pics.forEach((p) => p.close()); this.pics.clear(); }
}
