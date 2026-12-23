"""Turns the rendered masters into the files the site plays.  python encode.py <masters> [<extras>]"""
import sys, os, re, glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/film')
Q = dict(hammer=50, road=50, web=54, suit=56, shield=54, bench=54, vault=52, charged=58)
def job(p):
    m = re.match(r'(\w+?)(-day)?(-tall)?-(\d{3})\.webp$', os.path.basename(p))
    if not m: return 0
    n, day, tall, i = m.groups(); shape = 'tall' if tall else 'wide'
    q = f'{OUT}/cut/{shape}/{i}.webp' if n == 'cut' else f'{OUT}/{"day" if day else "night"}/{shape}/{n}-{i}.avif'
    if os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(p): return 0
    os.makedirs(os.path.dirname(q), exist_ok=True); im = Image.open(p).convert('RGB')
    if n == 'cut': im = im.convert('L').resize((im.width//2, im.height//2)).convert('RGB'); im.save(q, quality=80, method=6)
    else: im.save(q, quality=Q[n], speed=6, max_threads=1)
    return 1
if __name__ == '__main__':
    F = [f for d in sys.argv[1:] for f in sorted(glob.glob(d+'/*.webp'))]
    with ProcessPoolExecutor(3) as ex: print('encoded', sum(ex.map(job, F, chunksize=4)))
    for r, _, fs in os.walk(OUT):
        if fs: print(os.path.relpath(r, OUT), len(fs), round(sum(os.path.getsize(os.path.join(r, f)) for f in fs)/1e6, 2), 'MB')
