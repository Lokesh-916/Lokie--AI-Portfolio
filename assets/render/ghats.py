"""Shot 1: the Western Ghats after rain. Folded grass ridges, forest in the creases, one road along the crest."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from take import *
sc = reset(); g = np.random.default_rng(11); HZ = (.60, .72, .88) if not NIGHT else (.010, .016, .034)
import wild
HZ = (.46, .60, .80) if not NIGHT else HZ; HA = (HZ, 260, 7500, .78); wild.AIR = HA
road = Road([(150, -60, 5.5), (95, -18, 7.6), (48, 2, 8.8), (8, 0, 9.4), (-34, 6, 9.8), (-74, 30, 11), (-120, 38, 14), (-180, 20, 22), (-250, 40, 34)])
def hills(X, Y):
    wx, wy = fbm(X/420, Y/420, 3, 41)*120, fbm(X/420+7, Y/420+3, 3, 42)*120; U, V = X+wx, Y+wy; d = np.hypot(X, Y)
    big = ridged(U/900+2.2, V/900+5.1, 3, 12, .36, 1.1); H = (big-.9)*170*smooth(80, 620, d)
    gul = ridged(U/130+9, V/130, 3, 15, .42, 1.); H += (gul-1.1)*11*smooth(40, 300, d)                        # rain-cut folds down every flank
    pk = lambda cx, cy, h, r, e=1.: h*np.exp(-(((X-cx)/r)**2+((Y-cy)/(r*e))**2)**.70)
    H += pk(-900, 230, 330, 330, .8)+pk(-1250, -420, 380, 420)+pk(-620, 640, 240, 300)+pk(-1700, 300, 480, 520)+pk(300, 900, 270, 380)
    H += 7*fbm(X/80, Y/80, 4, 21, .4)*smooth(8, 90, d)-smooth(8, 190, -Y+10)*70*np.exp(-(X/620)**2)*smooth(900, 500, -Y); return H
land = Land(hills, road, 1.0, 9.); tk = Take('ghats', road, 96., land)
def grassmat(name, near):
    m = M(name); v = m.obj(); n = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Normal']).outputs[2]
    a, ha = layer(m, 'leafy_grass', 2.6); b, hb = layer(m, 'aerial_grass_rock', 26); r, hr = layer(m, 'aerial_rocks_02', 34, (.02, .75, .62))
    big = m.noise(.011, 6, .6, v); mid = m.noise(.09, 7, .62, v); c = dye(m, m.mix(.55, a, b), (.016, .038, .0035), (.058, .090, .008), m.ramp(m.math('ADD', m.math('MULTIPLY', big, .6), m.math('MULTIPLY', mid, .4)), .38, .62), .22)
    k = m.ramp(m.math('ADD', n, m.math('MULTIPLY', m.math('SUBTRACT', mid, .5), .30)), .56, .44); c = m.mix(k, c, r); h = m.math('ADD', m.math('MULTIPLY', ha, .3), m.math('ADD', m.math('MULTIPLY', hb, .8), m.math('MULTIPLY', m.math('MULTIPLY', hr, k), 2.)))
    p = m.n('BsdfPrincipled', Roughness=.92, Specular_IOR_Level=.25, Normal=m.bump(h, .10 if near else .8)); m.set(p, 'Base Color', c); m.surf(air(m, p.outputs[0], *HA)); return m.m
gm, gf = grassmat('near', True), grassmat('far', False)
X, Y, H = land.patch((-20, 10), 260, 1500, gm); XF, YF, HF = land.patch((-250, 450), 3600, 2000, gf, sink=(-20, 10, 250))
road.mesh(gm, w=3.9, crown=.075, lift=-.035); road.mesh(asphalt(line=True, val=.27, dust=(.105, .085, .055), wet=.55, haze=HA), lift=.02)
# forest in the folds
TR = [asset('jacaranda_tree', 'jacaranda_tree_LOD1', (.03, 1.2, 1.25)), asset('island_tree_01', 'island_tree_01_LOD1', (.03, 1.2, 1.3), 2.3), asset('island_tree_02', 'island_tree_02_LOD1', (.03, 1.2, 1.3), 2.6), asset('tree_small_02', 'tree_small_02_LOD1', (.02, 1.2, 1.25), 2.4), asset('searsia_burchellii', 'searsia_burchellii_large_LOD2', (.03, 1.2, 1.35), 2.2)]
dx = 3600/(len(XF)-1); lap = sum(np.roll(HF, s*k, a) for s in (1, -1) for a in (0, 1) for k in (9,))/4-HF; sl = slope(HF, dx); cr = smooth(.05, 1.9, lap+1.8*fbm(XF/90, YF/90, 4, 77))*smooth(1.35, .8, sl); d, sg, z, u = road.near(XF, YF); cr *= smooth(12, 34, d); cr = np.maximum(cr, .035*smooth(16, 40, d))
P = np.stack([XF, YF, HF], -1).reshape(-1, 3); cam0 = np.array([30, -30, 14]); far = np.linalg.norm(P-cam0, axis=1); w = cr.ravel()*np.where(far < 1500, .17, .09)*(far < 2600); T = pick(P, w, g); T = T+g.uniform(-1, 1, T.shape)*[dx*.6, dx*.6, 0]; T[:, 2] = land.h(T[:, 0], T[:, 1])-.4
T = T[tk.open(T, 9., 5.)]; scatter('forest', T, TR, g.uniform(.55, 1.15, len(T)), seed=3, idx=g.choice(5, len(T), p=[.12, .26, .24, .24, .14]))
# meadow by the road
GR = [asset('grass_medium_01', f'grass_medium_01_{k}_LOD1', (.0, 1.2, 1.5), 2.1) for k in ('large_a', 'large_b', 'mid_a', 'mid_b', 'tall_a', 'tall_b')]+[asset('grass_medium_02', f'grass_medium_02_{k}', (.03, 1.25, 1.5), 1.35) for k in 'abcd']; FL = [asset('celandine_01', f'celandine_01_{k}_LOD1', None, 1.6) for k in 'abcd']; FN = [asset('fern_02', f'fern_02_{k}', None, 1.1) for k in 'abcd']
pw = np.array([.18, .18, .15, .12, .03, .03, .06, .06, .06, .06]+[.0125]*4+[.005]*4); pw /= pw.sum(); TL = [tile(f'tile{i}', GR+FL+FN, 150, 2.6, seed=20+i, p=pw) for i in range(7)]
meadow('meadow', land, TL, 2.6, (30, 230), 46, w0=3.0, seed=5)
TV = [tile(f'verge{i}', GR+FL, 46, 1.2, S=(.45, .95), seed=60+i, p=pw[:14]/pw[:14].sum()) for i in range(5)]; meadow('verge', land, TV, 1.2, (30, 230), 7, w0=2.62, seed=9, far=1.); tick('meadow')
q = g.uniform(30, 230, 700); y = np.sign(g.normal(size=700))*(3.8+g.gamma(1.4, 9, 700)); Q = np.array([road.off(a, b)[:2] for a, b in zip(q, y)]); Z = land.h(Q[:, 0], Q[:, 1]); k = g.random(700); f = k < 0
RK = [asset('rock_moss_set_01', f'rock_moss_set_01_rock0{i}') for i in range(1, 7)]; f = k < .35; scatter('rocks', np.c_[Q, Z-.05][f], RK, .18+.5*g.pareto(3, f.sum()).clip(0, 1.4), seed=8, tilt=.3)
# palms and undergrowth beside the road, thicker towards the forest
AR, CO = palms('areca', 4, 3), palms('coco', 3, 5)
P = beside(land, road, 150, (60, 330), 9, 60, g, 1.1, 2.4, sink=.15); P = P[tk.open(P, 4.5, 3.)]; scatter('areca', P, AR, g.uniform(.75, 1.15, len(P)), seed=21, tilt=.05)
P = beside(land, road, 46, (60, 330), 12, 80, g, 1., 7., sink=.2); P = P[tk.open(P, 6., 4.)]; scatter('coco', P, CO, g.uniform(.8, 1.1, len(P)), seed=22, tilt=.04)
P = beside(land, road, 420, (120, 260), 7, 45, g, 1.1, 4.2, sink=.3); P = P[tk.open(P, 7., 4.5)]; scatter('grove', P, TR, g.uniform(.6, 1.1, len(P)), seed=23, idx=g.choice(5, len(P), p=[.14, .26, .26, .22, .12]))
SH = [asset('shrub_02', f'shrub_02_{k}_LOD1', (.02, 1.15, 1.3)) for k in 'abc']+[asset('searsia_lucida', f'searsia_lucida_{k}_LOD1', (.02, 1.15, 1.3)) for k in 'abcd']
P = beside(land, road, 520, (40, 300), 4.6, 40, g, 1.3, 1.6); P = P[tk.open(P, 2.2, 1.4)]; scatter('shrubs', P, SH+FN, g.uniform(.6, 1.35, len(P)), seed=24, tilt=.1)
tick('built'); rd = Ride(road, .5 if not NIGHT else 1.6, pup=False)
if NIGHT: night(36, 75, 1.5, sky=.11, fill=.03)
else: hdri('kloofendal_48d_partly_cloudy_puresky', float(opt('sun', 60)), .55)
c, cd = eye(); tk.shoot(rd, c, cd)
finish(float(opt('exp', 2.05)) if not NIGHT else 1.9); tick('ready'); tk.run()
