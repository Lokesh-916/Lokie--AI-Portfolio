"""A web at dawn. Every drop is real glass-clear water that bends the forest behind it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
sc = reset(); r = np.random.default_rng(21); sc.cycles.max_bounces = 12; sc.cycles.transmission_bounces = 10
N = 26; HUB = np.array([0, 0]); ang = np.sort(np.linspace(0, 2*np.pi, N, endpoint=False)+r.normal(0, .035, N)); LEN = r.uniform(3.2, 3.9, N)
wob = lambda x, z: .10*np.sin(x*.9+.4)+.07*np.sin(z*1.2+1)                      # the sheet is not perfectly flat
def P3(x, z): x, z = np.asarray(x, float), np.asarray(z, float); return np.stack([x, wob(x, z), z], -1)
if NIGHT: silk = M('silk'); silk.bsdf(Base_Color=(.80, .86, .95), Roughness=.25, Transmission_Weight=.4, Emission_Color=(.45, .62, .95), Emission_Strength=.10)
else: silk = M('silk'); silk.bsdf(Base_Color=(.92, .93, .95), Roughness=.25, Transmission_Weight=.35)
threads = []; spir = []
for a, L in zip(ang, LEN): t = np.linspace(.02, 1, 60); threads.append((P3(L*t*np.cos(a), L*t*np.sin(a)-.02*np.sin(np.pi*t)), .0013))
turns = 27; R0 = .30
def rad(k, i): return R0+(k+i/N)*.098+.018*np.sin(i*2.3+k)
for k in range(turns):
    for i in range(N):
        a0, a1 = ang[i], ang[(i+1) % N]+(2*np.pi if i == N-1 else 0); r0, r1 = rad(k, i), rad(k, i+1)
        if r.random() < .016: continue
        t = np.linspace(0, 1, 13); p0, p1 = np.array([r0*np.cos(a0), r0*np.sin(a0)]), np.array([r1*np.cos(a1), r1*np.sin(a1)]); q = p0+(p1-p0)*t[:, None]; L = np.linalg.norm(p1-p0)
        c = (p0+p1)/2; q = q-(c/np.linalg.norm(c))*(L*.085*4*t*(1-t))[:, None]; q[:, 1] -= L*.05*4*t*(1-t); spir.append((P3(q[:, 0], q[:, 1]), .0008))
for k in range(7):
    a = np.linspace(0, 2*np.pi*1.02, 60); rr = .05+.026*k+.004*np.sin(a*5+k); spir.append((P3(rr*np.cos(a), rr*np.sin(a)), .0009))
def tubes(T, n=6):
    VV, FF, s = [], [], 0; t = np.linspace(0, 2*np.pi, n, endpoint=False)
    for P, rr in T:
        d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; b = np.cross(d, [0, 1, 0]); b /= np.linalg.norm(b, axis=1)[:, None]+1e-9; y = np.cross(d, b)
        VV.append((P[:, None]+rr*(np.cos(t)[None, :, None]*b[:, None]+np.sin(t)[None, :, None]*y[:, None])).reshape(-1, 3)); FF.append(gridfaces(n, len(P), cu=True)+s); s += n*len(P)
    return mesh('silk', np.concatenate(VV), np.concatenate(FF), silk.m)
tubes(threads+spir)
# dew: beads sit at even gaps along the sticky thread, because surface tension pulls the film into drops
C, Rr = [], []
for P, rr in spir[:-7]:
    L = np.sum(np.linalg.norm(np.diff(P, axis=0), axis=1)); gap = r.choice([.030, .036, .042]); big = r.random() < .5; k = int(L/gap); s = np.linspace(0, 1, len(P))
    for j in range(k):
        if r.random() < .10: continue
        u = (j+.5+r.normal(0, .08))/k; c = [np.interp(u, s, P[:, i]) for i in range(3)]; z = r.uniform(.0072, .0100)*(1.75 if big and j % 4 == 1 else 1); C.append(c); Rr.append(z)
for P, _ in threads:
    for u in r.uniform(.06, .95, 46): j = u*(len(P)-1); i = int(j); C.append(P[i]+(P[min(i+1, len(P)-1)]-P[i])*(j-i)); Rr.append(r.uniform(.005, .012))
# the bigger drops mark the projects
NODES = [(5, 4), (6, 9), (7, 14), (7, 18), (6, 22), (9, 1)]; SPOT = []
for k, i in NODES: a, q = ang[i], rad(k, i); c = P3(q*math.cos(a), q*math.sin(a)); SPOT.append(Vector(c)); C.append(c-np.array([0, 0, .012])); Rr.append(.040)
C, Rr = np.array(C), np.array(Rr)
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); sv = np.array([v.co[:] for v in bm.verts]); sf = np.array([[v.index for v in f.verts] for f in bm.faces])
sag = sv.copy(); sag[:, 2] *= np.where(sv[:, 2] < 0, 1.10, .96)
V = (C[:, None]+sag[None]*Rr[:, None, None]).reshape(-1, 3); F = (sf[None]+(np.arange(len(C))*len(sv))[:, None, None]).reshape(-1, 3)
w = M('water'); w.bsdf(Base_Color=(1, 1, 1), Roughness=0., Transmission_Weight=1., IOR=1.333); mesh('dew', V, F, w.m)
# a pine wood behind it, far out of focus
def pine(x, y, h, mat, seed):
    q = np.random.default_rng(seed); n, m = 90, 70; t = np.linspace(0, 1, m); a = np.linspace(0, 2*np.pi, n, endpoint=False); A, T = np.meshgrid(a, t); saw = (T*15+.35*np.sin(A*3+seed)) % 1
    R = h*.21*(1-T)**.85*(.42+.58*saw)*(1+.28*np.sin(A*9+T*40+seed))+.01; Z = h*(T*.92+.08)-saw*h*.030; return mesh('pine', np.stack([x+R*np.cos(A), y+R*np.sin(A), Z-3.4], -1).reshape(-1, 3), gridfaces(n, m, cu=True), mat)
if NIGHT:
    pm = plain('pine', (.012, .030, .026), .9); pf = emit('pf', (.016, .034, .062), 1.)
    gradient([(-1, (.003, .005, .010)), (-.05, (.010, .020, .038)), (.10, (.045, .075, .140)), (.4, (.020, .040, .095)), (1, (.006, .012, .035))], 1.)
    area((3.6, 4.2, 3.0), (0, 0, 0), .8, 480, (.62, .78, 1.)); area((-4.5, 3.4, -.6), (0, 0, 0), .8, 300, (1., .22, .16)); area((-2, -3.5, 2), (0, 0, 0), 2, 26, (.7, .8, 1))
    lights = [((1., .20, .10), 26), ((.25, .45, 1.), 24), ((1., .62, .28), 22), ((.85, .92, 1.), 16)]
else:
    pm = plain('pine', (.050, .115, .060), .9); pf = emit('pf', (.42, .58, .54), 1.)
    gradient([(-1, (.10, .14, .08)), (-.10, (.30, .38, .22)), (.05, (.92, .86, .66)), (.25, (.74, .84, .90)), (1, (.36, .56, .82))], 1.)
    sun((-.35, -.85, -.38), 4.2, (1., .86, .62), 1.); lights = [((1., .86, .55), 9), ((1., .95, .80), 8), ((.90, .30, .16), 7)]
for i in range(46): d = r.uniform(11, 34); pine(r.uniform(-1, 1)*d*.72, d, r.uniform(6, 11), pm if d < 20 else pf, i)
lm = [emit('l%d' % i, c, k) for i, (c, k) in enumerate(lights)]
for i in range(130): d = r.uniform(9, 26); o = lathe('spark', [(.05*math.cos(a), .05*math.sin(a)) for a in np.linspace(-math.pi/2, math.pi/2, 8)], lm[r.integers(len(lm))], 12); o.location = (r.uniform(-.62, .62)*d, d, r.uniform(-.28, .34)*d); o.scale = (r.uniform(.5, 1.5),)*3; o.visible_shadow = False
# macro along the beads, then back until the whole web is there
cam = Cam([(0, (-.62, -.95, -.52), (-.42, .05, -.62), 70, .90, 2.6), (.30, (-.10, -1.10, -.34), (.12, .05, -.34), 66, 1.12, 2.6), (.62, (.55, -3.2, -.10), (-.05, 0, .02), 52, 3.25, .75), (1, (0, -5.4, .0), (0, 0, .0), 46, 5.4, .42)],
      [(0, (-.62, -.95, -.52), (-.42, .05, -.62), 60, .90, 3.2), (.30, (-.10, -1.10, -.34), (.12, .05, -.34), 56, 1.12, 3.2), (.62, (.45, -3.4, -.10), (0, 0, .02), 50, 3.45, .75), (1, (0, -6.4, .0), (0, 0, .0), 50, 6.4, .42)])
if __name__ == '__main__': render('web', 64, cam.at, {'p%d' % i: (lambda p=p: p) for i, p in enumerate(SPOT)})
