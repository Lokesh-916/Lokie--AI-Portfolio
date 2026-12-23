"""The bench at the end: a signal lamp, and the things that are actually mine."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from maul import maul
def paint(name, col, deep, rough=.26, wear=.010):
    """Metallic car paint: flake under a clear coat, thin silver where the edges have rubbed"""
    m = M(name); v = m.obj(); n = m.noise(5, 6, .6, v); f = m.n('TexVoronoi', Vector=v, Scale=900).outputs['Color']; s1 = m.noise(8, 3, .75, v, (1, 34, 9)); s2 = m.noise(9, 3, .75, v, (30, 2, 5))
    sc = m.math('MAXIMUM', m.ramp(s1, .655, .70), m.ramp(s2, .655, .70)); e = m.math('MULTIPLY', m.edge(wear), m.ramp(m.noise(22, 5, .7, v), .45, .70, 0, .7))
    c = m.mix(m.ramp(n, .3, .75), col, deep); c = m.mix(e, c, (.62, .60, .57))
    fl = m.n('SeparateColor', Color=f).outputs[0]
    m.bsdf(Base_Color=c, Metallic=.92, Roughness=m.math('ADD', m.math('MULTIPLY', fl, .10), rough), Coat_Weight=.55, Coat_Roughness=m.math('ADD', m.ramp(n, .3, .7, .05, .20), m.math('MULTIPLY', sc, .15)), Coat_IOR=1.5,
           Normal=m.bump(m.math('ADD', m.math('MULTIPLY', fl, .35), m.math('MULTIPLY', sc, -.5)), .0005)); return m.m
def materials(power=1.):
    return dict(red=paint('red', (.30, .012, .012), (.13, .005, .007), .30), gold=paint('gold', (.80, .50, .17), (.46, .26, .085), .27), dark=metal('dark', (.055, .058, .064), .38, .01, .4, (.32, .33, .35)), steel=metal('steelp', (.46, .47, .49), .26, .006, .5), copper=metal('copper', (.70, .32, .17), .28, 0, .3))
sc = reset(); r = np.random.default_rng(8); mt = materials(1. if NIGHT else 1.2); S_, D_, B_ = mt['steel'], mt['dark'], metal('brass', (.68, .46, .19), .26, .01, .7, (.9, .72, .42))
# old workbench: boards with grain, knots and burn marks
m = M('wood'); v = m.obj(); w = m.noise(1.1, 8, .62, v, (.5, 9, 1), .6); g2 = m.noise(3.5, 6, .7, v, (.6, 26, 1)); sp = m.n('SeparateXYZ', Vector=v); bd = m.math('FRACT', m.math('MULTIPLY_ADD', sp.outputs[1], .42, .5)); gap = m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', bd, .5)), .492, .499); st = m.ramp(m.noise(.7, 7, .65, v), .50, .70)
c = m.mix(m.ramp(w, .32, .68), (.155, .078, .036), (.060, .028, .013)); c = m.mix(m.ramp(g2, .48, .70, 0, .6), c, (.030, .015, .008)); c = m.mix(m.math('MULTIPLY', st, .55), c, (.022, .014, .010)); c = m.mix(gap, c, (.004, .003, .002))
m.bsdf(Base_Color=c, Roughness=m.ramp(w, .3, .7, .36, .62), Normal=m.bump(m.math('ADD', m.math('MULTIPLY', g2, .5), m.math('MULTIPLY', gap, -4.)), .02), Coat_Weight=.12, Coat_Roughness=.3); mesh('bench', [(-14, -7, 0), (14, -7, 0), (14, 9, 0), (-14, 9, 0)], [(0, 1, 2, 3)], m.m, False)
objs = {}
# a brass signal lamp with a stepped amber lens, facing the viewer
Rr = .62; lb = metal('lampbrass', (.60, .39, .13), .27, .012, .5, (.95, .74, .38)); lk = metal('lampblack', (.035, .037, .042), .42, .014, .5, (.45, .42, .38)); LP = []
gl = M('lens'); v = gl.obj(); xy = gl.n('SeparateXYZ', Vector=v); rr_ = gl.math('SQRT', gl.math('ADD', gl.math('MULTIPLY', xy.outputs[0], xy.outputs[0]), gl.math('MULTIPLY', xy.outputs[1], xy.outputs[1])))
hot = gl.ramp(rr_, .46, .0); gl.bsdf(Base_Color=(.55, .20, .03), Roughness=.08, Coat_Weight=1., Coat_Roughness=.03); gl.set(gl.p, 'Emission Color', gl.mix(hot, (.80, .16, .012), (1., .66, .26))); gl.set(gl.p, 'Emission Strength', gl.math('ADD', .35, gl.math('MULTIPLY', hot, 3.2 if NIGHT else 2.2)))
lens = [(0, .115), (.10, .105), (.135, .085)]
for i in range(6): r0 = .14+i*.052; lens += [(r0, .085-.006*i), (r0+.006, .112-.008*i), (r0+.046, .080-.006*i)]      # each step of the lens catches its own highlight
LP.append(lathe('lens', bevelprof(lens+[(.462, .0)], .003), gl.m, 160))
LP.append(lathe('hood', bevelprof([(.455, -.02), (.455, .11), (.49, .17), (.555, .17), (.575, .13), (.575, .05), (.61, .03), (.61, -.10), (.50, -.30), (.24, -.40), (0, -.40)], .012), lk, 160))
for r_, z_, w_ in ((.522, .172, .020), (.592, .035, .018), (.592, -.085, .014)): q = np.linspace(0, 2*np.pi, 160, endpoint=False); LP.append(tube('trim', np.stack([r_*np.cos(q), r_*np.sin(q), 0*q+z_], 1), w_, lb, 14, True))
for g_ in np.radians(np.arange(8)*45+22.5): o = lathe('thumb', bevelprof([(0, .035), (.024, .035), (.028, .0), (.0, 0)], .004), lb, 8); o.location = (.522*math.cos(g_), .522*math.sin(g_), .185); LP.append(o)
for s_ in (-1, 1): LP.append(tube('guard', np.stack([.50*np.linspace(-1, 1, 40), 0*np.linspace(0, 1, 40)+s_*.17, .20+.045*np.cos(np.linspace(-1.5, 1.5, 40))], 1), .012, lb, 12))
rc = parent(LP, 'lamp'); rc.location = (0, 0, .98); rc.rotation_euler = (math.radians(82), 0, 0)
lathe('base', bevelprof([(0, 0), (.62, 0), (.62, .07), (.56, .11), (.20, .13), (.16, .20), (.10, .24), (0, .24)], .015), D_, 128); tube('arm', spline([(0, .02, .20), (0, .16, .32), (0, .20, .62), (0, .12, .90)], 40), .055, S_, 24)
o = lathe('shell', bevelprof([(Rr*1.10, .012), (Rr*1.18, .012), (Rr*1.20, -.03), (Rr*1.14, -.10), (Rr*.7, -.16), (0, -.16)], .012), S_, 160); o.rotation_euler = rc.rotation_euler; o.location = rc.location
for sx in (1, -1): tube('wire', spline([(sx*.35, .15, .75), (sx*.75, .35, .35), (sx*1.0, .7, .05), (sx*1.7, 1.0, .035), (sx*3.4, 1.7, .035)], 80), .026, [mt['copper'], D_][sx > 0], 12)
# cricket ball: six rows of stitching
def ball():
    m = M('leatherb'); v = m.obj(); n = m.noise(2.2, 7, .62, v); sc_ = m.ramp(m.noise(5, 5, .75, v, (1, 16, 3)), .62, .72)
    c = m.mix(m.ramp(n, .3, .72), (.36, .016, .014), (.17, .008, .008)); c = m.mix(m.math('MULTIPLY', sc_, .5), c, (.36, .13, .09)); m.bsdf(Base_Color=c, Roughness=m.ramp(n, .3, .7, .24, .5), Coat_Weight=.35, Coat_Roughness=.2, Normal=m.bump(m.math('ADD', m.n('TexVoronoi', Vector=v, Scale=60, feature='SMOOTH_F1').outputs[0], m.math('MULTIPLY', sc_, -1.)), .008))
    th = plain('thread', (.72, .66, .55), .8); q = np.linspace(0, np.pi, 160); prof = [(.36*np.sin(a)*(1+.016*np.exp(-((a-np.pi/2)/.10)**2)), -.36*np.cos(a)) for a in q]; K = [lathe('b', prof, m.m, 160)]
    V, F, k = [], [], 0
    for row, z in enumerate((-.082, -.052, -.020, .020, .052, .082)):
        rr = math.sqrt(.36**2-z*z)+.005; N = 84
        for i in range(N):
            a = 2*np.pi*(i+(row % 2)*.5)/N; t_ = np.linspace(-1, 1, 6); P = np.stack([rr*np.cos(a+t_*.026), rr*np.sin(a+t_*.026), z+t_*.009*(1 if row < 3 else -1)], 1)*(1+.006*(1-t_**2))[:, None]; T = tubes_(P, .0052); V.append(T[0]); F.append(T[1]+k); k += len(T[0])
    K.append(mesh('stitch', np.concatenate(V), np.concatenate(F), th)); return parent(K, 'ball')
def tubes_(P, rr, n=6):
    d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; b = np.cross(d, [0, 0, 1]); b /= np.linalg.norm(b, axis=1)[:, None]; y = np.cross(d, b); t = np.linspace(0, 2*np.pi, n, endpoint=False); return (P[:, None]+rr*(np.cos(t)[None, :, None]*b[:, None]+np.sin(t)[None, :, None]*y[:, None])).reshape(-1, 3), gridfaces(n, len(P), cu=True)
b = ball(); b.location = (-1.52, -.80, .36); b.rotation_euler = (math.radians(62), math.radians(24), math.radians(28)); objs['ball'] = b
# film reel with its strip running across the bench
def reel():
    K = []; n = 1500; a = np.linspace(0, 2*np.pi, n, endpoint=False); rr = np.linspace(.10, 1.0, 400); A, Q = np.meshgrid(a, rr); V = np.stack([Q*np.cos(A), Q*np.sin(A), 0*A], -1).reshape(-1, 3); F = gridfaces(n, 400, cu=True); c = V[F].mean(1); keep = np.ones(len(F), bool)
    for i in range(5): g = i/5*2*np.pi; keep &= np.hypot(c[:, 0]-.56*math.cos(g), c[:, 1]-.56*math.sin(g)) > .235
    for i in range(5): g = (i+.5)/5*2*np.pi; keep &= np.hypot(c[:, 0]-.26*math.cos(g), c[:, 1]-.26*math.sin(g)) > .045
    for z in (-.10, .10): o = mesh('side', V+[0, 0, z], F[keep], S_, False); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .018; K.append(o)
    for z in (-.10, .10): K.append(tube('lip', np.stack([np.cos(a[::6]), np.sin(a[::6]), a[::6]*0+z], 1), .018, S_, 12, True))
    film = plain('film', (.018, .012, .010), .22, 0, Coat_Weight=.6); K.append(lathe('wound', [(.32, -.085)]+[(.84+.004*(i % 2), -.085+.17*i/30) for i in range(31)]+[(.32, .085)], film, 200)); K.append(lathe('hub', bevelprof([(.0, -.14), (.09, -.14), (.09, .14), (0, .14)], .01), B_, 48)); return parent(K, 'reel')
rl = reel(); rl.scale = (.86,)*3; rl.location = (2.05, 1.35, .85); rl.rotation_euler = (math.radians(80), math.radians(14), math.radians(-24)); objs['reel'] = rl
q = spline([(2.55, .72, .16), (2.35, .15, .03), (1.85, -.35, .05), (1.35, -.62, .16), (.95, -.98, .05), (1.25, -1.45, .03), (2.0, -1.75, .04), (3.0, -2.3, .03)], 420); T = np.gradient(q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; Sd = np.cross(T, [0, 0, 1.]); Sd /= np.linalg.norm(Sd, axis=1)[:, None]; tw = np.sin(np.linspace(0, 9, 420))*.35; up = np.cross(Sd, T); Sd = Sd*np.cos(tw)[:, None]+up*np.sin(tw)[:, None]
L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; m = M('strip'); uv = m.n('TexCoord').outputs['UV']; s_ = m.n('SeparateXYZ', Vector=uv); x, y = s_.outputs[0], s_.outputs[1]; fx = m.math('FRACT', m.math('MULTIPLY', x, 14.)); ay = m.math('ABSOLUTE', m.math('SUBTRACT', y, .5)); hole = m.math('MULTIPLY', m.math('LESS_THAN', m.math('ABSOLUTE', m.math('SUBTRACT', fx, .5)), .24), m.math('LESS_THAN', m.math('ABSOLUTE', m.math('SUBTRACT', ay, .41)), .035)); fr = m.math('FRACT', m.math('MULTIPLY', x, 3.5)); pic = m.math('MULTIPLY', m.math('LESS_THAN', m.math('ABSOLUTE', m.math('SUBTRACT', fr, .5)), .44), m.math('LESS_THAN', ay, .335))
col = m.mix(pic, (.020, .012, .009), m.mix(m.ramp(m.noise(2.4, 4, .6, m.n('Mapping', vector_type='POINT', Vector=uv, Scale=(3.5, 1.4, 1)).outputs[0]), .35, .65), (.40, .16, .05), (.06, .022, .012))); p = m.n('BsdfPrincipled', Roughness=.18, Coat_Weight=.5); m.set(p, 'Base Color', col); m.set(p, 'Transmission Weight', m.math('MULTIPLY', pic, .35)); m.surf(m.n('MixShader', Fac=hole, Shader=p.outputs[0], Shader_001=m.n('BsdfTransparent').outputs[0]).outputs[0])
u = np.linspace(-.5, .5, 9); V = (q[:, None]+Sd[:, None]*u[None, :, None]*.36).reshape(-1, 3); mesh('strip', V, gridfaces(9, 420), m.m, uv=np.stack([np.repeat(L, 9), np.tile(u+.5, 420)], 1))
# dog collar with a brass tag
lm = M('collar'); v = lm.obj(); n_ = lm.noise(4, 7, .6, v); lm.bsdf(Base_Color=lm.mix(lm.ramp(n_, .3, .7), (.20, .085, .032), (.085, .034, .014)), Roughness=lm.ramp(n_, .3, .7, .38, .62), Normal=lm.bump(lm.n('TexVoronoi', Vector=v, Scale=45, feature='SMOOTH_F1').outputs[0], .008))
a = np.linspace(0, 2*np.pi, 200, endpoint=False); cx, cy = -2.75, -.35; P = np.stack([cx+.70*np.cos(a)*(1+.05*np.cos(3*a)), cy+.52*np.sin(a), .155+.02*np.sin(2*a)], 1); u = np.linspace(-.135, .135, 7); V = (P[:, None]+np.array([0, 0, 1])*u[None, :, None]).reshape(-1, 3); k = np.arange(1400).reshape(200, 7); k2 = np.roll(k, -1, 0); o = mesh('collar', V, np.stack([k[:, :-1], k[:, 1:], k2[:, 1:], k2[:, :-1]], -1).reshape(-1, 4), lm.m); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .045; bevel(o, .012, 3, 50); K = [o]
th = plain('th', (.62, .52, .38), .8); V, F, k = [], [], 0
for z in (-.105, .105):
    for i in range(0, 200, 2): p0, p1 = P[i]*1., P[(i+1) % 200]*1.; nrm = np.array([math.cos(a[i]), math.sin(a[i]), 0])*.026; T = tubes_(np.linspace(p0+nrm+[0, 0, z], p1+nrm+[0, 0, z], 4), .0075); V.append(T[0]); F.append(T[1]+k); k += len(T[0])
mesh('st', np.concatenate(V), np.concatenate(F), th)
for g in np.radians(np.arange(200, 262, 12)): o = lathe('stud', bevelprof([(0, .03), (.026, .024), (.034, 0), (.03, -.01)], .003), B_, 24); o.location = (cx+.735*math.cos(g), cy+.548*math.sin(g), .155); o.rotation_euler = (math.pi/2, 0, g+math.pi/2)
g = math.radians(292); tc = np.array([cx+.74*math.cos(g), cy+.62*math.sin(g), .0]); tube('dring', np.stack([tc[0]+.07*np.cos(a), tc[1]+.02+0*a, .10+.07*np.sin(a)], 1), .012, B_, 12, True, (0, 1, 0))
tag = [lathe('tag', bevelprof([(0, .016), (.205, .016), (.215, .024), (.235, .024), (.235, -.004), (0, -.004)], .005), B_, 96)]
for x, y, s1, s2 in ((0, -.05, .078, .060), (-.092, .030, .030, .040), (-.034, .078, .030, .044), (.034, .078, .030, .044), (.092, .030, .030, .040)): o = lathe('paw', [(0, .034), (.7, .032), (1, .012)], mt['red'], 32); o.scale = (s1, s2, 1.); o.location = (x, y, 0); tag.append(o)
e = parent(tag, 'tag'); e.location = (tc[0]+.05, tc[1]-.30, .095); e.rotation_euler = (math.radians(24), math.radians(-4), math.radians(-14)); objs['tag'] = e
# a dumbbell bent by a heavy session
iron = metal('iron', (.10, .10, .105), .5, .02, .5, (.42, .42, .42)); bx = np.linspace(-.62, .62, 160); bend = .30*np.exp(-(bx/.30)**2); grip = 1-.24*np.sum([np.exp(-((bx-c)/.034)**2) for c in (-.165, -.055, .055, .165)], 0); dirv = np.array([math.cos(.42), math.sin(.42), 0]); C0 = np.array([.35, -1.72, .0]); C0 = np.array([-.55, -2.0, .0])
K = [tube('bar', np.stack([bx, bend*0, bend], 1), .085*grip, S_, 40)]
for s in (-1, 1):
    ang_ = s*.10
    for i, (x0, rr, w) in enumerate(((.60, .36, .16), (.765, .40, .16), (.93, .34, .12))): o = lathe('pl', bevelprof([(0, 0), (rr*.55, 0), (rr*.60, .02), (rr*.84, .02), (rr*.88, 0), (rr, 0), (rr, w), (rr*.88, w), (rr*.84, w-.02), (rr*.60, w-.02), (rr*.55, w), (0, w)], .012), iron, 120, 'X'); o.location = (s*x0-(w if s < 0 else 0), 0, .0); K.append(o)
    K.append(lathe('nut', bevelprof([(0, 0), (.13, 0), (.13, .07), (0, .07)], .012), S_, 6, 'X')); K[-1].location = (s*1.05-(.07 if s < 0 else 0), 0, 0)
db = parent(K, 'dumbbell'); db.location = (-2.15, 1.25, .40); db.rotation_euler = (0, 0, math.radians(16)); objs['iron'] = db
h = maul(); h.scale = (.46,)*3; h.location = (2.75, -.35, .267); h.rotation_euler = (0, 0, math.radians(-34)); objs['hammer'] = h
for i in range(46):
    x, y = r.uniform(-3.8, 3.8), r.uniform(-2.4, 2.4)
    if abs(x) < .8 and y > -1: continue
    o = lathe('bit', bevelprof([(0, 0), (.05, 0), (.05, .03), (.022, .03), (.022, .14), (0, .14)] if i % 3 else [(.03, 0), (.065, 0), (.065, .014), (.03, .014)], .004), [S_, B_, D_][i % 3], 6 if i % 6 == 1 else 28); o.scale = (.8,)*3; o.location = (x, y, .04 if i % 3 else .004); o.rotation_euler = (math.pi/2*(1.12 if i % 3 else 0), 0, r.uniform(0, 6))
# workshop, out of focus
r2 = np.random.default_rng(3); wall = plain('wall', (.030, .034, .042) if NIGHT else (.62, .62, .60), .9); mesh('wall', [(-24, 12, -4), (24, 12, -4), (24, 12, 16), (-24, 12, 16)], [(0, 1, 2, 3)], wall, False)
for i in range(26): x = r2.uniform(-13, 13); box('tool', (r2.uniform(.15, 1.3), .3, r2.uniform(.8, 3.6)), (x, 11.6, r2.uniform(1, 7)), [D_, S_, mt['red'], mt['gold'], B_][r2.integers(5)], .04)
if NIGHT:
    flat((.0065, .008, .012), 1); L1 = [emit('w', (1., .55, .22), 7), emit('c', (.40, .68, 1.), 6), emit('rr', (1., .12, .08), 5)]
    for i in range(34): o = lathe('b', [(.16*math.cos(a), .16*math.sin(a)) for a in np.linspace(-math.pi/2, math.pi/2, 12)], L1[r2.integers(3)], 20); o.location = (r2.uniform(-12, 12), r2.uniform(7, 11), r2.uniform(.6, 7)); o.visible_shadow = False
    area((-4.6, -2.8, 4.4), (0, 0, .4), 1.4, 330, (1., .72, .42)); area((4.6, 2.6, 3.4), (0, 0, .5), 1.2, 330, (.52, .72, 1.)); area((0, -5, 2.6), (0, 0, .3), 3, 40, (.8, .88, 1.)); area((-3.6, 3.6, 2.4), (-1, 0, .4), 1., 150, (1., .30, .20))
else:
    flat((.70, .74, .80), .55); area((-5.5, -.5, 5.2), (0, 0, .3), 3.4, 1150, (1., .93, .84)); area((4.6, 2.6, 3.8), (0, 0, .5), 2, 240, (.85, .92, 1.)); area((0, -6, 3), (0, 0, .3), 4, 110)
l = area((0, -.12, .98), (0, -3, .80), .9, 60 if NIGHT else 22, (1., .62, .26)); l.data.shape = 'DISK'
cam = Cam([(0, (-3.9, -3.9, 1.25), (-1.75, -.35, .30), 46, 4.0, 1.1), (.36, (-1.2, -6.2, 1.75), (.0, -.2, .45), 44, 5.6, 1.3), (.70, (1.1, -6.2, 1.60), (.45, 0, .55), 44, 6.1, 1.3), (1, (0, -6.3, 1.30), (0, 0, .34), 46, 6.2, 1.0)],
      [(0, (-3.6, -4.1, 1.35), (-1.9, -.45, .25), 44, 4.0, 1.4), (.36, (-.6, -7.0, 2.2), (0, -.2, .35), 40, 6.9, 1.6), (.70, (.9, -6.6, 1.9), (.2, 0, .55), 42, 6.6, 1.6), (1, (0, -6.6, 1.25), (0, 0, .30), 46, 6.5, 1.2)])
def fr(t): cam.at(t); rc.rotation_euler = (math.radians(82), 0, 0)
if __name__ == '__main__': render('bench', 72, fr, {k: (lambda o=o, z=z: o.matrix_world.translation+Vector((0, 0, z))) for (k, o), z in zip(objs.items(), (.42, .2, .1, .3, 1.2))})
