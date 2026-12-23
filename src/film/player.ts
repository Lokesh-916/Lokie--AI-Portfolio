import { clamp, mix, pacer, type Theme } from '@/lib/theme';
import { Queue, Reel, SCENES, SIZE, type Shape } from './reel';
import { FRAGMENT, VERTEX } from './shader';

/** One long timeline. Scene i plays from 2i to 2i+1, and the space up to 2i+2 is the change into the next one. */
export const film = {
  target: 0, at: 0, theme: 'dark' as Theme, still: false, snap: true, hidden: false,
  home: true, span: [0, 0] as [number, number],        // frames a sub page moves through, as parts of the scene
  view: { x: 0.5, y: 0.5, zoom: 1 }, name: false,      // where to look on a held frame, and whether the big name shows
  charge: 0, held: false, tip: [0.7, 0.05],
  drop: { i: -1, x: 0.5, y: 0.5 }, pictures: [] as { src?: string; slug: string }[],
  strike: () => {},
};
/** Radius of the big water drop, as a part of the window height */
export const dropSize = () => (shapeNow() === 'tall' ? Math.min(0.17, (0.36 * win.w) / win.h) : Math.min(0.225, (0.15 * win.w) / win.h));
// Where the big name stops being readable
const NAME_END = 0.26;
const CUTS = 18, CUT_STEP = 2;

/** Window size, kept here because asking the browser for it in every frame makes it lay the page out again */
export const win = { w: 1, h: 1 };
export const measureWindow = () => { win.w = innerWidth; win.h = innerHeight; };
export const shapeNow = (): Shape => (win.w / win.h < 0.8 ? 'tall' : 'wide');

/** The part of a picture that fills the window, as offset and scale. Labels use it too, so they stay on their objects. */
export function crop(scene: number, shape: Shape): [number, number, number, number] {
  const [iw, ih] = SIZE[shape], r = win.w / win.h / (iw / ih), f = shape === 'tall' ? 0.5 : SCENES[scene].focus;
  let w = Math.min(1, r), h = Math.min(1, 1 / r), x = (1 - w) * f, y = (1 - h) * 0.55;
  const { zoom } = film.view;
  if ((SCENES[scene].id === 'web' || !film.home) && zoom > 1.001) {
    const cw = w / zoom, ch = h / zoom; x = clamp(film.view.x - cw * 0.5, 0, 1 - cw); y = clamp(film.view.y - ch * 0.5, 0, 1 - ch); w = cw; h = ch;
  }
  // A little is kept back at every edge for the drift that follows the pointer
  const m = 0.012; return [x + w * m, y + h * m, w * (1 - 2 * m), h * (1 - 2 * m)];
}

function drawName(gl: WebGL2RenderingContext, tex: WebGLTexture, w: number, h: number) {
  const c = document.createElement('canvas'), tall = h > w; c.width = Math.min(2048, Math.round(w)); c.height = Math.round((c.width * h) / w);
  const g = c.getContext('2d')!, family = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif';
  // The width of the letters is set on an element, because canvas text cannot reach that part of the font by itself
  c.style.cssText = `position:fixed;left:-9999px;font-variation-settings:'wdth' 130;font-stretch:130%`; document.body.append(c);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = '-0.05em';
  const type = (px: number) => { g.font = `680 ${px}px ${family}`; }, W = c.width; type(100);
  if (tall) {
    // The handle stands between the two halves, so no letter hides behind it
    const size = 100 * Math.min((W * 0.405) / g.measureText('Lok').width, (W * 0.435) / g.measureText('esh').width), y = c.height * 0.27 + size * 0.72; type(size);
    g.textAlign = 'right'; g.fillText('Lok', W * 0.435, y); g.textAlign = 'left'; g.fillText('esh', W * 0.525, y);
  } else { const size = Math.min((100 * W * 0.9) / g.measureText('Lokesh').width, c.height * 0.52); type(size); g.fillText('Lokesh', W / 2, c.height * 0.17 + size * 0.72); }
  c.remove();
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
}

