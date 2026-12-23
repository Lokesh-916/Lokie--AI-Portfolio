"""Turns the rendered masters into the files the site serves.  python encode.py <masters>"""
import sys, os, re, glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/worlds')
def job(p):
    b = os.path.basename(p); m = re.match(r't-(\w+?)(-day)?\.png$', b)
    if m:
        q = f'{OUT}/table/{"light" if m[2] else "dark"}/{m[1]}.webp'
        if os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(p): return 0
        im = Image.open(p).convert('RGBA').resize((720, 720), Image.LANCZOS); a = np.asarray(im).astype(float); n = 720; t = np.minimum(np.arange(n), np.arange(n)[::-1])/n; d = np.minimum(t[:, None], t[None]); k = np.clip(d/.13, 0, 1); k = k*k*(3-2*k)
        solid = a[..., 3] > 250; f = np.where(solid, 1, k); base = np.median(np.r_[a[2:9, :, 3].ravel(), a[-9:-2, :, 3].ravel()]); al = np.where(solid, a[..., 3], np.clip(a[..., 3]-base, 0, 255)*255/(255-base)*f)      # the shadow fades to nothing before the edge
        a[..., 3] = al; os.makedirs(os.path.dirname(q), exist_ok=True); Image.fromarray(a.round().astype('uint8'), 'RGBA').save(q, quality=84, method=5); return 1
    m = re.match(r'(\w+?)(-day)?(-tall)?-(\d{3})\.webp$', b)
    if not m: return 0
    n, day, tall, i = m.groups(); t = 'light' if day else 'dark'
    if n == 'desk':
        if i == '000': os.makedirs(f'{OUT}/table/{t}', exist_ok=True); Image.open(p).convert('RGB').save(f'{OUT}/table/{t}/desk.webp', quality=80, method=5)
        return 1
    q = f'{OUT}/{n}/{t}/{"tall" if tall else "wide"}/{i}.avif'
    if os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(p): return 0
    os.makedirs(os.path.dirname(q), exist_ok=True); im = Image.open(p).convert('RGB')
    if n in ('lake', 'pass'):      # dusk light turns violet where warm haze meets blue sky, so green is lifted there
        a = np.asarray(im).astype(np.float32); a[..., 1] += .62*np.clip(np.minimum(a[..., 0], a[..., 2])-a[..., 1], 0, None); im = Image.fromarray(a.round().clip(0, 255).astype('uint8'))
    im.save(q+'.part', format='AVIF', quality=58, speed=6, max_threads=1); os.replace(q+'.part', q); return 1      # a crash never leaves half a file behind
if __name__ == '__main__':
    F = [f for d in sys.argv[1:] for f in sorted(glob.glob(d+'/*.webp')+glob.glob(d+'/*.png'))]
    with ProcessPoolExecutor(4) as ex: print('encoded', sum(ex.map(job, F, chunksize=4)))
    for r, _, fs in os.walk(OUT):
        if fs: print(os.path.relpath(r, OUT), len(fs), round(sum(os.path.getsize(os.path.join(r, f)) for f in fs)/1e6, 2), 'MB')
