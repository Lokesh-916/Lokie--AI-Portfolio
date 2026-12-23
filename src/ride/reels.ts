import { SHOTS } from '@/content/ride';
import { Reel } from '@/lib/reel';

export type Shape = 'wide' | 'tall';
/** One reel per place, for one theme and one screen shape. Opens a place shortly before it is needed. */
export function openReels(theme: string, shape: Shape, keep: number, wake: () => void) {
  const all = new Map<number, Reel>(), full = new Set<number>(); let chain = Promise.resolve();
  const open = (i: number) => {
    let r = all.get(i);
    if (!r) { const s = SHOTS[i]; r = new Reel(`/film/${s.id}/${theme}/${shape}`, s[shape], keep, wake); all.set(i, r); }
    return r;
  };
  return {
    shape, theme, of: (i: number) => all.get(i),
    /** The place on screen loads first, then the next one, so the network is never split between far away places */
    want(i: number, at: number) {
      for (const [k, step] of [[i, 1], [i + 1, 4], [i + 1, 1], [i - 1, 4]] as const) {
        if (!SHOTS[k] || full.has(k) || full.has(k + step / 100)) continue;
        full.add(step === 1 ? k : k + step / 100); const r = open(k), from = k === i ? at : k > i ? 0 : r.n - 1;
        if (k === i) void r.load(from, step); else chain = chain.then(() => r.load(from, step)).catch(() => {});
      }
      for (const [k, r] of all) if (Math.abs(k - i) > 1) r.rest();
    },
    drop: () => all.forEach((r) => r.drop()),
  };
}
export type Reels = ReturnType<typeof openReels>;