/** What a drop holds: the project's screenshot, or a small drawing of how it works */
async function drawDrop({ src, slug }: { src?: string; slug: string }) {
  const c = document.createElement('canvas'); c.width = c.height = 768; const g = c.getContext('2d')!;
  if (src) {
    const im = await createImageBitmap(await (await fetch(src)).blob()); const k = 768 / Math.min(im.width, im.height); g.fillStyle = '#fff'; g.fillRect(0, 0, 768, 768); g.imageSmoothingQuality = 'high'; g.drawImage(im, im.width > im.height ? -(im.width * k - 768) * 0.22 : 0, 0, im.width * k, im.height * k); return c;
  }
  const bg = g.createLinearGradient(0, 0, 0, 768); bg.addColorStop(0, '#0d1a26'); bg.addColorStop(1, '#2c5a74'); g.fillStyle = bg; g.fillRect(0, 0, 768, 768); g.lineWidth = 7; g.lineCap = 'round';
  const dot = (x: number, y: number, r: number, fill: string) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); }, link = (a: number, b: number, x: number, y: number) => { g.beginPath(); g.moveTo(a, b); g.bezierCurveTo((a + x) / 2, b, (a + x) / 2, y, x, y); g.strokeStyle = 'rgb(200 230 250 / .55)'; g.stroke(); };
  if (slug === 'mr-video') {
    for (let i = 0; i < 6; i++) { const y = 214 + i * 60; link(236, y + 20, 402, i < 3 ? 292 : 476); g.fillStyle = i % 3 === 1 ? '#ffb347' : '#dbeaf4'; g.beginPath(); g.roundRect(150, y, 86, 40, 9); g.fill(); }
    link(402, 292, 590, 384); link(402, 476, 590, 384); dot(402, 292, 46, '#8fc7e8'); dot(402, 476, 46, '#8fc7e8'); dot(590, 384, 60, '#ffb347');
  } else {
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 - i * 0.207), x = 384 + Math.cos(a) * 236, y = 440 - Math.sin(a) * 236; link(384, 440, x, y); dot(x, y, 42, i === 6 ? '#ffb347' : '#dbeaf4'); }
    dot(384, 440, 78, '#8fc7e8');
  }
  return c;
}

