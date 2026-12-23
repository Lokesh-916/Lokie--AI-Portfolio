"""Turns the rendered masters into the files the site serves.  python encode.py <masters>"""
import sys, os, re, glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageEnhance, ImageChops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/film')
GRADE = {'snow': (1.0, .3, 1.15, (1.0, 1, 1.01)), 'ladakh': (1.2, .5, 1.3, (1.03, 1, .97)), 'ghats': (1.0, .35, 1.12, (1.02, 1, .98))}      # daylight: gamma, contrast, colour, tint
def graded(im, g, c, sat, tint):
    def f(v, k): x = (v/255)**g; return min(255, round(255*(x*(1-c)+x*x*(3-2*x)*c)*k))
    return ImageEnhance.Color(Image.merge('RGB', [ch.point([f(v, k) for v in range(256)]) for ch, k in zip(im.split(), tint)])).enhance(sat)
def job(p):
    m = re.match(r'(\w+?)(-day)?(-tall)?-(\d{3})\.webp$', os.path.basename(p))
    if not m: return 0
    n, day, tall, i = m.groups(); q = f'{OUT}/{n}/{"light" if day else "dark"}/{"tall" if tall else "wide"}/{i}.avif'
    if os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(p): return 0
    os.makedirs(os.path.dirname(q), exist_ok=True)
    im = Image.open(p).convert('RGB')
    if n in ('ghats', 'forest', 'falls') and not day: im = Image.merge('RGB', [c.point([min(255, round(255*(v/255)**.82*k)) for v in range(256)]) for c, k in zip(im.split(), (.87, .96, 1.07))])      # moonlight: lifted a little and cooled
    if not day: r, g, b = im.split(); cold = ImageChops.subtract(b, g, .1); im = Image.merge('RGB', (Image.composite(ImageChops.darker(r, g.point(lambda v: round(v*.84))), r, cold), g, b))      # no purple in the sky; firelight stays
    if day and n in GRADE: im = graded(im, *GRADE[n])
    im.save(q+'.part', format='AVIF', quality=50, speed=6, max_threads=1); os.replace(q+'.part', q); return 1      # a crash never leaves half a file behind
if __name__ == '__main__':
    F = [f for d in sys.argv[1:] for f in sorted(glob.glob(d+'/*.webp'))]
    with ProcessPoolExecutor(3) as ex: print('encoded', sum(ex.map(job, F, chunksize=4)))
    for r, _, fs in os.walk(OUT):
        if fs: print(os.path.relpath(r, OUT), len(fs), round(sum(os.path.getsize(os.path.join(r, f)) for f in fs)/1e6, 2), 'MB')
