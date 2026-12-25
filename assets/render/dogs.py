"""Cuts the dog sheets into single pictures with a depth map each.  python dogs.py <sheet1.png> <sheet2.png> <out>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
N = [['gsd', 'gsdrun', 'golden', 'indie', 'lab', 'husky', 'beagle', 'pug'], ['gsd2', 'gsdrun2', 'golden2', 'indie2', 'lab2', 'husky2', 'beagle2', 'pug2']]
out = sys.argv[3]; os.makedirs(out, exist_ok=True)
for f, names in zip(sys.argv[1:3], N):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); a = im[..., 3] > 60; L, n = nd.label(nd.binary_dilation(a, iterations=2)); sz = nd.sum(a, L, range(1, n+1)); top = np.argsort(-sz)[:8]+1; B = nd.find_objects(L)
    top = sorted(top, key=lambda k: ((B[k-1][0].start+B[k-1][0].stop)/2 > im.shape[0]/2, B[k-1][1].start))
    for nm, k in zip(names, top):
        y, x = B[k-1]; c = im[y, x].copy(); m = L[y, x] == k; c[..., 3] *= m; c = np.pad(c, ((6, 6), (6, 6), (0, 0))); al = c[..., 3] > 90
        # colour bleeds outwards so the soft edge never shows a halo
        i = nd.distance_transform_edt(~al, return_distances=False, return_indices=True); rgb = c[..., :3][i[0], i[1]]
        d = nd.distance_transform_edt(al); z = np.sqrt(np.clip(d/np.percentile(d[al], 97), 0, 1)); z = nd.gaussian_filter(z, 7)*al; lum = nd.gaussian_filter(rgb.mean(2), 2)/255; z = z*.92+.08*lum*al
        Image.fromarray(np.dstack([rgb, c[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/{nm}.png'); np.save(f'{out}/{nm}-z.npy', z.astype(np.float32)); print(nm, c.shape[:2])

im = np.asarray(Image.open(os.path.dirname(sys.argv[1])+'/loader.png').convert('RGBA')).astype(np.float32)[512:1024, 560:960]; a = im[..., 3] > 60; L, n = nd.label(a); k = np.argmax(nd.sum(a, L, range(1, n+1)))+1; y, x = nd.find_objects(L)[k-1]; c = np.pad(im[y, x]*(np.dstack([(L[y, x] == k)*1.]*1)*np.array([0, 0, 0, 1])+np.array([1, 1, 1, 0])), ((6, 6), (6, 6), (0, 0))); al = c[..., 3] > 90
i = nd.distance_transform_edt(~al, return_distances=False, return_indices=True); rgb = c[..., :3][i[0], i[1]]; d = nd.distance_transform_edt(al); z = nd.gaussian_filter(np.sqrt(np.clip(d/np.percentile(d[al], 97), 0, 1)), 7)*al
Image.fromarray(np.dstack([rgb, c[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/gsdside.png'); np.save(f'{out}/gsdside-z.npy', z.astype(np.float32)); print('gsdside', c.shape)