export function openFilm(canvas: HTMLCanvasElement, tick: (at: number, dt: number) => void, first: () => void) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [t, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const where = new Map<string, WebGLUniformLocation | null>(), u = (k: string) => { if (!where.has(k)) where.set(k, gl.getUniformLocation(prog, k)); return where.get(k)!; };
  const texture = () => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); return t; };
  ['uA', 'uB', 'uC', 'uK', 'uN'].forEach((k, i) => gl.uniform1i(u(k), i));

  // Frames keep their place on the graphics card, so each one is sent over only once as it passes
  const slots = [0, 1, 2].map(() => ({ tex: texture(), key: '', w: 0, h: 0, used: 0 }));
  let count = 0;
  const put = (key: string, pic: ImageBitmap) => {
    const hit = slots.find((s) => s.key === key); if (hit) { hit.used = ++count; return hit.tex; }
    const s = slots.reduce((a, b) => (b.used < a.used ? b : a)); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, s.tex);
    if (s.w === pic.width && s.h === pic.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pic); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    s.key = key; s.w = pic.width; s.h = pic.height; s.used = ++count; return s.tex;
  };

  measureWindow();
  let shape = shapeNow(), dead = false, dirty = true, shown = false, quality = 1, raf = 0, last = 0, t0 = 0, dir = 1, drew = '';
  const queue = new Queue(shape === 'tall' ? 5 : 8);
  const reels = new Map<string, Reel>();
  const wake = () => { dirty = true; };
  const reel = (i: number, theme = film.theme) => {
    const key = `${theme}/${shape}/${i}`;
    if (!reels.has(key)) reels.set(key, new Reel(theme, shape, SCENES[i].id, SCENES[i].n, shape === 'wide' ? 18 : 14, queue, wake));
    return reels.get(key)!;
  };
  const light = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  let plan = '';
  const load = (i: number) => {
    const key = `${film.theme}/${shape}/${i}/${film.home}/${film.span}`; if (key === plan) return; plan = key; queue.clear();
    const r = reel(i);
    if (!film.home) { r.load(Math.floor(film.span[0] * r.last), Math.ceil(film.span[1] * r.last), 0, light); return; }
    r.load(0, r.last, 0, light); if (i + 1 < SCENES.length) { reel(i + 1).load(0, 0, 1); reel(i + 1).load(0, reel(i + 1).last, 4, light); } if (i > 0) reel(i - 1).load(0, reel(i - 1).last, 8, light);
    reel(i, film.theme === 'dark' ? 'light' : 'dark').load(0, r.last, 9, true);
    for (const [k, x] of reels) if (!k.startsWith(`${film.theme}/${shape}/`) || Math.abs(Number(k.split('/')[2]) - i) > 1) x.drop();
  };

  // Extras for the opening: the lit hammer, its cut-out and the big name
  const lit = { tex: texture(), key: '' }, name = { tex: texture(), key: '' }, cutTex = texture(); let cutKey = -1;
  const cuts: (ImageBitmap | null)[] = Array(CUTS).fill(null); let cutShape = '';
  const picture = (url: string) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then((b) => createImageBitmap(b));
  const extras = () => {
    if (!film.home) return;
    if (cutShape !== shape) { cutShape = shape; cutKey = -1; const s = shape; for (let i = 0; i < CUTS; i++) { cuts[i] = null; picture(`/film/cut/${s}/${String(i * CUT_STEP).padStart(3, '0')}.webp`).then((p) => { if (s === shape) { cuts[i] = p; cutKey = -1; wake(); } }).catch(() => {}); } }
    const key = `${film.theme}/${shape}`; if (lit.key === key) return; lit.key = key;
    picture(`/film/${film.theme === 'dark' ? 'night' : 'day'}/${shape}/charged-000.avif`).then((p) => { if (lit.key === key && !dead) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, lit.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p); p.close(); wake(); } }).catch(() => {});
  };

  // Water drops on the web
  const wet = { tex: texture(), i: -1, o: 0, show: 0, r: 0 }, drops = new Map<number, HTMLCanvasElement | null>();
  const soak = (dt: number) => {
    const { i } = film.drop;
    for (const k of film.home && i >= -1 ? [i, i + 1] : []) if (film.pictures[k] && !drops.has(k) && film.at > 2.8) { drops.set(k, null); drawDrop(film.pictures[k]).then((c) => { drops.set(k, c); wake(); }).catch(() => {}); }
    const e = film.still ? 1 : 1 - Math.exp(-dt * 7);
    if (i >= 0 && wet.i !== i && (wet.o < 0.06 || film.still)) { wet.i = i; wet.show = 0; wet.o = 0; const c = drops.get(i); if (c) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, wet.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); wet.show = 1; } else wet.i = -1; }
    const on = i >= 0 && wet.i === i ? 1 : 0; wet.o = mix(wet.o, on, on ? e * 0.7 : Math.min(1, e * 1.8)); wet.r = dropSize() * (0.25 + 0.75 * wet.o);
  };

  const size = () => {
    measureWindow(); const next = shapeNow(); if (next !== shape) { shape = next; plan = ''; for (const r of reels.values()) r.drop(); extras(); }
    const k = Math.min(devicePixelRatio || 1, shape === 'tall' ? 1.6 : 1.25) * quality; canvas.width = Math.round(canvas.clientWidth * k); canvas.height = Math.round(canvas.clientHeight * k); name.key = ''; wake();
  };
  const pace = pacer((q) => { quality = Math.max(q, 0.55); size(); });

  let flash = 0, bolt = 0, seed = 1, next = 5, roll = 0; const p = { x: 0, y: 0, tx: 0, ty: 0 };
  film.strike = () => { if (film.still) { film.charge = 1; wake(); return; } flash = 0.9; bolt = 1; seed = Math.random() * 90; };
  const point = (e: PointerEvent) => { if (e.pointerType === 'mouse') { p.tx = e.clientX / innerWidth - 0.5; p.ty = e.clientY / innerHeight - 0.5; } };

  const draw = (now: number) => {
    if (dead) return; raf = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.1); last = now; t0 += dt;
    if (film.hidden) return;
    // Scrolling can stop between two frames, but the film always comes to rest on one
    const was = film.at, n0 = clamp(Math.floor(film.target / 2), 0, SCENES.length - 1), t1 = film.target - n0 * 2, goal = t1 < 1 ? n0 * 2 + Math.round(t1 * reel(n0).last) / reel(n0).last : film.target;
    if (film.snap || film.still || Math.abs(goal - film.at) > 1.6) { film.at = goal; film.snap = false; dirty = true; } else film.at = mix(film.at, goal, 1 - Math.exp(-dt * 7.5));
    if (Math.abs(goal - film.at) < 0.0004) film.at = goal;
    const move = film.at - was; if (Math.abs(move) > 1e-5) dir = move > 0 ? 1 : -1; roll += clamp(move, -0.05, 0.05) * 1.2;
    tick(film.at, dt);
    if (film.still && !dirty && drew === String(film.at)) return;

    queue.rest(Math.abs(film.target - film.at) < (shape === 'tall' ? 0.03 : 0.09));
    const i = clamp(Math.floor(film.at / 2), 0, SCENES.length - 1), part = film.at - i * 2, cut = film.home && part > 1 && i < SCENES.length - 1 ? part - 1 : 0;
    load(cut > 0.5 ? i + 1 : i); extras();
    const other: Theme = film.theme === 'dark' ? 'light' : 'dark';
    const get = (s: number, f: number) => { const k = Math.round(clamp(f, 0, reel(s).last)); const own = reel(s).at(k, dir); if (own) return { key: `${film.theme}${shape}${s}/${own[0]}/${own[1].width}`, pic: own[1], at: own[0] }; const old = reels.get(`${other}/${shape}/${s}`)?.at(k, dir); return old && { key: `${other}${shape}${s}/${old[0]}/${old[1].width}`, pic: old[1], at: old[0] }; };
    const r = reel(i), f = clamp(part) * r.last, lo = Math.floor(f + 1e-4), a = get(i, lo), b = cut ? get(i + 1, 0) : f - lo > 0.01 ? get(i, lo + 1) : a;
    if (!a) return;
    const ta = put(a.key, a.pic), tb = put((b ?? a).key, (b ?? a).pic);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb);
    const sm = (x: number) => { x = clamp((x - 0.3) / 0.4); return x * x * (3 - 2 * x); };
    gl.uniform1f(u('uMix'), b && b.at === a.at + 1 ? sm(f - lo) : 0); gl.uniform1f(u('uBurn'), cut && b ? cut : -1);
    gl.uniform4fv(u('uFitA'), crop(i, shape)); gl.uniform4fv(u('uFitB'), crop(Math.min(i + 1, SCENES.length - 1), shape));

    const e = 1 - Math.exp(-dt * 3); p.x = mix(p.x, p.tx, e); p.y = mix(p.y, p.ty, e);
    const sway = film.still ? 0 : 1; gl.uniform2f(u('uDrift'), p.x * -0.012 + Math.sin(t0 * 0.23) * 0.0025 * sway, p.y * -0.010 + Math.cos(t0 * 0.19) * 0.0025 * sway);

    const near = film.home && i === 0 ? clamp(1 - part * 14) : 0;
    if (!film.still) { film.charge = clamp(film.charge + (film.held ? dt * 2.6 : -dt * 0.8)); flash *= Math.exp(-dt * 6); bolt *= Math.exp(-dt * 5.5); if (film.held && film.charge > 0.8 && t0 > next) { film.strike(); next = t0 + 0.9; } }
    gl.uniform1f(u('uCharge'), film.charge * near); gl.uniform1f(u('uFlash'), flash * (film.theme === 'dark' ? 0.42 : 0.2) * near); gl.uniform1f(u('uBolt'), bolt * near * (0.75 + 0.25 * Math.sin(t0 * 70))); gl.uniform1f(u('uSeed'), seed); gl.uniform2f(u('uTip'), film.tip[0], film.tip[1]);

    const word = film.home && film.name && i === 0 ? clamp((NAME_END - part) / 0.12) : 0;
    if (word > 0) {
      const key = `${canvas.width}x${canvas.height}`; if (name.key !== key) { name.key = key; drawName(gl, name.tex, canvas.width, canvas.height); }
      const k = clamp(Math.round((clamp(part) * (SCENES[0].n - 1)) / CUT_STEP), 0, CUTS - 1), pic = cuts[k];
      if (pic && cutKey !== k) { cutKey = k; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, cutTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); }
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, name.tex); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, cutTex);
      gl.uniform1f(u('uRise'), -part * 0.35); gl.uniform3fv(u('uInk'), film.theme === 'dark' ? [0.93, 0.9, 0.84] : [0.60, 0.055, 0.07]);
    }
    gl.uniform1f(u('uName'), word);
    soak(dt); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, SCENES[i].id === 'web' ? wet.tex : lit.tex);
    gl.uniform4f(u('uDrop'), film.drop.x, film.drop.y, wet.r, SCENES[i].id === 'web' && !cut ? clamp(wet.o * 1.4) : 0); gl.uniform1f(u('uSwap'), wet.show);
    const outside = (s: number) => (SCENES[s].id === 'hammer' || SCENES[s].id === 'road' ? 1 : 0), out = mix(outside(i), outside(Math.min(i + 1, SCENES.length - 1)), cut), macro = i === 0 ? clamp(1.5 - part * 1.9) : 1;
    gl.uniform1f(u('uSnow'), out * macro * (film.theme === 'dark' ? 0.75 : 0.9)); gl.uniform1f(u('uDust'), (1 - out) * (film.theme === 'dark' ? 0.5 : 0.35));
    gl.uniform1f(u('uNight'), film.theme === 'dark' ? 1 : 0); gl.uniform1f(u('uTime'), film.still ? 3 : t0 % 600); gl.uniform1f(u('uRoll'), roll); gl.uniform2f(u('uRes'), canvas.width, canvas.height);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3); dirty = false; drew = String(film.at);
    if (!shown) { shown = true; first(); }
    if (!film.still && document.visibilityState === 'visible') pace(dt);
  };

  size(); addEventListener('resize', size); addEventListener('pointermove', point, { passive: true });
  document.fonts?.load("680 100px 'Anybody'").catch(() => {}); document.fonts?.ready.then(() => { name.key = ''; wake(); });
  const lost = (e: Event) => { e.preventDefault(); document.documentElement.classList.remove('film-on'); };
  canvas.addEventListener('webglcontextlost', lost);
  raf = requestAnimationFrame((t) => { last = t; draw(t); });
  return () => { dead = true; cancelAnimationFrame(raf); queue.end(); for (const r of reels.values()) r.drop(); film.strike = () => {}; removeEventListener('resize', size); removeEventListener('pointermove', point); canvas.removeEventListener('webglcontextlost', lost); };
}
