"""Cuts the ink sketch of Lokesh riding out of its paper, paints the bike cream, and crops the portrait for the stamp.
python likeness.py <riding sketch>"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/art/')
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); bg = np.median(im[:40].reshape(-1, 3), 0); d = np.abs(im-bg).max(-1); H, W = d.shape; yy = np.arange(H)[:, None]
lab, n = nd.label(d < 13); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))-{0}; size = nd.sum(d < 13, lab, np.arange(n+1)); top = nd.minimum(yy*np.ones((1, W)), lab, np.arange(n+1)); hole = np.zeros(n+1, bool); hole[list(edge)] = True; hole |= ((size > 14) & (np.array(top) > 385)) | (size > 2500); hole[0] = False
a = 1-hole[lab].astype(np.float32); soft = np.clip(d/60, 0, 1); near = nd.binary_dilation(hole[lab], iterations=2); a = np.where(near & (a > 0), np.maximum(soft, .0), a)
r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im.max(-1), im.min(-1); s = (mx-mn)/np.maximum(mx, 1); warm = np.clip((s-.38)/.16, 0, 1)*(r > g)*(g > b)*np.clip((yy-376)/14, 0, 1)*(mx > 60); warm = nd.gaussian_filter(warm, .8)[..., None]
l = im@[.3, .59, .11]; cream = np.clip((l/130)**.62, 0, 1.12)[..., None]*np.array([240, 224, 190]); out = im*(1-warm)+np.clip(cream, 0, 250)*warm; out = (out-bg*(1-a[..., None]))/np.maximum(a[..., None], .08)
q = Image.fromarray(np.dstack([np.clip(out, 0, 255), a*255]).astype(np.uint8)); q = q.crop(q.getchannel('A').point(lambda v: 255*(v > 40)).getbbox()); q = q.resize((1100, round(q.height*1100/q.width)), Image.LANCZOS); q.save(OUT+'riding.webp', quality=86, method=6); print(q.size)
t = Image.open(OUT+'trio-tall.webp').convert('RGBA'); c = t.crop((455, 0, 640, 0+230)); c.save(OUT+'portrait.webp', quality=90, method=6); print(c.size)
