"""Lays the six lands into one shot. Around each seam both lands were rendered from the same place, and every pixel knows how
far along the ride it is, so the new land can roll in from the horizon, under the wheels and away behind.
python3 join.py <renders> <out> day|night wide|tall"""
import sys, os, re
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageEnhance, ImageChops, ImageFilter
NAMES = ('ghats', 'forest', 'falls', 'ladakh', 'snow', 'camp'); SEAM = (40., 78., 110., 162., 198.); L = 7.
GRADE = {'snow': (1.0, .3, 1.15, (1.0, 1, 1.01)), 'ladakh': (1.2, .5, 1.3, (1.03, 1, .97)), 'ghats': (.8, .2, 1.1, (1.02, 1, .97)), 'forest': (.82, .18, 1.08, (1.02, 1, .97)), 'falls': (.82, .2, 1.1, (1.02, 1, .98))}      # daylight: gamma, contrast, colour, tint
def graded(im, g, c, sat, tint):
    def f(v, k): x = (v/255)**g; return min(255, round(255*(x*(1-c)+x*x*(3-2*x)*c)*k))
    return ImageEnhance.Color(Image.merge('RGB', [ch.point([f(v, k) for v in range(256)]) for ch, k in zip(im.split(), tint)])).enhance(sat)
def load(p, n, day):
    im = Image.open(p).convert('RGB')
    if n in NAMES[:3] and not day: im = Image.merge('RGB', [c.point([min(255, round(255*(v/255)**.82*k)) for v in range(256)]) for c, k in zip(im.split(), (.87, .96, 1.07))])      # moonlight: lifted a little and cooled
    if not day: r, g, b = im.split(); cold = ImageChops.subtract(b, g, .1); im = Image.merge('RGB', (Image.composite(ImageChops.darker(r, g.point(lambda v: round(v*.84))), r, cold), g, b))      # no purple in the sky
    return graded(im, *GRADE[n]) if day and n in GRADE else im
def ripple(s, l):
    return (np.sin(s*1.1+1.7*np.sin(l*.9))+np.sin(l*1.6+s*.45+2)+.6*np.sin(s*2.7-l*2.1))*.5
def side(z, x, leaving=False):
    s, l = z['s'].astype(np.float32), z['l'].astype(np.float32); c = L*np.tanh(s/L); k = np.exp(-np.abs(s)/25)*np.clip(1.6-np.abs(l)/6, 0, 1); d = z['z'].astype(np.float32); h = d.shape[0]
    if leaving: up = (.5-np.arange(h, dtype=np.float32)[:, None]/h)*np.where(d > 400, 0, d)*.7; c = c+np.clip(up, 0, 14)*.55*np.clip((6-x)/7, 0, 1)      # tall things go from the top down, so no leaves are left hanging
    t = np.clip((c+ripple(s, l)*k-(x-2.6))/5.2, 0, 1); return t*t*(3-2*t)
def job(a):
    src, out, day, tall, i = a; q = f'{out}/{i:03d}.png'; tag = ('-day' if day else '')+('-tall' if tall else ''); F = [(k, f'{src}/{n}{tag}-{i:03d}.webp') for k, n in enumerate(NAMES)]; F = [(k, p) for k, p in F if os.path.exists(p)]
    if not F: return i
    if os.path.exists(q) and os.path.getmtime(q) > max(os.path.getmtime(p) for _, p in F): return -1
    I = [load(p, NAMES[k], day) for k, p in F]
    if len(F) == 1: I[0].save(q, compress_level=1); return -1
    A, B = (np.load(p[:-5]+'.npz') for _, p in F); x = SEAM[F[0][0]]-float(A['g']); wa, wb = side(A, x, True), side(B, x); za, zb = A['z'].astype(np.float32).clip(0, 3000), B['z'].astype(np.float32).clip(0, 3000); k = (zb-za)/(.5+.06*np.minimum(za, zb)); na = 1/(1+np.exp(-np.clip(k, -8, 8)))+.03; nb = 1.06-na; e = .02
    w = (wb*nb+e*(wa+wb)/2)/((1-wa)*na+wb*nb+e); w = np.asarray(Image.fromarray((w.clip(0, 1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32)[..., None]/255
    a_, b_ = (np.asarray(im, np.float32)/255 for im in I); o = np.sqrt((a_**2)*(1-w)+(b_**2)*w); Image.fromarray((o*255+.5).astype(np.uint8)).save(q, compress_level=1); return -1
if __name__ == '__main__':
    src, out, th, sh = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
    with ProcessPoolExecutor(12) as ex: R = [r for r in ex.map(job, [(src, out, th == 'day', sh == 'tall', i) for i in range(281)]) if r >= 0]
    print('joined', 281-len(R), 'missing', R[:20])
