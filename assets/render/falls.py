"""Shot 3: across the stone bridge, seen from the side, with the waterfall coming down the green cliff behind."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from take import *; import wild
sc = reset(); g = np.random.default_rng(8); HZ = (.50, .62, .72) if not NIGHT else (.010, .018, .032); HA = (HZ, 90, 3600, .7); wild.AIR = HA
road = Road([(-140, 6, 5.2), (-80, 1, 5.), (-30, 0, 5.), (0, 0, 5.), (30, 0, 5.), (80, 3, 5.4), (140, 14, 7)]); MID = float(road.u[np.abs(road.P[:, 0]).argmin()])
sx = lambda Y: 5*np.sin(Y/17)+2*np.sin(Y/6.3+1)                  # the stream's path
def cliff(X, Y):
    e = 74+9*fbm(X/46, X*0+3, 4, 31)+.0045*X**2*smooth(0, 200, np.abs(X))-9*np.exp(-(X/16)**2); q = Y+5*fbm(X/9, Y/9, 5, 32, .5)
    s1, s2, s3 = smooth(e-6, e+3, q), smooth(e+15, e+25, q), smooth(e+42, e+56, q); H = 17*s1+21*s2+24*s3+.16*np.clip(q-e, 0, None)+5*fbm(X/30, Y/30, 5, 33)*s1
    H -= 5*np.exp(-((X-sx(Y))/6)**2)*s1                              # the notch the water has cut
    return H
def hills(X, Y):
    H = cliff(X, Y)+2.6+2.8*fbm(X/26, Y/26, 5, 9, .5)*(1-np.exp(-((X-sx(Y))/14)**2))+smooth(30, 120, np.abs(X))*13+.03*np.clip(Y, 0, 80); w = np.exp(-(np.abs(X-sx(Y))/(7.5+2*fbm(Y/9, Y*0, 3, 5)))**4)*(Y < 76); H = H*(1-w)+w*(-.9+.35*fbm(X/2., Y/2., 4, 6)); H = np.where((np.abs(Y) < 7) & (np.abs(X) < 15), np.minimum(H, 3.4), H)
    return H+190*smooth(170, 640, Y)*(.6+.5*ridged(X/300+3, Y/300, 4, 13, .42, 1.1))
land = Land(hills, road, .4, 5.5, fit=.1); land.gap = (MID, 7.5); tk = Take('falls', road, MID-94., land)
m = M('ground'); v = m.obj(); n = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Normal']).outputs[2]; a, ha = layer(m, 'leafy_grass', 2.6); r, hr = layer(m, 'mossy_rock', 7., box=True); r2, hr2 = layer(m, 'cliff_side', 16., box=True)
mid = m.noise(.12, 7, .62, v); gr = dye(m, a, (.018, .038, .0035), (.058, .086, .008), m.ramp(mid, .35, .65), .22); rk = m.mix(m.ramp(m.noise(.08, 6, .6, v), .4, .62), hsv(m, r, .01, .9, .62), hsv(m, r2, .02, .45, .42)); wetr = m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', m.n('SeparateXYZ', Vector=v).outputs[0], 1.)), 15, 5)
rk = m.mix(m.math('MULTIPLY', wetr, .55), rk, (.020, .022, .020)); k = m.ramp(m.math('ADD', n, m.math('MULTIPLY', m.math('SUBTRACT', mid, .5), .7)), .72, .52); cc = m.mix(k, gr, rk); p = m.n('BsdfPrincipled', Roughness=m.math('SUBTRACT', .92, m.math('MULTIPLY', m.math('MULTIPLY', wetr, k), .55)), Specular_IOR_Level=.35, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', ha, .12), m.math('MULTIPLY', m.math('ADD', hr, hr2), m.math('MULTIPLY', k, .9))), .4)); m.set(p, 'Base Color', cc); m.surf(air(m, p.outputs[0], *HA)); GM = m.m
land.patch((0, 52), 230, 1700, GM); land.patch((0, 380), 1500, 900, GM, sink=(0, 52, 222)); road.mesh(asphalt(line=False, val=.30, dust=(.075, .065, .042), wet=.65, haze=HA), lift=.02)
# the bridge
st = M('masonry'); uv = st.n('UVMap').outputs[0]; bv = st.n('TexBrick', Vector=uv, Scale=1., Brick_Width=.62, Row_Height=.30, Mortar_Size=.022, Mortar_Smooth=.4, Color1=(0, 0, 0, 1), Color2=(1, 1, 1, 1)); sc_, sh = layer(st, 'mossy_rock', 2.2, box=True); q = st.mix(bv.outputs['Fac'], st.mix(st.math('MULTIPLY', bv.outputs['Color'], .35), hsv(st, sc_, 0, .55, 1.0), (.17, .155, .125)), (.045, .042, .035)); moss = st.ramp(st.noise(.8, 7, .65, st.obj()), .50, .66); q = st.mix(st.math('MULTIPLY', moss, .7), q, (.040, .062, .012))
p = st.n('BsdfPrincipled', Roughness=.9, Normal=st.bump(st.math('SUBTRACT', st.math('MULTIPLY', sh, .5), st.math('MULTIPLY', bv.outputs['Fac'], .8)), .05)); st.set(p, 'Base Color', q); st.surf(air(st, p.outputs[0], *HA)); BM = st.m
bx = np.linspace(-13, 13, 261); R0, ZC = 6.2, -1.1; low = np.where(np.abs(bx) < R0, ZC+np.sqrt(np.clip(R0**2-bx**2, 0, None))*.80, -5.); dk = 5.0
for sy in (-1, 1):
    y0, y1 = sy*3.45, sy*3.05
    for y, nn in ((y0, 1), (y1, -1)): V = np.stack([np.r_[bx, bx], np.full(522, y), np.r_[low if nn > 0 else np.full(261, dk-.4), np.full(261, dk+(.10 if sy < 0 else .72))]], 1); mesh('wall', V, gridfaces(261, 2), BM, False, uv=V[:, [0, 2]])
    box('cope', (26, .56, .13), (0, sy*3.25, dk+(.16 if sy < 0 else .78)), BM, .03)
V = np.stack([np.repeat(bx, 2), np.tile([-3.4, 3.4], 261), np.repeat(low, 2)], 1); mesh('soffit', V, gridfaces(2, 261), BM, False, uv=V[:, :2])
# water: the stream, then the fall in three drops
T_ = []
def flow(m, k): n = m.t.nodes.new('ShaderNodeValue'); T_.append((n.outputs[0], k)); return n.outputs[0]
w = M('stream'); v = w.n('NewGeometry').outputs['Position']; mp = w.n('Mapping', vector_type='POINT', Vector=v, Location=w.n('CombineXYZ', Y=flow(w, 5.)).outputs[0], Scale=(1., .55, 1.)).outputs[0]; n1, n2 = w.noise(1.1, 5, .6, mp), w.noise(4.5, 5, .62, mp); foam = w.ramp(w.math('ADD', n1, w.math('MULTIPLY', n2, .35)), .74, .92); gl = w.n('BsdfPrincipled', Roughness=.06, IOR=1.33, Normal=w.bump(w.math('ADD', n1, w.math('MULTIPLY', n2, .3)), .10)); w.set(gl, 'Base Color', (.012, .034, .030)); fo = w.n('BsdfDiffuse', Color=(.75, .82, .84)); w.surf(air(w, w.n('MixShader', Fac=foam, Shader=gl.outputs[0], Shader_001=fo.outputs[0]).outputs[0], *HA)); mesh('stream', [(-40, -60, -.25), (40, -60, -.25), (40, 76, -.2), (-40, 76, -.2)], [(0, 1, 2, 3)], w.m, False)
def fall(y0, y1, w0, w1, sd, lift, k):
    ys = np.linspace(y1, y0, 260); xs = sx(ys); h = np.max([land.h(xs+o, ys) for o in (-1.5, 0, 1.5)], 0); zz = h.copy()
    for i in range(1, len(zz)): zz[i] = min(zz[i], zz[i-1])                    # water never climbs
    zz = np.convolve(np.pad(zz, 4, 'edge'), np.ones(9)/9, 'valid'); yy = ys-lift*(1+.8*smooth(0, .3, np.gradient(-zz))); d = np.r_[0, np.cumsum(np.hypot(np.diff(ys), np.diff(zz)))]; u = np.linspace(-1, 1, 41); wd = lerp(w0, w1, d/d[-1])*(1+.25*fbm(d/6, d*0, 3, sd)); X = xs[:, None]+u*wd[:, None]; Y = yy[:, None]+.9*(u**2)-.5*fbm(X/1.3, zz[:, None]/9+u*0, 3, sd+2); Z = np.repeat(zz[:, None]+.35, 41, 1); V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    m = M('fall'); uv = m.n('UVMap').outputs[0]; mv = m.n('Mapping', vector_type='POINT', Vector=uv, Location=m.n('CombineXYZ', Y=flow(m, -k)).outputs[0]).outputs[0]; a, b = m.noise(1., 6, .66, mv, (2.6, .16, 1)), m.noise(1., 6, .7, mv, (9., .42, 1)); ed = m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', m.n('SeparateXYZ', Vector=m.n('UVMap').outputs[0]).outputs[2], 0.)), 2, 3); al = m.ramp(m.math('ADD', m.math('MULTIPLY', a, .62), m.math('MULTIPLY', b, .38)), .40, .60); e = m.n('Attribute', attribute_name='edge').outputs['Fac']; al = m.math('MULTIPLY', al, e)
    s = m.n('MixShader', Fac=.45, Shader=m.n('BsdfDiffuse', Color=(.86, .90, .92)).outputs[0], Shader_001=m.n('BsdfTranslucent', Color=(.86, .92, .95)).outputs[0]).outputs[0]; m.surf(m.n('MixShader', Fac=al, Shader=m.n('BsdfTransparent').outputs[0], Shader_001=air(m, s, *HA)).outputs[0])
    o = mesh('fall', V, gridfaces(41, 260), m.m, uv=np.stack([(u*wd[:, None]).ravel(), np.repeat(d, 41)], 1)); o.data.attributes.new('edge', 'FLOAT', 'POINT').data.foreach_set('value', np.tile(smooth(1., .55, np.abs(u)), 260).astype(np.float32))
for i, (w0, w1, l, k) in enumerate(((5.4, 9.6, .25, 9.), (4.6, 8.4, .7, 11.), (3.4, 6.4, 1.1, 13.))): fall(58, 150, w0, w1, 61+i, l, k)
def puff(loc, sx_, sz, dens, sd):
    m = M('mist'); uv = m.n('UVMap').outputs[0]; q = m.n('SeparateXYZ', Vector=uv); x, z = m.math('SUBTRACT', q.outputs[0], .5), m.math('SUBTRACT', q.outputs[1], .5); r = m.math('SQRT', m.math('ADD', m.math('MULTIPLY', x, x), m.math('MULTIPLY', z, z))); nn = m.noise(3.2, 6, .6, m.n('Mapping', vector_type='POINT', Vector=uv, Location=m.n('CombineXYZ', X=sd, Y=flow(m, .35)).outputs[0]).outputs[0]); f = m.math('MULTIPLY', m.math('MULTIPLY', m.ramp(r, .5, .08), m.ramp(nn, .32, .72)), dens)
    m.surf(m.n('MixShader', Fac=f, Shader=m.n('BsdfTransparent').outputs[0], Shader_001=m.n('Emission', Color=(.74, .80, .84) if not NIGHT else (.05, .07, .10), Strength=1.).outputs[0]).outputs[0]); a, b = sx_/2, sz/2; o = mesh('mist', [(-a, 0, -b), (a, 0, -b), (a, 0, b), (-a, 0, b)], [(0, 1, 2, 3)], m.m, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); o.location = loc; o.visible_shadow = False
for i, (y, z, a, b, d) in enumerate(((64, 4, 34, 15, .62), (59, 2, 44, 10, .5), (86, 21, 22, 12, .40), (48, 1.5, 40, 7, .32))): puff((float(sx(np.array(float(y)))), y, z), a, b, d, i*3.1)
# plants
G = green(1.05); pw = np.array([.15, .15, .14, .12, .05, .05, .05, .05, .05, .05]+[.02]*4+[.05]*4); pw /= pw.sum(); TL = [tile(f'tl{i}', G['grass']+G['bloom']+G['fern'], 130, 2.4, seed=60+i, p=pw) for i in range(6)]
dry = lambda X, Y: np.abs(X-sx(Y)) > 8.6
meadow('meadow', land, TL, 2.4, (MID-60, MID+60), 38, w0=2.9, seed=5, mask=dry)
X, Y = g.uniform(-150, 150, 52000), g.uniform(9, 175, 52000); H = land.h(X, Y); e = .8; gx = (land.h(X+e, Y)-land.h(X-e, Y))/(2*e); gy = (land.h(X, Y+e)-land.h(X, Y-e))/(2*e); sl = np.hypot(gx, gy); rd_ = road.near(X, Y)[0]; ok = dry(X, Y) & (rd_ > 7); P = np.c_[X, Y, H-.25]
far = ok & (np.abs(X-sx(Y)) > np.where(Y < 66, 17, 12)); k = far & (sl < 1.15) & (g.random(len(X)) < np.where(Y > 58, .19, .035)) & (H > 1.5); print('DBG trees', k.sum()); k &= tk.open(P, 5., 3.); scatter('trees', P[k], G['tree'], g.uniform(.45, .95, k.sum()), idx=g.choice(5, k.sum(), p=[.16, .27, .27, .15, .15]), seed=2, tilt=.05)
k = ok & (sl < 3.) & (np.abs(X-sx(Y)) > 9.5) & (g.random(len(X)) < .30); k &= tk.open(P, 2.5, 2.); scatter('shrubs', P[k], G['shrub']+G['fern'], g.uniform(.9, 2.3, k.sum()), seed=3, tilt=.25)
P = beside(land, road, 420, (MID-90, MID+90), 7, 60, g, 1., 2.6, sides=(-1,), sink=.2); P = P[dry(P[:, 0], P[:, 1]) & tk.open(P, 5., 3.5)]; k = g.random(len(P)) < .45; scatter('bank', P[k], G['tree'], g.uniform(.6, 1.1, k.sum()), seed=41); scatter('bankpalm', P[~k], palms('areca', 3, 4), g.uniform(.7, 1.1, (~k).sum()), seed=42)
P = beside(land, road, 260, (MID-90, MID+90), 9, 62, g, 1., 2.8, sides=(1,), sink=.2); P = P[dry(P[:, 0], P[:, 1]) & tk.open(P, 5., 3.5)]; scatter('palms', P, palms('areca', 3, 6)+palms('coco', 2, 7), g.uniform(.7, 1.1, len(P)), idx=g.choice(5, len(P), p=[.28, .28, .28, .08, .08]), seed=43, tilt=.06)
Y = g.uniform(-14, 74, 420); X = sx(Y)+g.normal(0, 5.6, 420); k = np.abs(Y) > 4.2; S = .3+g.pareto(2.4, 420).clip(0, 2.6)*.55; P = np.c_[X, Y, land.h(X, Y)-.1*S]; scatter('stones', P[k], G['rock'], S[k], seed=9, tilt=.4)
X, Y = g.uniform(-220, 220, 9000), g.uniform(175, 620, 9000); scatter('ridge', np.c_[X*2, Y, land.h(X*2, Y)-.4], G['tree'], g.uniform(.6, 1.1, 9000), idx=g.choice([1, 2, 3, 4], 9000), seed=12); tick('planted')
rd = Ride(road, .6 if not NIGHT else 1.8, pup=False)
if NIGHT: night(42, 205, .75, sky=.09)
else: hdri('kloofendal_48d_partly_cloudy_puresky', float(opt('sun', -70)), .55)
c, cd = eye()
def flowing(u):
    for o, k in T_: o.default_value = (u-78)/22*k
tk.shoot(rd, c, cd, 8., flowing)
finish(float(opt('exp', 1.1)) if not NIGHT else 2.0); tick('ready'); tk.run()
