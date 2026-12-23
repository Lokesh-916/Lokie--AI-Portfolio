"""Draws the vault's paper: a banknote of our own ("one good idea") and the blueprint on the table.  python papers.py <tex folder>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
T = sys.argv[1]; font = lambda s: ImageFont.truetype(T+'/letters.ttf', s)
def save(n, im, w):
    a = np.asarray(im.convert('RGB').resize((w, round(w*im.height/im.width)), Image.LANCZOS)).astype(np.float32)[::-1]/255; np.save(f'{T}/{n}.npy', np.where(a < .04045, a/12.92, ((a+.055)/1.055)**2.4).astype(np.float16))
def peaks(d, x, y, s, c, w):
    P = lambda q: [(x+a*s, y-b*s) for a, b in q]; d.line(P([(-1, -.1), (-.58, .40), (-.40, .18), (.06, .86), (.46, .28), (.64, .48), (1, -.1)]), c, w, 'curve')
    t = np.linspace(0, 1, 60); z = -.95+t*1.0; m = .42*(1-t)**.8*np.sin(t*9.2+.4)
    for k in (-1, 1): d.line([(x+(a+k*(.14*(1-q)+.035))*s, y-b*s) for a, b, q in zip(m, z, t)], c, max(2, w*2//3), 'curve')
def note():
    W, H = 3200, 1500; im = Image.new('RGB', (W, H), (226, 233, 219)); d = ImageDraw.Draw(im); ink, mid, pale = (18, 78, 74), (70, 138, 128), (168, 200, 186); t = np.linspace(0, 2*np.pi, 2600)
    for k in range(26): d.line(list(zip(np.linspace(0, W, 700), H/2+(H*.44)*np.sin(np.linspace(0, 11, 700)+k*.24)*np.cos(np.linspace(0, 3.1, 700)+k*.05))), pale, 3)
    for cx, R in ((W*.5, 560), (W*.135, 250), (W*.865, 250)):
        for k in range(14): r = R*(.62+.028*k+.10*np.cos(12*t+k*.22)); d.line(list(zip(cx+r*np.cos(t), H/2+r*np.sin(t))), mid if k % 2 else ink, 3)
    d.ellipse([W/2-350, H/2-350, W/2+350, H/2+350], (232, 238, 226), ink, 10); d.ellipse([W/2-322, H/2-322, W/2+322, H/2+322], None, ink, 4); peaks(d, W/2, H/2+10, 235, ink, 18)
    for x in (W*.135, W*.865): d.ellipse([x-150, H/2-150, x+150, H/2+150], (232, 238, 226), ink, 8); d.text((x, H/2), '1', ink, font(210), 'mm')
    for i, c in ((36, ink), (62, mid), (80, ink)): d.rectangle([i, i, W-i, H-i], None, c, 14 if i == 36 else 5)
    d.text((W/2, 190), 'BANK OF CURIOSITY', ink, font(118), 'mm'); d.text((W/2, H-180), 'ONE GOOD IDEA', ink, font(118), 'mm')
    d.text((W*.135, H-330), 'NOT REAL MONEY', ink, font(40), 'mm'); d.text((W*.865, 330), 'LB 450 916', (150, 40, 36), font(58), 'mm'); save('note', im, 1024)
def plan():
    W, H = 3600, 2400; im = Image.new('RGB', (W, H), (18, 58, 104)); d = ImageDraw.Draw(im); w, g = (222, 234, 244), (44, 88, 136); f = font(58)
    for x in range(0, W, 100): d.line([(x, 0), (x, H)], g, 5 if x % 500 == 0 else 2)
    for y in range(0, H, 100): d.line([(0, y), (W, y)], g, 5 if y % 500 == 0 else 2)
    d.rectangle([70, 70, W-70, H-70], None, w, 10); cx, cy = 980, 1230
    for r, k in ((760, 9), (690, 4), (560, 7), (240, 7), (90, 5)): d.ellipse([cx-r, cy-r, cx+r, cy+r], None, w, k)
    for a in np.radians(np.arange(0, 360, 22.5)): d.line([(cx+580*np.cos(a), cy+580*np.sin(a)), (cx+840*np.cos(a), cy+840*np.sin(a))], w, 14)
    for a in np.radians(np.arange(5)*72-90): d.line([(cx+90*np.cos(a), cy+90*np.sin(a)), (cx+470*np.cos(a), cy+470*np.sin(a))], w, 9); d.ellipse([cx+470*np.cos(a)-34, cy+470*np.sin(a)-34, cx+470*np.cos(a)+34, cy+470*np.sin(a)+34], None, w, 7)
    d.text((1960, 230), 'PLAN FIRST', w, font(170), 'lm')
    for i, s in enumerate(('READ THE FAILURE', 'DRAW THE SYSTEM', 'TAKE IT APART', 'FIX ONE PART', 'TEST IT AGAIN')):
        y = 560+i*330; d.rounded_rectangle([1980, y, 3180, y+190], 24, None, w, 8); d.text((2580, y+95), s, w, font(82), 'mm')
        if i < 4: d.line([(2580, y+190), (2580, y+320)], w, 8); d.polygon([(2550, y+290), (2610, y+290), (2580, y+328)], w)
    d.line([(3180, 1985), (3370, 1985), (3370, 655), (3200, 655)], w, 7); d.polygon([(3232, 625), (3232, 685), (3190, 655)], w); save('plan', im, 1800)
note(); plan()
