"""The rider's armour, our own: a mountain rider's helm with one wide visor, chevron plates, layered shoulders and a spine of light. It comes apart and closes again."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R_ = math.radians
def sp(x, p): return np.sign(x)*np.abs(x)**p
def helm(a, f):
    """a: angle round the head from the front, f: height angle in radians"""
    c, s = np.cos(f), np.sin(f); front = np.clip(np.cos(a), 0, 1); low = np.exp(-((f+.62)/.36)**2)
    r = np.abs(c)**.72; x = .43*r*sp(np.sin(a), .92)*(1-.10*low); y = -(.50+.03*(np.cos(a) < 0))*r*sp(np.cos(a), .92)-.17*low*front**2.2-.03*np.exp(-((f-.55)/.3)**2)*front
    return np.stack([x, y, .30+.58*s-.05*low*front], -1)
ZK = np.array([-2.0, -1.78, -1.55, -1.25, -1.0, -.75, -.52, -.38, -.27, -.16, -.02]); WK = np.array([.64, .63, .60, .70, .84, .90, .86, .72, .46, .31, .25]); DK = np.array([.42, .41, .39, .44, .53, .57, .52, .44, .35, .28, .25])
def chest(a, z):
    w, d = np.interp(z, ZK, WK), np.interp(z, ZK, DK); k = .82
    for _ in range(3): w = (w+np.interp(z-.05, ZK, WK)+np.interp(z+.05, ZK, WK))/3; d = (d+np.interp(z-.05, ZK, DK)+np.interp(z+.05, ZK, DK))/3
    keel = .055*np.exp(-(a/.20)**2)*smooth(-1.7, -1.1, z)*smooth(-.30, -.5, z)                       # a keel runs down the front, like a ship's bow
    return np.stack([w*sp(np.sin(a), k), -d*sp(np.cos(a), k)-keel, z], -1)
def shoulder(a, f):
    r = np.cos(f)**.8; return np.stack([.98+.30*r*np.sin(a), -.34*r*np.cos(a), -.62+.33*np.sin(f)], -1)
def arm(a, z):
    r = np.interp(z, [-1.75, -1.45, -1.1, -.7], [.165, .195, .215, .20]); return np.stack([1.06+.06*(z+.7)*-1*.5+r*np.sin(a), -r*np.cos(a), z], -1)

def panel(name, f, u, v, mat, lift=.0, th=.026, n=(90, 60), mirror=False, bev=.008, cut=None):
    """A plate cut from surface f. u = (left(t), right(t)), v = (bottom(s), top(s)); s runs -1..1 and t runs 0..1."""
    F_ = lambda q: q if callable(q) else (lambda x: 0*x+q)
    S_, T = np.meshgrid(np.linspace(-1, 1, n[0]), np.linspace(0, 1, n[1])); V = F_(v[0])(S_)*(1-T)+F_(v[1])(S_)*T; U = F_(u[0])(T)*(1-(S_+1)/2)+F_(u[1])(T)*(S_+1)/2
    P = f(U, V); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1)[..., None]+1e-9
    if np.sum(N*(P-P.mean((0, 1))*[1, 0, 1])) < 0 and False: N = -N
    e = np.minimum(np.minimum(1+S_, 1-S_)*n[0]/14., np.minimum(T, 1-T)*n[1]/7.); roll = -.012*(1-np.clip(e, 0, 1))**2          # edges roll inwards
    P = P+N*(lift+roll)[..., None]
    if cut is not None: P = P+N*cut(S_, T)[..., None]
    if mirror: P = P*[-1, 1, 1]
    c = P.mean((0, 1)); F = gridfaces(*n); F = np.asarray(F)[:, ::-1] if mirror else F
    o = mesh(name, (P-c).reshape(-1, 3), F, mat); o.location = c; q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = th; q.offset = -1; bevel(o, bev, 3, 35); return o
def pair(*a, **k): return [panel(*a, **k), panel(*a, **k, mirror=True)]
def strip(name, f, a, v, lift, r, mat, mirror=False):
    """A line of light that follows the surface"""
    P = f(np.asarray(a, float), np.asarray(v, float)); Q = P-P.mean(0)*[0, 0, 0]; d = P*[1, 1, 0]; d /= np.linalg.norm(d, axis=1)[:, None]; P = P+d*lift
    if mirror: P = P*[-1, 1, 1]
    c = P.mean(0); o = tube(name, P-c, r, mat, 10); o.location = c; return o

class Armour:
    def __init__(s, power=1.):
        st = metal('steel', (.60, .63, .67), .20, .010, .22, (.90, .92, .95), .15, .30); bl = metal('storm', (.018, .070, .190), .22, .010, .18, (.60, .66, .74), .7, .55); dk = metal('dark', (.040, .044, .052), .40, .008, .4, (.30, .32, .35)); gl = plain('visor', (.004, .007, .012), .035, .0, Coat_Weight=1., Coat_Roughness=.02, Specular_IOR_Level=.9)
        li = emit('light', (.36, .74, 1.), 9*power); s.mt = dict(steel=st, storm=bl, dark=dk); s.parts = []
        def add(k, o, q, d, spin=.28):
            for x in (o if isinstance(o, list) else [o]): s.parts.append((k, x, q, d, spin))
        # ---- helm
        side = lambda t: .55+.12*np.sin(t*np.pi)
        add('face', panel('visor', helm, (lambda t: -(1.30-.16*np.abs(t-.35)), lambda t: 1.30-.16*np.abs(t-.35)), (lambda x: -.17+.16*np.abs(x)**2.4, lambda x: .50-.20*np.abs(x)**2.4), gl, .012, .018, (160, 60)), 0, (0, -1, .28, 1.05), 0)
        x = np.linspace(-1, 1, 120); add('scan', strip('scan', helm, x*1.12, -.115+.16*np.abs(x)**2.4, .030, .0075, li), 0, (0, -1, .28, 1.05), 0)
        add('crown', pair('crown', helm, (.115, lambda t: 1.52-.1*t), (lambda x: .55-.20*np.abs((x+1)/2)**2.2, 1.44), bl, .008, .028, (90, 80), cut=lambda S, T: -.010*np.exp(-((S-.1-.5*T)/.045)**2)*(T < .9)), 0, (1, -.15, .85, .72))
        th = np.linspace(.50, np.pi+.35, 90); q = np.linspace(-1, 1, 15); TH, QQ = np.meshgrid(th, q); A = np.where(TH < np.pi/2, 0, np.pi); f = np.where(TH < np.pi/2, TH, np.pi-TH); base = helm(A*1., f); base[..., 0] = .098*QQ
        out = base-np.array([0, .04, .28]); out[..., 0] = 0; out /= np.linalg.norm(out, axis=-1)[..., None]; hgt = (.055*(1-np.abs(QQ)**1.6)+.006)*np.clip((TH-.5)/.35, .15, 1)*np.clip((np.pi+.35-TH)/.5, .15, 1); P = base+out*hgt[..., None]; c = P.mean((0, 1)); o = mesh('crest', (P-c).reshape(-1, 3), np.asarray(gridfaces(90, 15))[:, ::-1], st); o.location = c; m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .03; bevel(o, .006, 3, 35); add('crest', o, 0, (0, .5, .95, 1.0), .1)
        add('jaw', panel('chin', helm, (-.80, .80), (lambda x: -.98+.06*x*x, lambda x: -.235+.15*np.abs(x)**2.4), st, .012, .03, (120, 70), cut=lambda S, T: -.020*np.exp(-((np.abs(S)-.42)/.05)**2)*((T > .2) & (T < .75))), 0, (0, -.8, -.45, .60), .1)
        for i in range(4): add('jaw', panel('vent', helm, (-.20+.022*i, .20-.022*i), (-.40-.125*i, -.335-.125*i), dk, .030, .02, (40, 12), bev=.004), 0, (0, -.8, -.45, .60+.05*i), 0)
        add('side', pair('cheek', helm, (.835, 2.05), (-.98, lambda x: -.055+.22*np.clip((x+1)/2, 0, 1)), bl, .004, .028, (90, 70), cut=lambda S, T: -.009*np.exp(-((T-.5-.22*S)/.035)**2)), 0, (1, -.1, -.15, .66))
        add('back', pair('nape', helm, (1.56, 3.06), (.22, 1.40), st, .004, .028, (90, 80)), 0, (.7, 1, .3, .62)); add('back', panel('napelow', helm, (2.09, 2*np.pi-2.09), (-.98, .17), st, .004, .028, (120, 60)), 0, (0, 1, -.1, .55))
        for sx in (-1, 1):                                                    # the visor turns on two knurled hinges
            p = helm(np.array(sx*1.42), np.array(.12))
            for k, (pr, mt_, d) in enumerate((([(0, .0), (.100, .0), (.108, .012), (.108, .030), (.094, .040), (0, .040)], st, .62), ([(.030, .040), (.074, .040), (.078, .052), (.070, .062), (.030, .062)], dk, .82), ([(0, .040), (.024, .040), (.024, .072), (0, .072)], li, .96))):
                o = lathe('hinge', bevelprof(pr, .003), mt_, 72); o.rotation_euler = (0, sx*math.pi/2, 0); o.location = p; add('ear%d' % k, o, 0, (sx, 0, 0, d), 0)
        a, f = np.meshgrid(np.linspace(-np.pi, np.pi, 160), np.linspace(-1.0, 1.5, 90)); P = (helm(a, f)-[0, 0, .3])*.90+[0, .0, .3]; add('liner', mesh('liner', P.reshape(-1, 3), gridfaces(160, 90), dk), 0, (0, 0, 0, 0), 0)
        # ---- gorget, chest and waist
        for i, (z0, z1, k, mt_) in enumerate(((-.235, -.075, 1.06, st), (-.375, -.205, 1.0, bl))): add('collar', pair('gorget', lambda a, z, k=k: chest(a, z)*[k, k, 1], (.02, 3.10), (lambda x, z0=z0: z0-.05*np.cos(np.clip((x+1)/2, 0, 1)*np.pi/2)**6, z1), mt_, .022-.008*i, .024, (120, 26)), 1, (.6, -.5, .7, .42+.14*i))
        for i in range(5):                                                    # chevrons overlap downwards, each split at the keel by the light
            z1 = -.325-.20*i; z0 = z1-.22; wd = 1.18-.05*i; dip = .17
            add('pec' if i < 3 else 'rib', pair('chevron%d' % i, chest, (.062+.0*i, wd), (lambda x, z0=z0: z0-dip*(1-(x+1)/2)**1.25, lambda x, z1=z1: z1-dip*(1-(x+1)/2)**1.25), (bl, st)[i % 2], .040-.005*i, .026, (110, 30), cut=lambda S, T: -.006*np.exp(-((T-.30)/.05)**2)), 1, (.75, -1, .35-.24*i, .62+.05*i))
            z = np.linspace(z0-dip*.96+.035, z1-dip*.96-.02, 10); o = tube('spine', np.stack([0*z, chest(0*z, z)[:, 1]-.012, z], 1)-[0, 0, z.mean()], .021, li, 14); o.location = (0, 0, z.mean()); add('core', o, 1, (0, 0, 0, 0), 0)
        for i in range(3): z1 = -1.41-.155*i; add('ab%d' % i, panel('band', chest, (-1.28, 1.28), (lambda x, z=z1: z-.185-.05*np.cos(x*np.pi/2), lambda x, z=z1: z-.05*np.cos(x*np.pi/2)), (st, bl, st)[i], .016-.004*i, .024, (160, 22)), 1, (0, -1, -.45-.12*i, .55+.10*i), .12)
        add('side', pair('flank', chest, (1.23, 1.82), (-1.36, -.50), st, .010, .026, (50, 90), cut=lambda S, T: -.008*np.exp(-((((T*6) % 1)-.5)/.10)**2)*(np.abs(S) < .7)), 1, (1, 0, -.05, .50))
        add('backp', pair('back', chest, (1.86, 3.08), (-1.22, -.40), bl, .010, .028, (90, 80)), 1, (.6, 1, 0, .50)); add('backp', pair('backlow', chest, (1.36, 3.08), (-1.95, -1.27), st, .006, .026, (90, 60)), 1, (.6, 1, -.4, .45))
        # ---- shoulders: four plates that overlap like slates
        def slate(i):
            def g(a, f):
                t = np.clip((1.35-f)/1.9, 0, 1); r = .40*np.sin(np.clip(t*1.25, 0, 1)*np.pi/2)**.75+.035*i; fl = .030*np.clip((t-(.40+.17*i))/.17, 0, 1)**2
                return np.stack([.90+(r*1.02+fl)*np.sin(a)+.10*t, -(r*.98+fl)*np.cos(a), -.33-.62*t**1.35-.012*i+.10*(np.sin(a) < 0)*0], -1)
            return g
        for i, (f0, f1) in enumerate(((.42, 1.33), (.12, .56), (-.18, .26), (-.50, -.04))):
            add('pad%d' % i, pair('slate', slate(i), (-.62, 3.76), (f0, f1), (bl, st, bl, st)[i], .010, .026, (130, 50 if i == 0 else 26), cut=lambda S, T: -.007*np.exp(-((T-.22)/.05)**2)), 1, (.85+.05*i, -.22, .85-.36*i, .60+.14*i), .22)
        for i in range(3): z1 = -.96-.235*i; add('arm%d' % i, pair('vambrace', arm, (-2.9, 2.9), (z1-.245, z1), (st, bl, st)[i], .014-.004*i, .022, (120, 26)), 1, (1, (-.6, .4, -.3)[i], -.25-.22*i, .52+.08*i), .25)
        # ---- what is inside
        a, z = np.meshgrid(np.linspace(-np.pi, np.pi, 220), np.linspace(-1.97, -.05, 220)); P = chest(a, z); rib = (((z*100) % 8) < 2.2)[..., None]; P = P*np.where(rib, [.845, .845, 1], [.885, .885, 1]); add('under', mesh('under', P.reshape(-1, 3), gridfaces(220, 220), dk), 1, (0, 0, 0, 0), 0)
        for sx in (-1, 1):
            z = np.linspace(-1.78, -.70, 40); P = arm(0*z, z)*[1, 0, 1]*[sx, 1, 1]; o = lathe('limb', [(.150+.012*(i % 2), -1.78+i*.027) for i in range(41)], dk, 64); o.location = (sx*1.075, 0, 0); add('under', o, 1, (0, 0, 0, 0), 0)
            for j in range(4): zz = np.linspace(-1.75, -.45, 80); aa = sx*(.34+.24*j)+.10*np.sin(zz*5+j*1.7); add('under', tube('line', chest(aa, zz)*[.905, .905, 1], .010 if j % 2 else .014, li if j == 1 else st, 10), 1, (0, 0, 0, 0), 0)
        s.head = parent([o for _, o, q, *_ in s.parts if q == 0], 'head'); s.head.location.z = .015; s.body = parent([o for _, o, q, *_ in s.parts if q == 1], 'body'); s.root = parent([s.head, s.body], 'armour'); r = np.random.default_rng(4); s.rest = []
        for k, o, q, (x, y, z, d), w in s.parts:
            sx = np.sign(o.location.x) if abs(o.location.x) > .02 and not k.startswith('ear') else 1; v = np.array([x*sx, y, z], float); L = np.linalg.norm(v); s.rest.append((o.location.copy(), o.rotation_euler.copy(), v/L*d if L and d else v*0, r.uniform(-1, 1, 3)*w))
        s.bits = []
        for i in range(90):
            k = r.uniform(.6, 1.3); o = lathe('bit', bevelprof([(0, 0), (.016, 0), (.016, .010), (.007, .010), (.007, .045), (0, .045)] if i % 3 else [(.009, 0), (.020, 0), (.020, .005), (.009, .005)], .0015), (st, bl, dk)[i % 3], 24); o.scale = (k,)*3; o.parent = s.root
            d_ = r.normal(0, 1, 3)*[1, 1, .8]; d_ /= np.linalg.norm(d_); s.bits.append((o, np.array([0, 0, r.uniform(-1.2, .5)]), d_*r.uniform(.9, 2.3), r.uniform(-3, 3, 3)))
    def explode(s, e):
        for (k, o, q, *_), (p, r0, v, w) in zip(s.parts, s.rest):
            lag = (0 if q == 0 else .10)+{'face': 0, 'scan': 0, 'jaw': .05}.get(k, .08); a = float(np.clip((e-lag)/(1-lag), 0, 1)); a = a*a*(3-2*a); o.location = Vector(p)+Vector(v*a); o.rotation_euler = Euler([r0[i]+w[i]*a for i in range(3)])
        a = float(np.clip((e-.12)/.88, 0, 1)); a = a*a*(3-2*a)
        for o, p, v, w in s.bits: o.location = p+v*a; o.rotation_euler = w*(1+a); o.hide_render = a < .16
