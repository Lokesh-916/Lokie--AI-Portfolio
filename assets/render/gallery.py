"""World 2: a long concrete gallery with one sculpture for each project."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
sc = reset(); T = opt('tall'); L = 66.; W = 5.2; Hh = 6.6
def concrete(name, a, b, pw, ph, col=(.40, .392, .378), rough=.72, polish=False):
    """Cast panels: joints, tie holes, stains and tiny air bubbles. a and b are the world axes along the surface."""
    m = M(name); p = m.n('NewGeometry').outputs['Position']; s = m.n('SeparateXYZ', Vector=p); u, v = s.outputs[a], s.outputs[b]
    fu, fv = m.math('FRACT', m.math('DIVIDE', m.math('ADD', u, 100*pw), pw)), m.math('FRACT', m.math('DIVIDE', m.math('ADD', v, 100*ph), ph)); eu, ev = m.math('MULTIPLY', m.math('SUBTRACT', .5, m.math('ABSOLUTE', m.math('SUBTRACT', fu, .5))), pw), m.math('MULTIPLY', m.math('SUBTRACT', .5, m.math('ABSOLUTE', m.math('SUBTRACT', fv, .5))), ph)
    j = m.ramp(m.math('MINIMUM', eu, ev), .010, .004); n = m.noise(.55, 9, .62, p); st = m.noise(1.3, 8, .66, p, (1, 1, .22)); f = m.noise(40, 5, .7, p)
    cell = m.n('CombineXYZ', X=m.math('FLOOR', m.math('DIVIDE', m.math('ADD', u, 100*pw), pw)), Y=m.math('FLOOR', m.math('DIVIDE', m.math('ADD', v, 100*ph), ph))).outputs[0]; wn = m.n('TexWhiteNoise', Vector=cell).outputs[0]
    c = m.mix(m.ramp(n, .3, .7), tuple(x*.80 for x in col), tuple(x*1.14 for x in col)); c = m.mix(m.ramp(st, .52, .75, 0, .35), c, tuple(x*.62 for x in col)); c = m.mix(m.math('MULTIPLY', wn, .22), c, tuple(x*.7 for x in col)); c = m.mix(j, c, tuple(x*.22 for x in col)); h = m.math('ADD', m.math('MULTIPLY', j, -1.), m.math('MULTIPLY', f, .10))
    if not polish:
        dx, dy = m.math('SUBTRACT', eu, .32), m.math('SUBTRACT', ev, .30); d = m.math('SQRT', m.math('ADD', m.math('MULTIPLY', dx, dx), m.math('MULTIPLY', dy, dy))); ho = m.ramp(d, .028, .020); c = m.mix(ho, c, tuple(x*.16 for x in col)); h = m.math('ADD', h, m.math('MULTIPLY', ho, -1.6)); bu = m.ramp(m.n('TexVoronoi', Vector=p, Scale=11).outputs['Distance'], .07, .04); bu = m.math('MULTIPLY', bu, m.ramp(m.noise(1.7, 3, .5, p), .5, .62)); c = m.mix(bu, c, tuple(x*.4 for x in col)); h = m.math('ADD', h, m.math('MULTIPLY', bu, -.6))
    r = m.math('ADD', m.ramp(n, .3, .7, rough*.8, rough*1.15), m.math('MULTIPLY', m.ramp(st, .5, .7), .06))
    return m.bsdf(Base_Color=c, Roughness=r, Normal=m.bump(h, .008 if not polish else .003), Coat_Weight=.25 if polish else 0., Coat_Roughness=.12).m
wall = concrete('wall', 1, 2, 2.4, 1.65); flo = concrete('floor', 0, 1, 2.6, 3., (.30, .295, .288), .30, True); cei = concrete('ceil', 0, 1, 2.6, 1.5); fin = concrete('fin', 0, 2, 9., 1.65)
box('floor', (W*2+8, L+20, .4), (0, L/2, -.2), flo, 0)
box('right', (.5, L+4, Hh+1), (W+.25, L/2, Hh/2), wall, 0)
# left side: deep fins with the garden light coming in between them
for y in np.arange(-1, L, 3.): box('fin', (1.15, .42, Hh+.2), (-W-.55, y, Hh/2), fin, .012)
box('lintel', (1.6, L+4, .9), (-W-.7, L/2, Hh-.2), wall, .01); box('sill', (1.3, L+4, .42), (-W-.6, L/2, .21), wall, .01)
# roof with a long slot of daylight over the right wall
box('roof', (W*2-1.3, L+4, .5), (-.65-.2, L/2, Hh+.25), cei, 0); box('roof2', (1.2, L+4, .5), (W+.9, L/2, Hh+.9), cei, 0); box('up', (.3, L+4, 1.4), (W+.35, L/2, Hh+1.2), wall, 0)
for y in np.arange(2, L, 6.): box('beam', (W*2+.6, .34, .62), (0, y, Hh-.28), cei, .012)
# the far end opens onto the mountains
box('endl', (3.2, .6, Hh+1), (-W+1.1, L, Hh/2), fin, .02); box('endr', (3.2, .6, Hh+1), (W-1.1, L, Hh/2), fin, .02); box('endt', (W*2, .6, 1.6), (0, L, Hh-.6), fin, .02)
box('back', (W*2+3, .5, Hh+2), (0, -5.5, Hh/2), fin, 0)
hz = (.012, .018, .035) if NIGHT else (.62, .70, .80); mt_ = snowrock('far', hz, 60, 1400, .035, .47, .16, top=.88, crack=0.); range_(620, 170, 31, mt_, (30, 470, -30), 1100, 9, .15)
gd = plain('lawn', (.10, .13, .06), .95); mesh('gd', [(-400, -300, -.45), (400, -300, -.45), (400, 600, -.45), (-400, 600, -.45)], [(0, 1, 2, 3)], gd)
nm, bk = plain('needle', (.030, .060, .030), .7), plain('bark', (.09, .07, .055), .9); pn = [pine(i, 1., (nm, bk), 38, 22) for i in range(3)]; g = np.random.default_rng(5)
for p in pn: p.location = (0, 0, -99)
for i in range(150): y = g.uniform(-6, L+60); x = -g.uniform(10, 60) if i % 4 else g.uniform(-26, 26); y = y if x < -9 else L+g.uniform(22, 80); s = g.uniform(6, 13); put(pn[i % 3], (x, y, -.5), (0, 0, g.uniform(0, 6)), s)
# plinths and works
pl = concrete('plinth', 0, 2, 40, 40, (.52, .51, .495), .66, True); STOPS = [(1.9, 9), (-1.9, 18.5), (1.9, 28), (-1.9, 37.5), (1.9, 47), (-1.9, 56.5)]
steel = metal('steel', (.55, .55, .56), .22, .006, .5); dark = metal('dark', (.045, .046, .05), .36, .006, .4, (.3, .3, .31)); red = plain('red', (.52, .035, .02), .32, 0, Coat_Weight=.6, Coat_Roughness=.08)
def at(o, i, z, rot=0.):
    e = parent(o, 'work'); e.location = (*STOPS[i], z); e.rotation_euler = (0, 0, TURN[i]); return e
TURN = [.62, 0, 0, -.62, .62, 0]
def plinth(i, w, d, h): box('plinth', (w, d, h), (*STOPS[i], h/2), pl, .012, (0, 0, TURN[i]))
# 1 MR. Video: one take, sliced into glass clips
plinth(0, 1.2, 2.9, .75); K = []; gm = M('glass'); lw = gm.n('LayerWeight', Blend=.3).outputs['Facing']; xyz = gm.n('SeparateXYZ', Vector=gm.obj())
gl = plain('glassp', (.90, .97, .96), .015, 0, Transmission_Weight=1., IOR=1.45)
for i in range(13):
    u = i/12; K.append(box('pane', (.98, .026, .98), (0, -1.15+2.3*u, .62+.10*math.sin(u*math.pi)), gl, .004, (0, .60*math.sin(u*math.pi*1.0)-.1, 0)))
    q = K[-1]; a_ = np.linspace(0, 2*np.pi, 60, endpoint=False); r_ = .10+.24*math.sin(u*math.pi)
    d_ = lathe('dot', bevelprof([(0, -.016), (r_, -.016), (r_, .016), (0, .016)], .003), red if i == 6 else dark, 96, 'Y'); d_.location = q.location; K.append(d_)
at(K, 0, .77)
# 2 Case Diary: five hundred hearings, stacked and slowly turning
plinth(1, 1.3, 1.3, .62); K = []; pm = [plain('paper%d' % i, c, .85) for i, c in enumerate(((.78, .75, .69), (.70, .66, .58), (.80, .79, .76)))]; g = np.random.default_rng(3); z = 0
cov = [plain('cov%d' % i, c, .6) for i, c in enumerate(((.045, .09, .10), (.40, .05, .03), (.52, .49, .43)))]
for i in range(46):
    a = i*.052+g.normal(0, .02); th = g.uniform(.022, .05); s = 1-.10*math.sin(i/46*3.1); K.append(box('file', (.86*s, .62*s, th), (g.normal(0, .008), g.normal(0, .008), z+th/2), pm[g.integers(3)], .002, (0, 0, a))); z += th
    if i % 3 == 0: K.append(box('cover', (.90*s, .66*s, .007), (0, 0, z+.0035), cov[g.integers(3)], .002, (0, 0, a))); z += .007
at(K, 1, .62)
# 3 Unlearning: a stone sphere with parts of it eaten away, and something still inside
plinth(2, 1.35, 1.35, .70); mb = M('marble'); v = mb.obj(); n = mb.noise(1.6, 9, .62, v, None, 1.6); ve = mb.ramp(mb.math('ABSOLUTE', mb.math('SUBTRACT', n, .5)), .035, 0.); mm = mb.bsdf(Base_Color=mb.mix(mb.math('MULTIPLY', ve, .7), (.80, .79, .77), (.22, .22, .23)), Roughness=.22, Subsurface_Weight=.15, Subsurface_Radius=(.05, .045, .04), Subsurface_Scale=.3).m
nt, npp = 420, 840; th_ = np.linspace(.001, np.pi-.001, nt); ph_ = np.linspace(0, 2*np.pi, npp, endpoint=False); PH, TH = np.meshgrid(ph_, th_); D = np.stack([np.sin(TH)*np.cos(PH), np.sin(TH)*np.sin(PH), np.cos(TH)], -1); c_ = np.random.default_rng(12).normal(size=(120, 3)); c_ /= np.linalg.norm(c_, axis=1)[:, None]
dots = np.sort(np.arccos(np.clip(D.reshape(-1, 3)@c_.T, -1, 1)), 1)[:, :2]; edge_ = (dots[:, 1]-dots[:, 0]).reshape(nt, npp); er = smooth(-.35, .75, D[..., 0]*-.55+D[..., 2]*.35+D[..., 1]*-.75); keep = edge_ < .30*(1-er)+.075; keep |= er < .12
F = gridfaces(npp, nt, cu=True); kf = keep.reshape(-1)[F].all(1); o = mesh('shell', D.reshape(-1, 3)*.72, F[kf], mm); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .075; q.offset = -1; bevel(o, .006, 2, 50); core = lathe('core', [(.24*math.sin(a), -.24*math.cos(a)) for a in np.linspace(0, math.pi, 60)], red, 96); at([o, core], 2, 1.44)
# 4 ProtoFlow: seven gates on one axis, one being repaired
plinth(3, .9, 3.1, .60); K = []
for i in range(7):
    y = -1.32+.44*i; r_ = .52; bad = i == 4; o = mesh('ring', *(lambda s: (np.array(s, float), [(a*4+b, a*4+(b+1) % 4, ((a+1) % 4)*0+a*4+(b+1) % 4, a*4+b) for a in range(1) for b in range(1)]))([(0, 0, 0)]*4), dark) if False else None
    oo = [box('g', (.10, .13, r_*2), (s*(r_-.05), 0, 0), red if bad else steel, .008) for s in (-1, 1)]+[box('g', (r_*2-.2, .13, .10), (0, 0, s*(r_-.05)), red if bad else steel, .008) for s in (-1, 1)]; e = parent(oo, 'gate'); e.location = (0, y, .56); e.rotation_euler = (0, (.30 if bad else 0)+i*.0, 0); K.append(e)
K.append(lathe('rod', bevelprof([(0, -1.62), (.045, -1.62), (.045, 1.62), (0, 1.62)], .01), dark, 48, 'Y')); K[-1].location = (0, 0, .56); at(K, 3, .62)
# 5 SevaSetu: an arch that stands because every stone does its part
plinth(4, 1.1, 3.4, .50); K = []; sm = [concrete('s%d' % i, 0, 2, 50, 50, c, .8, True) for i, c in enumerate(((.60, .56, .49), (.50, .47, .42), (.66, .63, .57)))]; n = 17
for i in range(n):
    a0, a1 = [math.pi*(.0+(j)/n) for j in (i+.02, i+.98)]; R0, R1 = 1.0, 1.36; P_ = [(R*math.cos(a)*1.10, R*math.sin(a)*.92) for R, a in ((R0, a0), (R1, a0), (R1, a1), (R0, a1))]
    V = [(x, p[0], p[1]) for x in (-.34, .34) for p in P_]; o = mesh('stone', V, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], red if i == n//2 else sm[i % 3], False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bevel(o, .014, 3); K.append(o)
at(K, 4, .50)
# 6 Croporia: a living plant
plinth(5, 1.1, 1.1, .55); K = [lathe('pot', bevelprof([(0, 0), (.30, 0), (.40, .42), (.40, .46), (.36, .46), (.34, .40), (0, .40)], .012), dark, 96)]; g = np.random.default_rng(9)
lf = M('leaf'); uv = lf.n('SeparateXYZ', Vector=lf.n('TexCoord').outputs['UV']); mid = lf.ramp(lf.math('ABSOLUTE', lf.math('SUBTRACT', uv.outputs[0], .5)), .035, .0); vn = lf.math('SINE', lf.math('ADD', lf.math('MULTIPLY', uv.outputs[1], 95), lf.math('MULTIPLY', lf.math('ABSOLUTE', lf.math('SUBTRACT', uv.outputs[0], .5)), -52))); n_ = lf.noise(5, 6, .6); c = lf.mix(lf.ramp(n_, .3, .7), (.030, .105, .022), (.075, .20, .040)); c = lf.mix(lf.math('MULTIPLY', mid, .8), c, (.25, .36, .12)); nb = lf.bump(lf.math('ADD', lf.math('MULTIPLY', vn, .3), mid), .006); a = lf.n('BsdfPrincipled', Roughness=.34, Normal=nb, Coat_Weight=.15); lf.set(a, 'Base Color', c); tr = lf.n('BsdfTranslucent', Color=(.16, .36, .05)); lf.surf(lf.n('MixShader', Fac=.28, Shader=a.outputs[0], Shader_001=tr.outputs[0]).outputs[0])
stem = plain('stem', (.09, .16, .045), .5)
for i in range(26):
    a = i*2.4; up = 1-i/26; ln = .55+.45*g.random(); st0 = .25+1.0*(1-up)*.9; b0 = np.array([.05*math.cos(a), .05*math.sin(a), .42]); d = np.array([math.cos(a), math.sin(a), 0]); r_ = .34+.34*up; b1 = b0+d*r_*.55+[0, 0, st0*.75+.12]; b2 = b0+d*r_+[0, 0, st0*.85+.16]; K.append(tube('st', spline([b0, b0*.4+b1*.6+[0, 0, .1], b1, b2], 24), np.linspace(.013, .006, 24), stem, 8))
    s = np.linspace(0, 1, 34); q = b2+d*(s*ln*.62)[:, None]+np.array([0, 0, 1])*(.16*s-.46*s**2)[:, None]*ln; sd = np.array([-d[1], d[0], 0]); wd = .17*ln*np.sin(np.pi*np.clip(s*.97+.03, 0, 1)**.72)**.9; u = np.linspace(-1, 1, 13); wv = .018*np.sin(s*22+i)[:, None]*np.abs(u)[None]
    V = q[:, None]+sd*(u[None, :, None]*wd[:, None, None])+np.array([0, 0, 1])*((np.abs(u)[None]*wd[:, None]*.42+wv)[..., None]); K.append(mesh('leaf', V.reshape(-1, 3), gridfaces(13, 34), lf.m, uv=np.stack([np.tile((u+1)/2, 34), np.repeat(s, 13)], 1)))
K.append(lathe('soil', [(0, .43), (.2, .425), (.35, .41)], plain('soil', (.05, .038, .028), .95), 48)); at(K, 5, .55)
for y in (13.7, 32.7, 51.7): box('bench', (.55, 2.4, .10), (0*y+(3.6 if y != 32.7 else -3.4), y, .46), dark, .012); [box('leg', (.45, .06, .42), ((3.6 if y != 32.7 else -3.4), y+s*.95, .21), dark, .006) for s in (-1, 1)]
if NIGHT:
    sky(-4, -75, 1.0, False, 1., lambda m, c: stars(m, c, .05)); sun(sundir(40, -80), .35, (.55, .70, 1.), 1.)
    for (x, y) in STOPS: area((x*.25, y-1.2, Hh-.8), (x, y, 1.2), .30, 130, (1, .82, .62), None, 46)
    for y in np.arange(5, L, 6.): area((W-.35, y, Hh+.4), (W-.1, y, 0), .16, 60, (1, .74, .50), 5.4, 120)
    sc.view_settings.exposure = .4
else:
    sky(38, -62, .11, True, 1.2, lambda m, c: clouds(m, c, (8, 8, 7.9), .5, .8, .7)); area((W+.1, L/2, Hh+.75), (W-.6, L/2, 0), .7, 1500, (.94, .97, 1), L); area((-W-1.6, L/2, 3.2), (3, L/2, 1), 5.4, 1500, (.93, .96, 1.), L); sc.view_settings.exposure = .62
K = [(0, (0, -3.6, 1.75), (0, 20, 2.2), 24, 12., 8), (.10, (0, .8, 1.6), (.3, 14, 1.8), 26, 9., 6)]
for i, (x, y) in enumerate(STOPS): t = .10+.145*(i+1)-.03; K.append((t, (-x*.55, y-3.5, 1.5), (x*.62, y, 1.24), 30, 4.3, 4)); 
K += [(.955, (0, 59.5, 1.6), (0, 72, 2.3), 26, 30., 8), (1, (0, 62.0, 1.65), (0, 80, 6.), 24, 60., 8)]
KT = [(a, (p[0]*.55, p[1]-2.3*(.12 < a < .95), p[2]), (l[0]*1.0, l[1], l[2]+(0 if a < .02 else 0)), f*.92, z, fs) for a, p, l, f, z, fs in K]
cam = Cam(K, KT); shift(0, .10 if T else .04)
render('gallery', 96, cam.at)
