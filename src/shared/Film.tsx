'use client';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { FRAMES, type WorldId } from '@/content/worlds';
import { calm, clamp, currentTheme, onTheme, smooth, type Theme } from '@/lib/theme';
import { Reel } from './reel';

type FilmId = Exclude<WorldId, 'table'>;
interface Props { id: FilmId; screens: number; children?: ReactNode; whole?: boolean; air?: 'dust' | 'snow' | 'none'; focus?: number; onAt?: (t: number) => void }

/** A rendered camera move that follows the scroll. `whole` ties it to the entire page instead of its own track. */
export function Film({ id, screens, children, whole, air = 'dust', focus = 0.5, onAt }: Props) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), call = useRef(onAt);
  call.current = onAt;

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, g = cv.getContext('2d', { alpha: false })!, still = calm();
    const beats = [...el.querySelectorAll<HTMLElement>('[data-from]')].map((b) => ({ b, a: Number(b.dataset.from), z: Number(b.dataset.to), on: -1 }));
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
    let shape: 'wide' | 'tall' = 'wide', theme: Theme = currentTheme(), reel: Reel, twin: Reel, at = -1, dir = 1, raf = 0, last = 0, w = 1, h = 1, top = 0, span = 1, idle = 0, seen = true, dirty = true;
    const p = { x: 0, y: 0, tx: 0, ty: 0 };
    const motes = Array.from({ length: air === 'none' || still ? 0 : 34 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, s: Math.random() * 9 }));
    const wake = () => { dirty = true; };
    const base = (t: Theme) => `/worlds/${id}/${t}/${shape}`;
    const open = () => {
      reel?.drop(); twin?.drop(); const n = FRAMES[id][shape], keep = shape === 'tall' ? 9 : 14;
      reel = new Reel(base(theme), n, keep, wake); twin = new Reel(base(theme === 'dark' ? 'light' : 'dark'), n, 2, wake);
      void reel.load(Math.max(0, at) * (n - 1), saver ? 4 : 1);
    };
    const measure = () => {
      w = cv.clientWidth; h = cv.clientHeight; const next = w / h < 0.8 ? 'tall' : 'wide'; const k = Math.min(devicePixelRatio || 1, next === 'tall' ? 2 : 1.5, 1920 / w);
      cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      if (whole) { top = 0; span = Math.max(1, document.documentElement.scrollHeight - innerHeight); } else { top = el.getBoundingClientRect().top + scrollY; span = Math.max(1, el.offsetHeight - innerHeight); }
      if (next !== shape || !reel) { shape = next; open(); } wake();
    };
    const paint = (pic: ImageBitmap, alpha: number, t: number) => {
      const zoom = 1.025 + (still ? 0 : 0.006 * Math.sin(t / 5200)), s = Math.max(cv.width / pic.width, cv.height / pic.height) * zoom, pw = pic.width * s, ph = pic.height * s;
      g.globalAlpha = alpha; g.drawImage(pic, (cv.width - pw) * focus - p.x * cv.width * 0.010, (cv.height - ph) / 2 - p.y * cv.height * 0.010, pw, ph);
    };
    const draw = (t: number) => {
      const f = at * (reel.n - 1), a = Math.floor(f), m = f - a, A = reel.exact(a), B = reel.exact(a + 1);
      if (A && B && m > 0.02) { paint(A, 1, t); paint(B, m, t); } else { const q = A ?? reel.near(f); if (!q) return false; paint(q, 1, t); }
      for (const o of motes) {
        const y = (o.y + (air === 'snow' ? 1 : -0.35) * t * 0.000022 * o.z + 9) % 1, x = (o.x + Math.sin(t / 4200 + o.s) * 0.014 + p.x * 0.03 * o.z + at * 0.6 * o.z + 9) % 1, r = (air === 'snow' ? 2.3 : 1.7) * o.z * (cv.width / w);
        g.globalAlpha = (0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t / 1900 + o.s))) * o.z; g.fillStyle = theme === 'dark' ? '#ffe9c8' : '#fff'; g.beginPath(); g.arc(x * cv.width, y * cv.height, r, 0, 7); g.fill();
      }
      g.globalAlpha = 1; return true;
    };
    const page = document.documentElement; let over = false;
    const step = (t: number) => {
      raf = requestAnimationFrame(step); const now = whole ? scrollY < innerHeight * 0.8 : (seen && scrollY < top + el.offsetHeight - 70); if (now !== over) { over = now; page.toggleAttribute('data-film', over); }
      if (!seen) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t; const want = clamp((scrollY - top) / span), n = reel.n - 1;
      if (at < 0) at = want;
      const gap = want - at; if (Math.abs(gap) > 1e-5) dir = gap > 0 ? 1 : -1;
      // Once the page rests, settle on a whole frame so the picture is as crisp as it was rendered
      const rest = Math.abs(gap) < 0.35 / n, aim = rest ? Math.round(want * n) / n : want; at += (aim - at) * (still ? 1 : 1 - Math.exp(-dt * (rest ? 4 : 9)));
      p.x += (p.tx - p.x) * 0.05; p.y += (p.ty - p.y) * 0.05; reel.aim(at * n, dir);
      idle = Math.abs(gap) < 0.002 ? idle + dt : 0; if (idle > 0.6) void twin.decode(Math.round(at * n));
      if (!still || dirty) { if (draw(t)) { el.dataset.ready = ''; dirty = false; } }
      for (const q of beats) {
        const f = Math.min(0.028, (q.z - q.a) / 3), o = (q.a <= 0 ? 1 : smooth(q.a, q.a + f, want)) * (q.z >= 1 ? 1 : 1 - smooth(q.z - f, q.z, want)), r = Math.round(o * 100) / 100;
        if (r === q.on) continue; q.on = r; q.b.style.opacity = String(r); q.b.style.translate = still ? '' : `0 ${((want < (q.a + q.z) / 2 ? 1 : -1) * (1 - r) * 34).toFixed(1)}px`; q.b.style.visibility = r < 0.02 ? 'hidden' : 'visible';
      }
      call.current?.(at);
    };
    measure(); raf = requestAnimationFrame(step);
    const off = onTheme((next) => {
      if (next === theme) return; theme = next; const old = reel, n = reel.n, i = Math.round(Math.max(0, at) * (n - 1)), had = twin.near(i);
      if (had) { const keepTwin = twin; reel = keepTwin; draw(performance.now()); }
      const fresh = new Reel(base(theme), n, shape === 'tall' ? 9 : 14, wake), shown = had ? reel : old;
      void fresh.decode(i).then(() => { reel = fresh; if (shown !== old) old.drop(); shown.drop(); twin = new Reel(base(theme === 'dark' ? 'light' : 'dark'), n, 2, wake); draw(performance.now()); void fresh.load(i, saver ? 4 : 1); });
    });
    const point = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !still) { p.tx = e.clientX / innerWidth - 0.5; p.ty = e.clientY / innerHeight - 0.5; } };
    const ro = new ResizeObserver(measure); ro.observe(cv); ro.observe(document.body); addEventListener('pointermove', point, { passive: true });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: '20%' }); io.observe(whole ? cv : el);
    return () => { cancelAnimationFrame(raf); page.removeAttribute('data-film'); off(); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', point); reel.drop(); twin.drop(); };
  }, [id, whole, air, focus]);

  return (
    <section ref={root} className={`film${whole ? ' whole' : ''}`} style={{ '--screens': screens } as CSSProperties}>
      <div className="stage">
        {(['dark', 'light'] as const).map((t) => <picture key={t} className={`poster ${t}`}><source media="(max-aspect-ratio: 4/5)" srcSet={`/worlds/${id}/${t}/tall/000.avif`} /><img src={`/worlds/${id}/${t}/wide/000.avif`} alt="" loading="lazy" /></picture>)}
        <canvas ref={canvas} aria-hidden="true" />
        {!whole && children}
      </div>
      {whole && children}
    </section>
  );
}
/** Something that shows between two points of the film, 0 to 1 */
export function Beat({ from, to, className = '', children }: { from: number; to: number; className?: string; children: ReactNode }) {
  return <div className={`beat ${className}`} data-from={from} data-to={to} style={from > 0 ? { opacity: 0, visibility: 'hidden' } : undefined}>{children}</div>;
}
