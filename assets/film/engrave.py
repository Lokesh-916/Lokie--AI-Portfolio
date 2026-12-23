"""Height maps for engraving: raised lines, interlaced strands and runes."""
import numpy as np, sys, os

class Plate:
    def __init__(s, w, h, ppu):
        s.w, s.h, s.ppu = w, h, ppu
        s.H = np.zeros((int(h*ppu), int(w*ppu)), np.float32)
    def stamp(s, segs, w, gap):
        """segs: rows of x0,y0,x1,y1,z. The highest strand wins, and clears a gap in whatever it crosses."""
        p, R = s.ppu, (w+gap)
        Z = np.full(s.H.shape, -9, np.float32); G = Z.copy(); D = np.full(s.H.shape, 9, np.float32)
        for x0, y0, x1, y1, z in segs:
            i0, i1 = max(int((min(x0, x1)-R)*p), 0), min(int((max(x0, x1)+R)*p)+2, s.H.shape[1])
            j0, j1 = max(int((min(y0, y1)-R)*p), 0), min(int((max(y0, y1)+R)*p)+2, s.H.shape[0])
            if i1 <= i0 or j1 <= j0: continue
            X, Y = np.meshgrid((np.arange(i0, i1)+.5)/p, (np.arange(j0, j1)+.5)/p)
            dx, dy = x1-x0, y1-y0
            t0 = ((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy+1e-12); t = np.clip(t0, 0, 1)
            d = np.hypot(X-x0-t*dx, Y-y0-t*dy)
            zz, gg, dd = Z[j0:j1, i0:i1], G[j0:j1, i0:i1], D[j0:j1, i0:i1]
            np.maximum(gg, np.where((d < R) & (np.abs(t0-.5) < .7), z, -9), out=gg)
            m = (d < w) & (np.abs(t0-.5) < .75) & ((z > zz+.4) | ((np.abs(z-zz) <= .4) & (d < dd)))
            zz[m] = z; dd[m] = d[m]
        u = np.clip(D/w, 0, 1)
        body = (1-u**4)*(.82+.18*np.clip(Z, -1, 1))*(1-.16*np.exp(-(u/.20)**2))  # a fine groove runs down each strand
        s.H = np.where(G > -9, np.where((Z > -9) & (Z > G-.45), body, 0), s.H)
    def weave(s, curves, w, gap):
        """Closed curves become an alternating knot: at each crossing the colour of the region decides who goes over."""
        C = [np.stack(c, 1) for c in curves]
        A = np.concatenate([c[:-1] for c in C]); B = np.concatenate([c[1:] for c in C])
        own = np.concatenate([np.full(len(c)-1, i) for i, c in enumerate(C)]); d = B-A
        hits = [[] for _ in C]; start = np.r_[0, np.cumsum([len(c)-1 for c in C])]
        for i in range(len(A)):
            q = A-A[i]; den = d[i, 0]*d[:, 1]-d[i, 1]*d[:, 0]
            with np.errstate(all='ignore'):
                u = (q[:, 0]*d[:, 1]-q[:, 1]*d[:, 0])/den; v = (q[:, 0]*d[i, 1]-q[:, 1]*d[i, 0])/den
            for j in np.nonzero((np.abs(den) > 1e-14) & (u >= 0) & (u < 1) & (v >= 0) & (v < 1))[0]:
                if j <= i+1 or (own[i] == own[j] and j-i > len(C[own[i]])-4): continue
                P = A[i]+u[j]*d[i]; a, b = d[i]/np.hypot(*d[i]), d[j]/np.hypot(*d[j])
                T = P+(a+b)/np.hypot(*(a+b))*.012+np.array([1.3e-6, 2.1e-6])
                c = (A[:, 1] > T[1]) != (B[:, 1] > T[1])
                n = np.sum(T[0] < A[c, 0]+(T[1]-A[c, 1])/d[c, 1]*d[c, 0]) % 2
                over = (n == 1) == (a[0]*b[1]-a[1]*b[0] > 0)
                hits[own[i]].append((i-start[own[i]]+u[j], 1 if over else -1)); hits[own[j]].append((j-start[own[j]]+v[j], -1 if over else 1))
        S = []
        for c, h in zip(C, hits):
            n = len(c)-1; h.sort(); k = np.array([x for x, _ in h]); z = np.array([y for _, y in h], float)
            zz = np.interp(np.arange(n), np.r_[k[-1]-n, k, k[0]+n], np.r_[z[-1], z, z[0]])
            S.append(np.concatenate([c[:-1], c[1:], np.sin(zz*np.pi/2)[:, None]], 1))
        s.stamp(np.concatenate(S), w, gap)
    def curve(s, x, y, z, w, gap):
        s.stamp(np.stack([x[:-1], y[:-1], x[1:], y[1:], z[:-1]], 1), w, gap)
    def line(s, pts, w, h=.9):
        """Raised plain line that never clears its neighbours."""
        p = s.ppu
        for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
            i0, i1 = max(int((min(x0, x1)-w)*p), 0), int((max(x0, x1)+w)*p)+2
            j0, j1 = max(int((min(y0, y1)-w)*p), 0), int((max(y0, y1)+w)*p)+2
            win = s.H[j0:j1, i0:i1]
            X, Y = np.meshgrid((np.arange(i0, i0+win.shape[1])+.5)/p, (np.arange(j0, j0+win.shape[0])+.5)/p)
            dx, dy = x1-x0, y1-y0
            t = np.clip(((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy+1e-12), 0, 1)
            d = np.hypot(X-x0-t*dx, Y-y0-t*dy)
            np.maximum(win, h*(1-np.clip(d/w, 0, 1)**4), out=win)

def ringp(cx, cy, r, n=1400):
    t = np.linspace(0, 2*np.pi, n+1)
    return cx+r*np.cos(t), cy+r*np.sin(t), np.cos(t), np.sin(t), 2*np.pi*r

# Elder Futhark, as strokes in a 1 x 2 box
RUNE = {
 'F': [[(.1,0),(.1,2)],[(.1,1.1),(.9,1.6)],[(.1,1.5),(.9,2)]], 'U': [[(.1,0),(.1,2),(.9,1.4),(.9,0)]],
 'TH': [[(.2,0),(.2,2)],[(.2,1.5),(.8,1),(.2,.5)]], 'A': [[(.2,0),(.2,2)],[(.2,2),(.9,1.5)],[(.2,1.45),(.9,.95)]],
 'R': [[(.1,0),(.1,2),(.8,1.5),(.1,1),(.9,0)]], 'K': [[(.8,1.8),(.2,1),(.8,.2)]], 'G': [[(0,0),(1,2)],[(1,0),(0,2)]],
 'W': [[(.2,0),(.2,2),(.85,1.55),(.2,1.1)]], 'H': [[(.1,0),(.1,2)],[(.9,0),(.9,2)],[(.1,1.25),(.9,.75)]],
 'N': [[(.5,0),(.5,2)],[(.1,1.25),(.9,.75)]], 'I': [[(.5,0),(.5,2)]], 'S': [[(.8,2),(.2,1.35),(.8,.75),(.2,0)]],
 'T': [[(.5,0),(.5,2)],[(.05,1.5),(.5,2),(.95,1.5)]], 'B': [[(.15,0),(.15,2),(.85,1.5),(.15,1),(.85,.5),(.15,0)]],
 'E': [[(.1,0),(.1,2),(.5,1.4),(.9,2),(.9,0)]], 'M': [[(.1,0),(.1,2),(.9,1.2)],[(.9,0),(.9,2),(.1,1.2)]],
 'L': [[(.3,0),(.3,2),(.85,1.45)]], 'NG': [[(.5,.4),(.95,1),(.5,1.6),(.05,1),(.5,.4)]],
 'O': [[(.05,0),(.85,1.3),(.5,2),(.15,1.3),(.95,0)]], 'D': [[(.05,.2),(.05,1.8),(.95,.2),(.95,1.8),(.05,.2)]],
 'P': [[(.2,0),(.2,2)],[(.2,2),(.55,1.6),(.9,1.95)],[(.2,0),(.55,.4),(.9,.05)]], '.': [[(.5,.75),(.5,.8)],[(.5,1.25),(.5,1.3)]],
}
def runes(text):
    out, i = [], 0
    while i < len(text):
        if text[i:i+2] in ('TH', 'NG'): out.append(text[i:i+2]); i += 2
        else: out.append({' ': '.', 'Y': 'I', 'V': 'W', 'C': 'K'}.get(text[i], text[i])); i += 1
    return out
def runering(pl, cx, cy, r, h, text, w):
    R = runes(text); n = len(R)
    for i, c in enumerate(R):
        a = np.pi/2-2*np.pi*i/n
        for st in RUNE[c]:
            pl.line([(cx+(r+(v/2-.5)*h)*np.cos(a-(u-.5)*h*.55/r), cy+(r+(v/2-.5)*h)*np.sin(a-(u-.5)*h*.55/r)) for u, v in st], w)
