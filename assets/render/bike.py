"""The Himalayan 450 in cream. Proportions traced from the site's own drawing, front to the left, metres."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
S = .0021
X = lambda px: (px-565)*S
Z = lambda py: (890-py)*S
def P(px, py, y=0.): return np.array([X(px), y, Z(py)])
def path(*q, n=60, closed=False): return spline([P(*a) for a in q], n, closed)

def xloft(name, keys, mat, n=90, m=72, y=0., cut=None):
    """Body panels: super-ellipse sections along the bike. keys: px, py centre, up, down, half width, squareness"""
    K = spline(np.array(keys, float), n); a = np.linspace(0, 2*np.pi, m, endpoint=False); s, c = np.sin(a), np.cos(a); V = []
    for px, py, u, d, w, p in K:
        yy = np.sign(c)*np.abs(c)**(2/p)*w*S; zz = np.sign(s)*np.abs(s)**(2/p)*np.where(s > 0, u, d)*S; q = np.stack([np.full(m, X(px)), y+yy, Z(py)+zz], 1); V.append(cut(q) if cut else q)
    V = np.array(V); f = gridfaces(m, n, cu=True); c0, c1 = V[0].mean(0), V[-1].mean(0); W = np.concatenate([V.reshape(-1, 3), [c0, c1]]); k = n*m
    f = [tuple(q) for q in f]+[(i, (i+1) % m, k)[::-1] for i in range(m)]+[((n-1)*m+i, (n-1)*m+(i+1) % m, k+1) for i in range(m)]
    o = mesh(name, W, f, mat); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); return o
def slab(name, pts, y0, y1, mat, bev=.006, r=.02, bulge=0.):
    """A flat plate cut from a side outline, given width, soft corners and a slight crown"""
    q = np.array([P(*p)[[0, 2]] for p in pts]); out = []
    for i in range(len(q)):
        a, b, c = q[i-1], q[i], q[(i+1) % len(q)]; u, v = a-b, c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v); d = min(r, lu*.4, lv*.4); s, e = b+u/lu*d, b+v/lv*d
        out += [(1-t)**2*s+2*t*(1-t)*b+t*t*e for t in np.linspace(0, 1, 6)]
    q = np.array(out); n = len(q); V = [(x, y0, z) for x, z in q]+[(x, y1, z) for x, z in q]; F = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    o = mesh(name, V, F, mat, smooth=False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bevel(o, bev, 4, 40); return o
def sheet(name, line, width, arch, mat, th=.004, n=70, m=25, twist=0.):
    """Fenders and beaks: an arched strip swept along a side path. width and arch may vary along it."""
    L = spline([P(*a) for a in line], n); T = np.gradient(L, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 2], T[:, 1]*0, T[:, 0]], 1); t = np.linspace(0, 1, n)
    w = np.interp(t, np.linspace(0, 1, len(width)), width); a = np.interp(t, np.linspace(0, 1, len(arch)), arch); u = np.linspace(-1, 1, m); V = L[:, None]+np.stack([np.zeros((n, m)), w[:, None]*u[None], np.zeros((n, m))], -1)-N[:, None]*(a[:, None]*(np.abs(u)**2.6)[None])[..., None]
    o = mesh(name, V.reshape(-1, 3), gridfaces(m, n), mat); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = th; q.offset = 0; bevel(o, th*.4, 2, 40); return o
def cyl(name, a, b, r, mat, n=40, bev=.003, r2=None):
    a, b = np.array(a, float), np.array(b, float); d = Vector(b-a); r2 = r if r2 is None else r2
    o = lathe(name, bevelprof([(0, 0), (r, 0), (r2, d.length), (0, d.length)], bev), mat, n); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.location = a; return o
def disc(name, prof, px, py, y, mat, n=96, flip=False):
    """Lathe about the axle direction; profile height points towards the viewer (-y)"""
    o = lathe(name, bevelprof(prof, .0025), mat, n); o.rotation_euler = (math.pi/2 if not flip else -math.pi/2, 0, 0); o.location = (X(px), y, Z(py)); return o

def rubber():
    m = M('rubber'); v = m.obj(); n = m.noise(14, 6, .65, v); d = m.noise(5, 7, .7, v)
    return m.bsdf(Base_Color=m.mix(m.ramp(d, .48, .72, 0, .55), (.016, .016, .017), (.11, .085, .062)), Roughness=m.ramp(n, .3, .7, .62, .88), Normal=m.bump(m.noise(160, 4, .6, v), .0012)).m
def bodypaint(name, col, deep, rough=.34, dust=.5):
    m = M(name); v = m.obj(); n = m.noise(4, 7, .62, v); d = m.noise(9, 8, .7, v); f = m.n('TexVoronoi', Vector=v, Scale=1800).outputs['Color']; fl = m.n('SeparateColor', Color=f).outputs[0]
    up = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Normal']).outputs[2]; du = m.math('MULTIPLY', m.ramp(d, .46, .72, 0, dust), m.ramp(up, -.4, .9, .55, 1.)); c = m.mix(m.ramp(n, .3, .75), col, deep); c = m.mix(du, c, (.30, .235, .17))
    return m.bsdf(Base_Color=c, Metallic=.42, Roughness=m.math('ADD', m.math('MULTIPLY', fl, .08), m.math('ADD', rough, m.math('MULTIPLY', du, .4))), Coat_Weight=.6, Coat_Roughness=m.ramp(d, .4, .7, .06, .35), Normal=m.bump(fl, .0002)).m
def creampaint(name, col):
    m = M(name); v = m.obj(); n = m.noise(3, 6, .6, v); d = m.noise(9, 8, .7, v); g = m.math('MULTIPLY', m.ramp(d, .52, .78, 0, .16), 1.)
    return m.bsdf(Base_Color=m.mix(g, m.mix(m.ramp(n, .3, .75, 0, .5), col, tuple(x*.95 for x in col)), (.42, .34, .25)), Roughness=m.ramp(n, .3, .7, .36, .44), Coat_Weight=.35, Coat_Roughness=.16).m
def spring(name, a, b, R, r, turns, mat):
    a, b = np.array(a), np.array(b); d = b-a; L = np.linalg.norm(d); d /= L; u = np.cross(d, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); t = np.linspace(0, 1, turns*40); q = t*turns*2*np.pi
    return tube(name, a+d*(t*L)[:, None]+R*(np.cos(q)[:, None]*u+np.sin(q)[:, None]*w), r, mat, 14)

def wheel(px, py, R, w, rimR, mt, disc_r, sprocket=False):
    """Everything is built around the axle at the origin, then moved, so it can turn."""
    K = []; ru, me, bl, si = mt['rubber'], mt['metal'], mt['black'], mt['silver']; ax = lambda o: (setattr(o, 'rotation_euler', (math.pi/2, 0, 0)), K.append(o))[1]
    h = R-rimR; a = np.linspace(-1.25, np.pi+1.25, 30); tp = [(rimR+h*.42+h*.50*np.sin(t)*1.0, w*.5*np.cos(t)*1.02) for t in a]; ax(lathe('tyre', tp, ru, 200))
    r = np.random.default_rng(3); n = int(2*np.pi*R/.056); V, F, s = [], [], 0
    def knob(ang, y, lx, ly, hh, tilt, sk=0.):
        nonlocal s
        c = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]])*[lx/2, ly/2]; rad = np.sqrt(np.clip(1-(y/(w*.53))**2, 0, 1)); base = rimR+h*.42+h*.50*rad
        for lvl, sh in ((-.006, 1.12), (hh-.002, 1.), (hh, .86)):
            for x, yy in c*sh: V.append((ang, x+sk*yy, y+yy+tilt*lvl, base+lvl))
        for l in (0, 4):
            for i in range(4): F.append((s+l+i, s+l+(i+1) % 4, s+l+4+(i+1) % 4, s+l+4+i))
        F.append((s+8, s+9, s+10, s+11)); s += 12
    for i in range(n):
        g = i/n*2*np.pi
        if i % 2 == 0: knob(g, -w*.10, .047, w*.19, .0065, 0, .25); knob(g, w*.10, .047, w*.19, .0065, 0, -.25)
        else: knob(g, -w*.29, .047, w*.16, .0065, -.5, .15); knob(g, w*.29, .047, w*.16, .0065, .5, -.15)
        if i % 2 == 0: knob(g, -w*.445, .036, w*.085, .006, -1.6); knob(g, w*.445, .036, w*.085, .006, 1.6)
    V = np.array(V); g, x, y, rr = V.T; W = np.stack([rr*np.cos(g)-x*np.sin(g), y, rr*np.sin(g)+x*np.cos(g)], 1); o = mesh('knobs', W, F, ru, smooth=False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); K.append(o)
    rw = w*.36; ax(lathe('rim', bevelprof([(rimR-.030, -rw*.5), (rimR-.012, -rw*.75), (rimR-.010, -rw), (rimR+.010, -rw*1.05), (rimR+.012, -rw*.88), (rimR-.002, -rw*.8), (rimR-.002, rw*.8), (rimR+.012, rw*.88), (rimR+.010, rw*1.05), (rimR-.010, rw), (rimR-.012, rw*.75), (rimR-.030, rw*.5), (rimR-.030, -rw*.5)], .003), mt['rim'], 200))
    ax(lathe('hub', bevelprof([(.014, -.075), (.030, -.075), (.034, -.058), (.062, -.055), (.062, -.045), (.036, -.038), (.030, 0), (.036, .038), (.062, .045), (.062, .055), (.034, .058), (.030, .075), (.014, .075)], .003), bl, 96)); ax(lathe('axle', bevelprof([(0, -.105), (.013, -.105), (.013, .105), (0, .105)], .002), me, 32))
    for i in range(36):
        g = i/36*2*np.pi; k = i % 4; sd = 1 if i % 2 else -1; q = g+(.42 if k < 2 else -.42); a0 = (.056*np.cos(q), sd*.050, .056*np.sin(q)); b0 = ((rimR-.026)*np.cos(g), sd*rw*.22, (rimR-.026)*np.sin(g)); K.append(tube('spoke', [a0, b0], .0019, si, 8)); c0 = np.array(b0)*.945; K.append(tube('nip', [c0*[1, .9, 1], b0], .0035, si, 8))
    # brake disc with drilled holes, on the visible side
    yd = -.066; a = np.linspace(0, 2*np.pi, 360, endpoint=False); wv = disc_r*(1+.018*np.sin(a*10)); rr = np.linspace(.66, 1, 22); A, Q = np.meshgrid(a, rr); VV = np.stack([Q*wv*np.cos(A), np.full_like(A, yd), Q*wv*np.sin(A)], -1).reshape(-1, 3); fc = gridfaces(360, 22, cu=True); c = VV[fc].mean(1); rc, ac = np.hypot(c[:, 0], c[:, 2])/disc_r, np.arctan2(c[:, 2], c[:, 0]); keep = np.ones(len(fc), bool)
    for j, (q, ph) in enumerate(((.73, 0), (.82, .5), (.91, 1.))):
        k = 30; da = (ac/(2*np.pi)*k-ph*.66+.5) % 1-.5; keep &= np.hypot(da*2*np.pi/k*q*disc_r, (rc-q)*disc_r) > .0042
    o = mesh('disc', VV, fc[keep], mt['disc'], smooth=False); m_ = o.modifiers.new('t', 'SOLIDIFY'); m_.thickness = .0045; K.append(o)
    for i in range(6): g = i/6*2*np.pi; K.append(tube('arm', [(.045*np.cos(g), yd, .045*np.sin(g)), (disc_r*.70*np.cos(g+.3), yd, disc_r*.70*np.sin(g+.3))], .0065, bl, 12))
    e = parent(K, 'wheel'); e.location = (X(px), 0, Z(py)); return e

def bike(lit=1.):
    mt = dict(rubber=rubber(), metal=metal('metal', (.42, .42, .43), .34, .004, .5), silver=metal('silver', (.66, .66, .66), .24, 0, .2), rim=metal('rimm', (.055, .055, .058), .34, .004, .4, (.4, .4, .4)), disc=metal('discm', (.50, .49, .48), .28, 0, .7), black=metal('black', (.030, .030, .032), .42, .003, .4, (.26, .26, .27)), engine=metal('engine', (.085, .084, .083), .44, .004, .5, (.38, .37, .36)), alu=metal('alu', (.58, .58, .57), .36, .004, .9),
              brown=creampaint('body', (.80, .615, .415)), cream=plain('dkplastic', (.05, .052, .056), .5), plastic=plain('plastic', (.020, .020, .021), .55, 0., Specular_IOR_Level=.4), grip=plain('grip', (.012, .012, .012), .75), glass=plain('glassm', (1, 1, 1), .02, 0, Transmission_Weight=1., IOR=1.45), amber=plain('amber', (.9, .30, .02), .15, 0, Transmission_Weight=.5), mirror=plain('mirror', (.9, .9, .9), .02, 1.), brass=metal('brass', (.62, .42, .18), .3, 0, .4), lamp=emit('lamp', (1., .93, .80), 26*lit), tail=emit('tail', (1., .03, .01), 5*lit), screen=emit('screen', (.55, .75, 1.), .9))
    m = M('seat'); v = m.obj(); m.bsdf(Base_Color=(.018, .017, .017), Roughness=m.ramp(m.noise(8, 6, .6, v), .3, .7, .50, .72), Normal=m.bump(m.n('TexVoronoi', Vector=v, Scale=420, feature='SMOOTH_F1').outputs[0], .0016)); mt['seat'] = m.m
    m = M('screenp'); m.surf(m.n('MixShader', Fac=m.ramp(m.n('LayerWeight', Blend=.35).outputs['Facing'], 0, 1, .10, .55), Shader=m.n('BsdfTransparent', Color=(.62, .60, .56)).outputs[0], Shader_001=m.n('BsdfGlossy', Roughness=.05).outputs[0]).outputs[0]); mt['shield'] = m.m
    B, F = [], []; bl, me, al, en, br, cr, pl = [mt[k] for k in ('black', 'metal', 'alu', 'engine', 'brown', 'cream', 'plastic')]
    ax_f, ax_r = (205, 705), (925, 722); wf = wheel(*ax_f, .377, .100, .292, mt, .160); wr = wheel(*ax_r, .345, .148, .240, mt, .135)
    # ---- steering group: forks, light, bars
    top, bot = np.array([395., 335.]), np.array([213., 700.]); at = lambda t, y: P(*(top+(bot-top)*t), y)
    for s in (-1, 1):
        y = s*.098; F += [cyl('leg', at(.02, y), at(.56, y), .0275, bl), cyl('collar', at(.545, y), at(.575, y), .031, en), cyl('slider', at(.56, y), at(.90, y), .0225, mt['black']), cyl('foot', at(.86, y), at(1.02, y), .026, bl), box('lug', (.055, .034, .075), at(1.0, y), en, .010, (0, .45, 0)), cyl('fcap', at(-.012, y), at(.022, y), .024, bl, 6)]
        F += [slab('guard', [(286, 588), (300, 604), (262, 690), (236, 708), (222, 692), (250, 640)], y+s*.030, y+s*.036, cr, .002)]
    for t in (.06, .27): c = at(t, 0); F += [box('clamp', (.062, .262, .034), c, en, .012, (0, .46, 0))]
    F += [cyl('stem', at(.02, 0), at(.30, 0), .024, bl)]
    hl = P(276, 388); K = [lathe('bowl', bevelprof([(0, -.090), (.045, -.086), (.078, -.050), (.090, -.012), (.092, .006), (.086, .010)], .006), pl, 96), lathe('bezel', bevelprof([(.080, .004), (.092, .004), (.092, .018), (.082, .020), (.080, .012)], .002), bl, 96), lathe('reflector', [(0, -.040), (.030, -.032), (.055, -.016), (.079, .006)], mt['silver'], 96), lathe('halo', bevelprof([(.060, .004), (.074, .006), (.074, .010), (.060, .009)], .001), mt['lamp'], 96), lathe('led', [(0, .004), (.026, .003), (.030, -.004)], mt['lamp'], 48), box('bar', (.12, .008, .006), (0, 0, .006), bl, .001), lathe('glass', [(0, .024), (.04, .022), (.070, .015), (.081, .008)], mt['shield'], 64)]
    e = parent(K, 'headlight'); e.location = hl; e.rotation_euler = (0, -math.pi/2-.10, 0); F += [e]
    F += [sheet('screen', [(322, 366), (300, 320), (330, 262), (356, 214)], [.085, .115, .120, .075], [.020, .032, .034, .022], mt['shield'], .003)]
    for s in (-1, 1): F += [tube('stay', path((330, 370, s*.05), (345, 300, s*.07), (350, 250, s*.075)), .005, bl, 10), slab('stayp', [(300, 330), (336, 296), (346, 330), (330, 372), (306, 372)], s*.088, s*.093, pl, .002)]
    F += [slab('cowl', [(290, 340), (330, 330), (380, 350), (372, 392), (318, 420), (296, 400)], -.070, .070, pl, .012)]
    c = P(372, 300); d = lathe('dash', bevelprof([(0, -.018), (.056, -.018), (.060, .004), (.054, .010), (.050, .006), (0, .006)], .003), pl, 64); d.location = c; d.rotation_euler = (0, .75, 0); d2 = lathe('dashs', [(0, .0085), (.049, .0085)], mt['screen'], 48); d2.location = c; d2.rotation_euler = (0, .75, 0); F += [d, d2]
    hb = [P(402, 318, 0), P(404, 312, .10), P(400, 292, .20), P(420, 290, .30), P(445, 294, .415)]; bar = np.concatenate([[p*[1, -1, 1] for p in hb[::-1]], hb[1:]]); F += [tube('bar', spline(bar, 160), .0115, bl, 18)]
    for s in (-1, 1):
        g0, g1 = P(427, 291, s*.315)*1., P(446, 294, s*.425)*1.; F += [cyl('grip', g0, g1, .0168, mt['grip'], 40, .004), cyl('end', g1, g1+(g1-g0)*.13, .0165, bl), cyl('pod', P(418, 290, s*.265), P(425, 291, s*.305), .022, pl), tube('lever', spline([P(408, 296, s*.27), P(396, 298, s*.32), P(404, 300, s*.37), P(420, 302, s*.425)], 40), np.linspace(.0062, .0042, 40), al, 12)]
        q = spline([P(446, 296, s*.440), P(408, 302, s*.440), P(380, 312, s*.385), P(376, 318, s*.300), P(392, 318, s*.245)], 60); u = np.linspace(-1, 1, 15); up = np.array([.10, 0, 1.]); wid = np.interp(np.linspace(0, 1, 60), [0, .25, .6, 1], [.012, .045, .050, .018]); V_ = q[:, None]+(up[None, None]*u[None, :, None]*wid[:, None, None])+np.array([.02, 0, 0])*(u[None, :, None]**2)
        o = mesh('hand', V_.reshape(-1, 3), gridfaces(15, 60), pl); k = o.modifiers.new('t', 'SOLIDIFY'); k.thickness = .006; bevel(o, .002, 2, 40); F += [o]
        F += [tube('mstem', path((426, 286, s*.27), (426, 250, s*.285), (438, 225, s*.33), n=30), .0058, bl, 12)]; o = lathe('mir', bevelprof([(0, .022), (.036, .018), (.054, .006), (.056, -.004), (.052, -.006), (.051, -.002), (0, -.002)], .003), pl, 64); g_ = lathe('mirg', [(0, -.0032), (.0505, -.0032)], mt['mirror'], 48); e = parent([o, g_], 'mirror'); e.location = P(452, 208, s*.36); e.rotation_euler = (0, -math.pi/2-.15, s*.10); F += [e]
        o = lathe('ind', bevelprof([(0, -.02), (.014, -.018), (.017, .010), (0, .016)], .004), mt['amber'], 32); o.location = P(334, 404, s*.125); o.rotation_euler = (0, -math.pi/2, 0); F += [o, tube('indst', [P(345, 402, s*.07), P(336, 404, s*.12)], .006, bl, 10)]
    F += [sheet('fender', [(394, 738), (385, 639), (328, 556), (238, 514), (168, 516)], [.055, .066, .070, .066, .045], [.030, .044, .048, .040, .020], pl, .004)]
    F += [sheet('beak', [(345, 428), (280, 434), (190, 450), (112, 480)], [.062, .080, .066, .022], [.012, .026, .024, .006], br, .010, 90, 41), sheet('beaku', [(345, 440), (280, 446), (200, 461), (150, 475)], [.05, .066, .052, .02], [.01, .02, .02, .006], pl, .006)]
    for s in (-1, 1): F += [slab('reflect', [(287, 600), (297, 604), (281, 646), (271, 642)], s*.134, s*.137, mt['amber'], .001, .004)]
    for s in (-1, 1): F += [slab('fstay', [(226, 560), (290, 565), (285, 640), (240, 702), (222, 690), (244, 630)], s*.062, s*.067, pl, .002)]
    F += [slab('caliper', [(262, 640), (302, 662), (296, 716), (262, 722), (250, 690)], -.108, -.058, bl, .008), tube('hose', path((380, 330, -.12), (352, 440, -.135), (300, 560, -.13), (282, 660, -.10)), .0045, pl, 10)]
    # ---- body
    def pinch(q): # the tank narrows at the knees
        x = q[:, 0]; k = smooth(X(520), X(640), x)*.0; q[:, 1] *= 1-k; return q
    B += [xloft('tank', [(398, 440, 6, 20, 30, 2.2), (408, 428, 40, 40, 58, 2.5), (440, 420, 58, 66, 80, 2.8), (490, 424, 64, 88, 88, 2.9), (545, 438, 60, 84, 80, 2.8), (600, 468, 50, 58, 56, 2.6), (640, 492, 28, 30, 40, 2.5), (662, 505, 10, 12, 26, 2.3)], br, 130, 110)]
    for s in (-1, 1): B += [xloft('wing', [(334, 440, 5, 6, 8, 2.4), (346, 436, 22, 22, 17, 2.6), (380, 432, 40, 44, 27, 2.8), (440, 436, 50, 74, 33, 2.9), (500, 450, 44, 72, 32, 2.8), (560, 474, 28, 44, 22, 2.6), (612, 494, 6, 10, 8, 2.4)], br, 110, 90, s*.122)]
    c = P(480, 362); o = lathe('cap', bevelprof([(0, .014), (.030, .014), (.040, .008), (.044, -.004), (.044, -.02)], .003), bl, 64); o.location = c; o.rotation_euler = (0, .10, 0); B += [o]; o = xloft('spine', [(405, 398, 4, 10, 18, 2.6), (430, 372, 6, 14, 26, 2.8), (480, 364, 6, 14, 30, 3), (540, 380, 6, 16, 28, 3), (590, 412, 6, 14, 22, 2.6)], pl); B += [o]
    for s in (-1, 1):
        y = lambda a, b: (s*a, s*b)
        B += [slab('plate0', [(356, 440), (456, 432), (466, 450), (440, 462), (372, 468)], *y(.206, .214), pl, .003, .012)]
        rail = path((318, 440, s*.10), (356, 424, s*.170), (430, 420, s*.212), (466, 446, s*.218), (474, 500, s*.216), (440, 552, s*.204), (398, 508, s*.198), (362, 452, s*.176), n=140); B += [tube('rail', rail, .0098, bl, 16)]
        for q in ((356, 424, .170), (440, 552, .204)): B += [cyl('rb', P(q[0], q[1], s*(q[2]-.05)), P(q[0], q[1], s*(q[2]+.012)), .010, me, 6)]
        B += [slab('panel', [(584, 536), (708, 516), (722, 532), (694, 562), (610, 570)], *y(.106, .128), br, .008, .02), slab('intake', [(640, 536), (690, 529), (682, 548), (648, 553)], *y(.1275, .1295), pl, .001, .006)]
        B += [slab('tailp', [(800, 482), (900, 462), (1042, 438), (1048, 452), (972, 480), (880, 498), (806, 512)], *y(.070, .100), br, .009, .02)]
        fr = [((398, 420, .040), (470, 520, .070), (560, 545, .085), (680, 610, .095), (706, 690, .098), (690, 748, .092)), ((400, 446, .036), (420, 560, .060), (432, 660, .070)), ((560, 545, .085), (610, 640, .095), (690, 700, .098)), ((660, 520, .080), (800, 540, .080), (930, 510, .070)), ((700, 640, .092), (780, 570, .084), (860, 526, .075))]
        for q in fr: B += [tube('frame', path(*[(a, b, s*c) for a, b, c in q]), .0135, bl, 16)]
        B += [tube('rack', path((800, 452, s*.075), (900, 446, s*.100), (1040, 432, s*.105), (1084, 424, s*.085), (1092, 424, s*.0), n=80), .0085, bl, 14), tube('rack2', path((905, 490, s*.075), (960, 462, s*.095), (1000, 438, s*.102)), .0075, bl, 12)]
        o = lathe('tind', bevelprof([(0, -.02), (.013, -.018), (.016, .010), (0, .016)], .004), mt['amber'], 32); o.location = P(1008, 512, s*.12); o.rotation_euler = (0, math.pi/2, 0); B += [o, tube('tst', [P(985, 510, s*.05), P(1005, 512, s*.115)], .006, bl, 10)]
        B += [slab('swing', [(690, 694), (720, 676), (900, 700), (955, 706), (958, 738), (900, 742), (720, 728)], *y(.088, .116), bl, .009, .012), box('adj', (.05, .03, .045), P(935, 722, s*.112), bl, .006), cyl('peg', P(708, 768, s*.10), P(708, 768, s*.215), .013, me, 24), slab('heel', [(690, 690), (742, 700), (735, 772), (700, 780), (684, 740)], *y(.118, .124), al, .002, .012)]
    for px in (930, 985, 1040): B += [tube('rackx', [P(px, 443-(px-930)*.1, -.10), P(px, 443-(px-930)*.1, .10)], .007, bl, 12)]
    B += [xloft('seat', [(610, 490, 10, 10, 34, 2.4), (640, 482, 24, 22, 58, 2.6), (700, 484, 22, 26, 76, 2.8), (760, 478, 26, 26, 72, 2.8), (786, 470, 34, 26, 62, 2.8)], mt['seat']), xloft('pillion', [(782, 470, 30, 20, 56, 2.8), (800, 456, 26, 26, 64, 3), (860, 452, 24, 24, 62, 3), (920, 454, 16, 20, 50, 2.8), (940, 458, 6, 10, 36, 2.4)], mt['seat'])]
    B += [slab('plate', [(960, 530), (1012, 526), (1030, 594), (1012, 598)], -.060, .060, pl, .004), box('tail', (.02, .11, .03), P(1022, 500), mt['tail'], .006), slab('tailc', [(930, 486), (1015, 482), (1026, 512), (960, 528)], -.062, .062, pl, .01), sheet('rfender', [(780, 640), (840, 570), (930, 545), (1000, 560)], [.075, .078, .078, .07], [.02, .03, .03, .02], pl)]
    # ---- engine
    B += [xloft('case', [(462, 690, 20, 20, 50, 3), (480, 690, 48, 44, 78, 3.4), (540, 690, 60, 52, 84, 3.6), (610, 696, 54, 46, 78, 3.4), (670, 700, 38, 34, 62, 3), (690, 702, 16, 16, 40, 2.6)], en)]
    a0, a1 = P(522, 640), P(498, 540); d = (a1-a0); 
    for i in range(9): o = box('fin', (.128-.0*i, .150, .0065), a0+d*(i+.5)/11, en, .0025, (0, -.23, 0), 2); B += [o]
    B += [box('barrel', (.106, .126, .20), (a0+a1)/2, en, .012, (0, -.23, 0)), box('head', (.140, .164, .068), P(494, 530), en, .016, (0, -.23, 0)), box('cover', (.118, .140, .034), P(488, 506), bl, .012, (0, -.23, 0))]
    for i in range(6): B += [cyl('hb', P(494+(i % 3-1)*26, 536-(i % 3-1)*6, -.080), P(494+(i % 3-1)*26, 536-(i % 3-1)*6, -.090), .0055, me, 6)]
    for (px, py, r, y) in ((548, 700, .100, .158), (634, 672, .054, .150), (470, 716, .040, .150)):
        B += [disc('covr', [(r*1.03, -.06), (r*1.03, 0), (r*.93, .012), (r*.80, .013), (r*.76, .022), (r*.44, .027), (r*.40, .020), (0, .020)], px, py, y, en, 96, True)]
        for i in range(10): g = i/10*2*np.pi; c = np.array([X(px)+r*.95*math.cos(g), y+.004, Z(py)+r*.95*math.sin(g)]); B += [cyl('cbr', c, c+[0, .012, 0], .0056, me, 6, .001)]
    B += [slab('side', [(470, 640), (560, 612), (650, 628), (690, 672), (676, 724), (600, 758), (486, 752), (456, 704)], .02, .152, en, .014, .03), slab('gear', [(600, 616), (676, 596), (712, 640), (700, 690), (640, 700)], .02, .140, en, .010, .02), slab('camc', [(470, 500), (520, 488), (548, 560), (500, 578)], .076, .098, bl, .008, .012)]
    for (px, py, r, y) in ((552, 698, .088, -.172), (628, 690, .052, -.158)):
        B += [disc('cov', [(r*1.0, -.05), (r, 0), (r*.90, .010), (r*.74, .012), (r*.70, .020), (r*.40, .024), (r*.36, .018), (0, .018)], px, py, y, en)]
        for i in range(9): g = i/9*2*np.pi; c = np.array([X(px)+r*.90*math.cos(g), y-.006, Z(py)+r*.90*math.sin(g)]); B += [cyl('cb', c, c-[0, .010, 0], .0052, me, 6, .001)]
    B += [slab('bash', [(412, 690), (438, 688), (452, 728), (560, 738), (572, 752), (556, 776), (452, 770), (418, 740)], -.135, .135, al, .012, .02)]
    for px in (470, 500, 530): B += [slab('slot', [(px, 742), (px+18, 744), (px+12, 760), (px-6, 758)], -.1362, .1362, bl, .001, .004)]
    B += [box('rad', (.046, .30, .20), P(396, 592), bl, .006, (0, .24, 0))]
    for i in range(20): B += [box('rf', (.052, .27, .0022), P(396, 592)+np.array([math.sin(.24)*(i-9.5)*.0092, 0, (i-9.5)*.0092]), en, 0, (0, .24, 0))]
    B += [tube('coolant', path((410, 560, -.12), (450, 600, -.125), (470, 640, -.11), (500, 660, -.10)), .013, pl, 16), tube('cable', path((400, 420, -.06), (450, 500, -.10), (560, 520, -.115), (600, 620, -.12)), .0042, pl, 10), tube('cable2', path((640, 560, -.10), (600, 600, -.11), (580, 640, -.13)), .005, pl, 10)]
    ex = path((468, 560, .03), (436, 600, .05), (440, 690, .09), (476, 748, .12), (590, 762, .135), (690, 742, .155), (770, 722, .180), (800, 706, .188), n=160); B += [tube('header', ex, .021, metal('heat', (.50, .41, .32), .26, 0, .5), 24)]
    can = metal('can', (.62, .61, .59), .36, 0, 1.2); q0, q1 = P(792, 711, .187), P(948, 622, .200); u_ = (q1-q0)/np.linalg.norm(q1-q0)
    B += [cyl('can', q0+u_*.03, q1, .060, can, 72, .010, .066), cyl('cone', q0-u_*.03, q0+u_*.035, .026, can, 64, .004, .060), cyl('band', q0+u_*.05, q0+u_*.066, .0635, can, 64, .002), cyl('canend', q1, q1+u_*.02, .067, bl, 64, .006), cyl('tip', q1+u_*.018, q1+u_*.05, .022, bl, 32), slab('hshield', [(812, 676), (905, 622), (915, 640), (826, 694)], .252, .256, bl, .001, .01)]
    B += [spring('coil', P(690, 640), P(742, 560), .034, .0065, 7, mt['cream']), cyl('damper', P(684, 650), P(748, 550), .018, me)]
    c1, c2 = np.array([628., 706.]), np.array([925., 722.])     # chain runs on the left with its sprocket
    for sg, rr in ((-1, 1), (1, 1)): B += [tube('chain', [P(628, 706+sg*13, -.093), P(925, 722+sg*46, -.093)], .0062, me, 8)]
    a = np.linspace(0, 2*np.pi, 42*6, endpoint=False); rs = .098+.0045*np.sign(np.sin(a*42)); 
    B += [tube('stand', path((600, 770, -.13), (585, 820, -.20), (570, 878, -.27), n=20), .010, bl, 12), box('sfoot', (.05, .035, .010), P(568, 884, -.275), bl, .003), tube('shift', path((690, 760, -.13), (650, 772, -.150), (626, 764, -.150), n=30), .0055, me, 10), cyl('stip', P(626, 764, -.145), P(626, 764, -.175), .008, pl)]
    steer = parent(F, 'steer'); body = parent(B, 'bodyb'); root = parent([steer, body, wf, wr], 'bike'); return root, steer, wf, wr
if __name__ == '__main__':
    sc = reset(); g, st, wf, wr = bike(); flat((.10, .11, .13), 1); area((-2.2, 2.6, 2.4), (0, 0, .6), 1.4, 130, (1, .94, .86), 3); area((-2.2, -2.6, 2.4), (0, 0, .6), 1.4, 130, (1, .94, .86), 3); area((2.4, -1.2, 1.6), (0, 0, .6), 1, 60, (.7, .82, 1), 3); area((0, 2.4, 2.2), (0, 0, .7), 2, 90, (.8, .9, 1))
    mesh('fl', [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)], plain('f', (.12, .12, .12), .6))
    cam = Cam([(0, (.4, 5., .95), (.02, 0, .62), 55, None, 11), (.5, (-3.0, 3.0, .9), (-.05, 0, .62), 55, None, 11), (1, (-1.6, 1.7, 1.0), (-.35, 0, .75), 45, None, 11)] or [(0, (0, -4.6, .85), (0, 0, .68), 50, None, 11), (.5, (-2.9, -2.7, .8), (-.05, 0, .66), 50, None, 11), (1, (-1.6, -1.3, .9), (-.45, 0, .75), 45, None, 11)]); render('bike', 3, cam.at)
