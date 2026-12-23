"""The pass. The bike is parked on a gravel road with the hammer strapped to its rack."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land import *
from bike import bike
from maul import maul
sc = reset(); r = np.random.default_rng(5)
haze = (.040, .055, .090) if NIGHT else (.62, .73, .88)
g, steer, wf, wr = bike(1. if NIGHT else .35); g.rotation_euler = (math.radians(-6), 0, 0); g.location = (0, 0, -.004); steer.location = (0, 0, 0)
h = maul(); h.scale = (.150,)*3; h.location = (.98, .0, 1.075); h.rotation_euler = (0, 0, math.radians(8)); h.parent = g
st = plain('strap', (.045, .030, .018), .7)
for x in (-.085, .085):
    q = np.array([[.98+x, -.115, .955], [.98+x, -.108, 1.165], [.98+x, 0, 1.172], [.98+x, .108, 1.165], [.98+x, .115, .955]]); o = tube('st', spline(q, 60), .007, st, 8); o.parent = g
# road: packed gravel, two wheel tracks, loose stones and old snow at the edges
n = 1100; t = np.linspace(-1, 1, n); t = np.sign(t)*np.abs(t)**1.7*26; Xg, Yg = np.meshgrid(t, t); c = .9*np.sin(Xg*.10); d = np.abs(Yg-c)
H = fbm(Xg*.35, Yg*.35, 5, 4)*.10+fbm(Xg*3, Yg*3, 5, 8, .6)*.012-.020*np.exp(-((d-.62)/.22)**2)+.004*np.sin(Xg*9)*np.exp(-((d-.62)/.2)**2)
bank = smooth(1.9, 5.5, d); H = H*(.35+.65*smooth(.8, 2.4, d))+bank*(ridged(Xg*.12+2, Yg*.12+7, 7, 13, .5)*.95-.45)*np.where(Yg > 0, 1.1, .35)
H -= H[n//2-12:n//2+12, n//2-60:n//2+60].mean()+.012; flat_ = np.exp(-(Xg/1.6)**4-(Yg/.7)**4); H = H*(1-.85*flat_)
m = M('road'); v = m.obj(); a = m.noise(1.4, 9, .66, v); f = m.noise(46, 7, .75, v); vo = m.n('TexVoronoi', Vector=v, Scale=38).outputs['Distance']; wet = m.ramp(m.noise(.55, 5, .6, v), .50, .62)
col = m.mix(m.ramp(a, .3, .7), (.150, .118, .088), (.072, .060, .050)); col = m.mix(m.ramp(f, .4, .75, 0, .6), col, (.24, .205, .165)); col = m.mix(m.math('MULTIPLY', wet, .6), col, (.030, .026, .022))
hh = m.math('ADD', m.math('MULTIPLY', f, .7), m.math('MULTIPLY', vo, -.9)); rn = m.bump(hh, .022)
up = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Normal']).outputs[2]; dm = m.n('SeparateXYZ', Vector=v); yy = m.math('ABSOLUTE', dm.outputs[1]); sk = m.ramp(m.math('ADD', m.math('MULTIPLY', m.math('SUBTRACT', m.noise(.8, 9, .62, v), .5), 5.), m.math('ADD', yy, m.math('MULTIPLY', m.math('SUBTRACT', up, .9), 3.))), 2.3, 2.75)
R = m.n('BsdfPrincipled', Normal=rn); m.set(R, 'Base Color', col); m.set(R, 'Roughness', m.math('SUBTRACT', .9, m.math('MULTIPLY', wet, .55)))
Sn = m.n('BsdfPrincipled', Roughness=.55, Normal=m.bump(m.noise(20, 6, .65, v), .03)); m.set(Sn, 'Base Color', (.80, .83, .88)); m.set(Sn, 'Subsurface Weight', .25); m.set(Sn, 'Subsurface Scale', .06)
m.surf(hazed(m, m.n('MixShader', Fac=sk, Shader=R.outputs[0], Shader_001=Sn.outputs[0]).outputs[0], haze, 30, 700, .7)); mesh('road', np.stack([Xg, Yg, H], -1).reshape(-1, 3), gridfaces(n, n), m.m)
hz = lambda x, y: H[np.searchsorted(t, y).clip(0, n-1), np.searchsorted(t, x).clip(0, n-1)]
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); sv = np.array([q.co[:] for q in bm.verts]); sf = np.array([[q.index for q in f_.verts] for f_ in bm.faces]); VV, FF = [], []; k = 0
shapes = [sv*(1+.40*fbm(sv[:, 0]*1.3+i*7, sv[:, 1]*1.3+sv[:, 2]*1.7, 4, i))[:, None] for i in range(8)]
for i in range(2600):
    y = r.normal(0, 3.2); x = r.uniform(-9, 9); s_ = .008+.05*r.random()**5+(.20*r.random()**3 if abs(y-.9*math.sin(x*.1)) > 2.6 and r.random() < .3 else 0)
    if abs(y) < .35 and abs(x) < 1.3 and s_ > .02: continue
    a_, b_ = r.uniform(0, 6.3, 2); Rm = np.array(Euler((a_, b_, a_*2)).to_matrix()); VV.append(((shapes[i % 8]*[1, .85, .62])@Rm.T)*s_+[x, y, hz(x, y)+s_*.15]); FF.append(sf+k); k += len(sv)
rk = M('stone'); v = rk.obj(); rk.bsdf(Base_Color=rk.mix(rk.ramp(rk.noise(5, 6, .6, v), .3, .7), (.20, .175, .15), (.085, .076, .068)), Roughness=.85, Normal=rk.bump(rk.noise(60, 6, .7, v), .006)); mesh('stones', np.concatenate(VV), np.concatenate(FF), rk.m)
# milestone
yel, wht, ink = plain('yel', (.72, .47, .03), .7), plain('wht', (.62, .60, .55), .75), plain('ink', (.03, .03, .03), .8)
q = np.linspace(0, np.pi, 24); prof = [(-.19, 0), (-.19, .34)]+[(-.19*math.cos(a), .34+.17*math.sin(a)) for a in q[1:-1]]+[(.19, .34), (.19, 0)]
def stone(p, y0, y1, mt): k = len(p); o = mesh('ms', [(x, y0, z) for x, z in p]+[(x, y1, z) for x, z in p], [tuple(range(k)), tuple(range(2*k-1, k-1, -1))]+[(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)], mt, False); bevel(o, .012, 3, 40); return o
low = [(-.19, 0), (-.19, .33), (.19, .33), (.19, 0)]; top = [(-.192, .335)]+[(-.192*math.cos(a), .335+.172*math.sin(a)) for a in q[1:-1]]+[(.192, .335)]; ms = [stone(low, -.06, .06, wht), stone(top, -.062, .062, yel)]
font = bpy.data.fonts.load(HERE+'/tex/letters.ttf')
for tx, z, s_ in (('KAZA', .405, .085), ('450', .19, .13)):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = tx; cu.font = font; cu.size = s_; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .001; o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); o.data.materials.append(ink); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, -.064, z); ms.append(o)
e = parent(ms, 'milestone'); e.location = (-1.95, 1.75, hz(-1.95, 1.75)-.03); e.rotation_euler = (math.radians(-3), math.radians(4), math.radians(-24))
far = snowrock('far', haze, 80, 900, scale=.045, line=.60, soft=.10, top=.55, sparkle=False, crack=0, rock=(.10, .078, .060))
range_(900, 230, 5, far, (90, 520, -70), n=1100, hero=[(.36, .47, 1.12, 2.3), (.52, .5, .85, 2.5)]); range_(420, 46, 8, far, (40, 200, -22), n=700, peaks=7); range_(1700, 360, 21, far, (-200, 1250, -100), n=900, peaks=12); range_(900, 190, 31, far, (-560, 330, -60), n=800, peaks=8)
flags((-7, 9, 3.4), (8.5, 11, 5.4), 1.1, 24, .42, wind=.8)
if NIGHT:
    gradient([(-1, (.006, .008, .014)), (-.01, (.62, .28, .13)), (.05, (.34, .19, .17)), (.16, (.085, .095, .17)), (.45, (.016, .028, .070)), (1, (.004, .008, .024))], 1., lambda m, c: clouds(m, stars(m, c, 1.2), (.42, .19, .13), .50, .72, .55))
    sun((.72, .30, -.40), 1.05, (.62, .72, 1.), 2.); area((3.0, 2.6, 2.4), (0, 0, .7), 1.0, 150, (1., .56, .30), 2.4); area((-2.6, 2.4, 2.4), (0, 0, .7), 1., 90, (.55, .70, 1.), 2.4); area((-1.0, -4.6, 2.4), (0, 0, .7), 3, 46, (.70, .80, 1.))
    l = bpy.data.lights.new('beam', 'SPOT'); l.energy = 900; l.spot_size = math.radians(34); l.spot_blend = .7; l.color = (1., .92, .78); l.shadow_soft_size = .05; o = bpy.data.objects.new('beam', l); bpy.context.collection.objects.link(o); o.location = (-.74, 0, 1.05); aim(o, (-6, -.2, -.1))
else:
    gradient([(-1, (.45, .52, .60)), (-.02, (.82, .88, .95)), (.12, (.46, .66, .92)), (.40, (.13, .31, .68)), (1, (.05, .15, .45))], 1., lambda m, c: clouds(m, c, (.96, .97, 1.), .52, .74, .8))
    sun((.72, .50, -.56), 4.6, (1., .88, .72), .7); area((-1.0, -4.6, 2.4), (0, 0, .7), 3, 34, (.8, .88, 1.))
cam = Cam([(0, (-2.45, -1.55, .92), (-.86, -.02, .98), 52, 1.95, 3.2), (.34, (-1.75, -2.55, .62), (-.42, 0, .74), 42, 2.75, 5), (.66, (.30, -4.3, .62), (-.52, 0, .92), 36, 4.3, 7), (1, (1.0, -6.3, .85), (-1.0, 0, 1.30), 33, 6.3, 9)],
      [(0, (-2.55, -1.75, .92), (-.70, -.02, .92), 44, 2.1, 3.2), (.34, (-2.5, -3.6, .70), (-.15, 0, .80), 40, 4.2, 5), (.66, (.10, -6.1, .72), (0, 0, 1.0), 40, 6.1, 7), (1, (.9, -9.2, 1.0), (0, 0, 1.75), 38, 9.2, 9)])
if __name__ == '__main__': render('road', 72, cam.at)
