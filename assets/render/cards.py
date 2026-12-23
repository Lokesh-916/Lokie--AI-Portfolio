"""Cuts the pictures for the first page and the share image out of the rendered masters.  python cards.py <masters> <table-dark.jpg> <table-light.jpg>"""
import sys, os
from PIL import Image
S = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public'); os.makedirs(OUT+'/worlds/cards', exist_ok=True)
PICK = dict(pass_=('pass', 0, .72), gallery=('gallery', 48, .74), board=('board', 0, .62), lake=('lake', 5, .52)); strip = []
def cut(im, w, h, fx):
    k = max(w/im.width, h/im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); x = round((im.width-w)*fx); return im.crop((x, (im.height-h)//2, x+w, (im.height-h)//2+h))
for t in ('dark', 'light'):
    for n, i, fx in list(PICK.values())+[('table', 0, .16)]:
        im = Image.open(sys.argv[2 if t == 'dark' else 3] if n == 'table' else f'{S}/{n}{"-day" if t == "light" else ""}-{i:03d}.webp').convert('RGB')
        cut(im, 1100, 1100, fx).save(f'{OUT}/worlds/cards/{n}-{t}.webp', quality=80, method=5); cut(im, 780, 1040, fx).save(f'{OUT}/worlds/cards/{n}-{t}-m.webp', quality=78, method=5)
        if t == 'dark': strip.append(cut(im, 240, 630, fx))
og = Image.new('RGB', (1200, 630)); [og.paste(im, (k*240, 0)) for k, im in enumerate(strip)]; og.save(OUT+'/og.jpg', quality=88)
