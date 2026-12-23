"""Shot 4: Ladakh. Bare tan mountains, thin clear air, yellow-lined asphalt, prayer flags, and a milestone for every place worked."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wild import *; import wild, land as L_
sc = reset(); g = np.random.default_rng(4); HZ = (.36, .50, .74) if not NIGHT else (.008, .013, .030); HA = (HZ, 500, 12000, .8); wild.AIR = HA
road = Road([(120, -34, -3), (70, -8, -1), (30, 2, 0), (-10, 0, .6), (-50, -8, 1.6), (-95, -26, 3.4), (-150, -30, 6), (-220, -8, 10), (-300, 30, 17), (-380, 20, 26)])
def hills(X, Y):
    d = np.hypot(X, Y); wx, wy = fbm(X/300, Y/300, 4, 21)*70, fbm(X/300+7, Y/300+3, 4, 22)*70; U, V = X+wx, Y+wy
    H = 1.6*fbm(X/22, Y/22, 5, 6, .45)*smooth(4, 40, d)+(ridged(U/900+1.3, V/900+4.7, 8, 71, .50, 1.35)-.95)*170*smooth(260, 1500, d); fan = ridged(U/210+3, V/210, 6, 72, .48, 1.2); H += (fan-1.)*20*smooth(90, 420, d)
    pk = lambda cx, cy, h, r: h*np.clip(1-np.hypot((U-cx)/r, (V-cy)/r)*(1+.22*np.sin(np.arctan2(V-cy, U-cx)*7+cx)), 0, None)**1.15
    H += pk(-2000, 420, 560, 760)+pk(-1800, -860, 430, 820)+pk(-950, 860, 270, 560)+pk(-2800, -200, 900, 1000)+pk(-900, -700, 150, 440)
    return H
land = Land(hills, road, 1.4, 12.)
m = M('scree'); v = m.obj(); q = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Normal']).outputs[2]; alt = m.n('SeparateXYZ', Vector=v).outputs[2]; a, ha = layer(m, 'gravelly_sand', 3.4); b, hb = layer(m, 'aerial_rocks_02', 46., box=True); r, hr = layer(m, 'aerial_rocks_04', 60., box=True)
mid = m.noise(.045, 8, .62, v); str_ = m.noise(.018, 7, .6, v, (1, 1, 7)); lo, hi = m.mix(m.ramp(str_, .38, .62), (.215, .178, .150), (.330, .285, .240)), m.mix(m.ramp(str_, .42, .6), (.410, .322, .235), (.300, .270, .255)); near = m.ramp(m.n('CameraData').outputs['View Distance'], 30, 160)
c = m.mix(near, dye(m, a, (.300, .246, .182), (.460, .388, .290), mid, .30), dye(m, m.mix(.5, b, r), lo, hi, mid, .30)); st = m.ramp(q, .70, .46); c = m.mix(m.math('MULTIPLY', st, .65), c, dye(m, r, (.120, .100, .090), (.235, .195, .165), mid, .28))
sn = m.math('MULTIPLY', m.ramp(m.math('ADD', alt, m.math('MULTIPLY', m.math('SUBTRACT', mid, .5), 300.)), 270, 380), m.ramp(q, .42, .62)); c = m.mix(sn, c, (.78, .81, .86)); p = m.n('BsdfPrincipled', Roughness=.94, Specular_IOR_Level=.2, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', ha, .05), m.math('MULTIPLY', m.math('ADD', hb, hr), m.math('MULTIPLY', near, 1.6))), 1.)); m.set(p, 'Base Color', c); m.surf(air(m, p.outputs[0], *HA)); GM = m.m
land.patch((-20, 0), 340, 1500, GM); land.patch((-1100, 0), 5200, 2200, GM, sink=(-20, 0, 328)); road.mesh(GM, w=4.3, crown=.075, lift=-.035); road.mesh(asphalt(line='yellow', val=.55, dust=(.27, .205, .14), haze=HA), lift=.02)
R = [asset('namaqualand_stones_01', f'namaqualand_stones_01_{k}_LOD1', (.0, .85, 1.)) for k in 'abcde']+[asset('namaqualand_boulder_03', 'namaqualand_boulder_03_LOD1'), asset('namaqualand_boulder_05', 'namaqualand_boulder_05_LOD1')]; print('DBG stones', [round(max(o.dimensions), 2) for o in R])
for o in R: k = 1/max(o.dimensions); o.data.transform(Matrix.Scale(k, 4))
P = beside(land, road, 26000, (20, 330), 3.6, 75, g, 1.7, sink=.02); scatter('stones', P, R[:5], .05+g.pareto(2.6, len(P)).clip(0, 5)*.07, seed=3, tilt=.4); P = beside(land, road, 260, (20, 330), 6.5, 90, g, 1.2, 2., sink=.12); scatter('boulders', P, R, .4+g.pareto(2.2, len(P)).clip(0, 3)*.55, seed=4, tilt=.4)
T = [asset('grass_medium_02', f'grass_medium_02_{k}', (-.045, .75, 1.5), 1.1) for k in 'abcd']; P = beside(land, road, 1500, (20, 330), 3.8, 40, g, 1.4, .5, sink=.01); scatter('tufts', P, T, g.uniform(.6, 1.5, len(P)), seed=5); tick('planted')
# milestones: whitewashed, yellow cap, painted by hand
wh = M('white'); v = wh.obj(); n = wh.noise(3, 8, .66, v); f = wh.noise(26, 6, .7, v); wh.surf(wh.bsdf(Base_Color=wh.mix(wh.ramp(wh.math('ADD', n, wh.math('MULTIPLY', f, .3)), .60, .82, 0, .75), (.78, .76, .70), (.36, .30, .23)), Roughness=.85, Normal=wh.bump(f, .004)).p.outputs[0]) if False else None
def paint(nm, col, rub): m = M(nm); v = m.obj(); n = m.noise(3.4, 8, .68, v); f = m.noise(30, 6, .7, v); return m.bsdf(Base_Color=m.mix(m.ramp(m.math('ADD', n, m.math('MULTIPLY', f, .35)), .66, .92, 0, rub), col, (.30, .25, .19)), Roughness=.82, Normal=m.bump(f, .004)).m
WH, YE, BK = paint('white', (.76, .74, .68), .7), paint('yellow', (.78, .46, .035), .6), plain('ink', (.018, .018, .020), .8)
def stone(q, y, top, name, sub):
    w, h, d = .92, 1.38, .30; th = np.linspace(0, math.pi, 40); cy = h-w/2; O = np.r_[[[w/2, 0]], np.c_[w/2*np.cos(th), cy+w/2*np.sin(th)], [[-w/2, 0]]]; k = len(O); Z0 = .92
    def slab(P, mat, d, y0=0.): n_ = len(P); V = np.r_[np.c_[P[:, 0], np.full(n_, -d/2+y0), P[:, 1]], np.c_[P[:, 0], np.full(n_, d/2+y0), P[:, 1]]]; o = mesh('slab', V, [tuple(range(n_)), tuple(range(2*n_-1, n_-1, -1))]+[(i, i+n_, (i+1) % n_+n_, (i+1) % n_) for i in range(n_)], mat, False); bevel(o, .015, 2); return o
    a0 = math.asin(np.clip((Z0-cy)/(w/2), -1, 1)); ta = np.linspace(a0, math.pi-a0, 40); cap = np.c_[(w/2+.006)*np.cos(ta), cy+(w/2+.006)*np.sin(ta)]; K = [slab(O, WH, d), slab(cap, YE, d+.012)]
    f = -d/2-.012
    for s_, z, body in ((.15, 1.08, top), (.225 if len(name) < 8 else .172, .60, name), (.105 if len(sub) < 13 else .078, .34, sub)): o = text(body, s_, BK, (0, f, z), (math.pi/2, 0, 0), .001); K.append(o)
    o = parent(K, 'stone'); p = road.off(q, y); p[2] = float(land.h(np.array([p[0]]), np.array([p[1]]))[0])-.05; o.location = p; dd = road.dir(q); o.scale = (1.12,)*3; o.rotation_euler = (g.normal(0, .02), g.normal(0, .025), math.atan2(dd[1], dd[0])-math.pi/2-.22); return o
QS = (128, 144, 160)
for q, (a_, b_, c_) in zip(QS, (('2024', 'Samsung', 'Innovation Campus'), ('2025', 'Infosys', 'SpringBoard'), ('2026', 'Forage AI', 'Private equity data'))): stone(q, 4.7, a_, b_, c_)
# flags across the road
for q, z in ((172, 7.2), (173.4, 6.4)):
    A, B = road.off(q, 9), road.off(q+3, -9); L_.flags(A+[0, 0, z], B+[0, 0, z-.6], 1.1, 26, .52, int(q))
for y in (9, -9): p = road.off(172.5+(1.5 if y < 0 else 0), y); tube('pole', [p-[0, 0, 1], p+[0, 0, 8]], .06, plain('pole', (.32, .30, .27), .7), 10)
rd = Ride(road, .5 if not NIGHT else 1.8, pup=False); S0, S1 = 118, 160
if NIGHT: night(34, 118, 1.15, 200, sky=.13, fill=.028)
else: hdri('kloofendal_43d_clear_puresky', float(opt('sun', 48)), .55)
c, cd = eye()
def fr(t):
    q = lerp(S0, S1, t); p = rd.go(q, 1.2); a = smooth(0, 1, t); pos = chase(road, q, lerp(6.6, 5.6, a), lerp(3.1, 2.6, a), lerp(1.7, 1.5, a), land); shoot(c, cd, pos, road.off(q+7, lerp(2.6, 2.0, a), 2.9 if not TALL else 2.2), 25 if not TALL else 24, p, 8)
finish(float(opt('exp', 1.0)) if not NIGHT else 1.7); tick('ready'); render('ladakh', 76, fr)
