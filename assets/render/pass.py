"""World 1: the cream Himalayan at a mountain pass. The camera walks all the way round it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from bike import bike
sc = reset(); g = np.random.default_rng(4); T = opt('tall')
el, az = (3.2, 62) if NIGHT else (27, 28)
if NIGHT:
    sky(-3.5, 62, 1.3, False, 1.2, lambda m, c: stars(m, c, .05)); sun(sundir(34, -60), .55, (.55, .70, 1.), 1.2)
    hz = (.030, .038, .070); hz2 = (.05, .05, .085)
else:
    sky(el, az, .105, True, 1.6, lambda m, c: clouds(m, c, (7.5, 7.4, 7.2), .52, .78, .75)); hz = (.50, .60, .74); hz2 = (.60, .67, .77)
sr = snowrock('far', hz, 90, 1700, .035, .47, .16, rock=(.10, .098, .10), top=.90, crack=0.); 
base = range_(620, 165, 31, sr, (0, -470, -34), 1100, 9, .15)
for x, y, r_, s in ((-520, -120, 1.9, 1.), (-330, 420, 2.7, 1.1), (300, 470, .3, .95), (560, 40, 1.4, 1.05)): put(base, (x*1.1, y*1.1, -34), (0, 0, r_), (s, s, s*g.uniform(.8, 1.05)))
mesh('plain', [(-3000, -3000, -40), (3000, -3000, -40), (3000, 3000, -40), (-3000, 3000, -40)], [(0, 1, 2, 3)], sr)
# the road: packed grit, wheel tracks and loose stones
m = M('grit'); v = m.obj(); xy = m.n('SeparateXYZ', Vector=v); big = m.noise(.7, 8, .62, v); fi = m.noise(26, 6, .7, v); vo = m.n('TexVoronoi', Vector=v, Scale=34); st = m.ramp(vo.outputs['Distance'], .42, .18); sel = m.ramp(m.n('SeparateColor', Color=vo.outputs['Color']).outputs[0], .45, .6); st = m.math('MULTIPLY', st, sel)
c = m.mix(m.ramp(big, .32, .7), (.165, .145, .125), (.30, .272, .24)); c = m.mix(m.math('MULTIPLY', st, .4), c, (.25, .24, .23)); c = m.mix(m.ramp(fi, .45, .8, 0, .3), c, (.12, .11, .10))
m.surf(hazed(m, m.bsdf(Base_Color=c, Roughness=.92, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', fi, .35), m.math('ADD', m.math('MULTIPLY', st, .45), m.math('MULTIPLY', big, .8))), .035)).p.outputs[0], hz, 90, 1500, .86))
N = 900; t = np.linspace(-60, 60, N); XX, YY = np.meshgrid(t, t); w = np.abs(YY+1.2*np.sin(XX*.06)); road = smooth(3.2, 6.5, w); H = road*(.55*fbm(XX*.16, YY*.16, 7, 3)+.12*fbm(XX*.9, YY*.9, 5, 8))+.012*fbm(XX*1.7, YY*1.7, 4, 5)-.012*smooth(.5, .1, np.abs(w-1.0)); H -= H[N//2, N//2]
H -= .035*np.clip(np.hypot(XX, YY)-22, 0, None)**1.35; terrain('road', 120, H, m.m)
hgt = lambda x, y: H[np.clip(((y+60)/120*(N-1)).astype(int), 0, N-1), np.clip(((x+60)/120*(N-1)).astype(int), 0, N-1)]
m2 = M('stone'); v = m2.obj(); n = m2.noise(3, 8, .65, v); rm = m2.bsdf(Base_Color=m2.mix(m2.ramp(n, .3, .7), (.115, .108, .10), (.27, .255, .235)), Roughness=.88, Normal=m2.bump(n, .09)).m
R = [rock(i, rm, 1., 4 if i < 5 else 3) for i in range(9)]
for o in R: o.location = (0, 0, -90)
n = 5200; X_ = g.normal(0, 9, n); Y_ = g.normal(0, 7, n); S_ = .006+.022*g.pareto(3., n)
off = np.abs(Y_) > 3.4; S_[off] *= 3.4; S_ = np.clip(S_, 0, .55); near = (np.abs(Y_) < .55) & (np.abs(X_) < 1.4); S_[near] = np.minimum(S_[near], .014); Z_ = hgt(X_, Y_)
for i in range(n): put(R[g.integers(9)], (X_[i], Y_[i], Z_[i]+S_[i]*.18), (g.uniform(-.4, .4), g.uniform(-.4, .4), g.uniform(0, 6.3)), S_[i])
for x, y, s in ((-7, -5.5, 1.1), (-9.5, -4.6, .7), (6.5, -6.4, 1.3), (9, 5.8, .9), (-6, 6.6, .8), (4, 7.5, .6)): put(R[int(abs(x)) % 5], (x, y, float(hgt(np.array([x]), np.array([y]))[0])+s*.2), (0, 0, x), s)
P = plain('pole', (.32, .31, .30), .5, .6)
for a, b in (((-9, -6.5), (1.5, -8.5)), ((1.5, -8.5), (12, -6.2))):
    flags((*a, 4.0), (*b, 4.0), .9, 17, .42, int(abs(a[0])), .3)
for x, y in ((-9, -6.5), (1.5, -8.5), (12, -6.2)): cyl_ = lathe('pole', [(.035, -1), (.03, 4.1), (0, 4.12)], P, 16); cyl_.location = (x, y, 0)
rig, st_, wf, wr = bike(1.6 if NIGHT else .5); st_.rotation_euler = (0, 0, 0)
if NIGHT:
    l = bpy.data.lights.new('beam', 'SPOT'); l.energy = 900; l.color = (1, .92, .78); l.spot_size = math.radians(58); l.spot_blend = .7; l.shadow_soft_size = .06; o = bpy.data.objects.new('beam', l); bpy.context.collection.objects.link(o); o.location = (-.78, 0, 1.04); aim(o, (-7, 0, -.1))
    area((3.5, 4.5, 3.2), (0, 0, .7), 2.6, 210, (.72, .82, 1.)); area((2, -5, 3.4), (0, 0, .7), 2.4, 170, (.70, .80, 1.)); area((-3, 5, 1.4), (0, 0, .7), 1.5, 80, (1, .80, .62))
else: area((-1, 6, 3), (0, 0, .6), 4, 160, (1, .97, .92)); area((-3, -7, 3.6), (0, 0, .6), 4, 420, (.95, .97, 1.))
K = [(0, (-3.5, 3.3, .78), (-.05, 0, .72), 44, None, 5.6), (.20, (.15, 4.9, .82), (0, 0, .70), 48, None, 5.6), (.40, (-1.35, 2.15, 1.18), (-.38, .1, .86), 46, None, 4), (.60, (3.1, 2.6, 1.35), (.1, 0, .70), 44, None, 5), (.80, (3.4, -3.2, .70), (0, 0, .72), 44, None, 5.6), (1, (-7.5, -8.2, 2.1), (.3, 1, 1.5), 34, 11., 8)]
KT = [(a, tuple(np.array(p)*[1.22, 1.22, 1.05]), l, 40, None, fs) for a, p, l, f, _, fs in K[:-1]]+[(1, (-7.5, -8.2, 2.1), (.3, 1, 1.5), 32, 11., 8)]
cam = Cam(K, KT); shift(0, .16) if T else shift(-.17, .02)
sc.view_settings.exposure = .35 if NIGHT else 0
render('pass', 72, cam.at)
