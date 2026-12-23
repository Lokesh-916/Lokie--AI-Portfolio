"""World 4: one lake, one day. The camera hardly moves, the light does."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
sc = reset(); T = opt('tall'); g = np.random.default_rng(21); V_ = {}
def val(m, k, d):
    n = m.t.nodes.new('ShaderNodeValue'); n.outputs[0].default_value = d; V_.setdefault(k, []).append(n.outputs[0]); return n.outputs[0]
def rgb(m, k, d):
    n = m.t.nodes.new('ShaderNodeRGB'); n.outputs[0].default_value = (*d, 1); V_.setdefault(k, []).append(n.outputs[0]); return n.outputs[0]
def setv(k, x):
    for o in V_.get(k, []): o.default_value = (*x, 1) if hasattr(x, '__len__') else x
def air(m, bs, d0, d1, top=.9):
    """Haze that thickens with distance and pools near the water"""
    z = m.n('CameraData').outputs['View Distance']; p = m.n('SeparateXYZ', Vector=m.n('NewGeometry').outputs['Position']).outputs[2]; f = m.ramp(z, d0, d1, 0, top); low = m.math('MULTIPLY', m.ramp(p, 60, 0), m.ramp(z, 60, 420)); f = m.math('ADD', f, m.math('MULTIPLY', low, val(m, 'mist', .5)), clamp=True)
    return m.n('MixShader', Fac=f, Shader=bs, Shader_001=m.n('Emission', Color=rgb(m, 'haze', (.5, .6, .7)), Strength=1.).outputs[0]).outputs[0]
import land; land.hazed = lambda m, b, haze, d0, d1, top=1.: air(m, b, d0, d1, top)
sr = snowrock('far', (1, 1, 1), 120, 2600, .03, .50, .15, rock=(.095, .095, .10), top=.92, crack=0.)
b1 = range_(620, 175, 31, sr, (40, 640, -12), 1100, 9, .15); put(b1, (-420, 560, -14), (0, 0, 2.6), (1., 1., .72)); put(b1, (470, 520, -14), (0, 0, .5), (1., 1., .62)); put(b1, (-60, 1250, -12), (0, 0, 3.3), (2.2, 2., 1.9))
# banks
m = M('bank'); v = m.obj(); n = m.noise(.05, 8, .6, v); f = m.noise(1.2, 7, .7, v); m.surf(air(m, m.bsdf(Base_Color=m.mix(m.ramp(n, .35, .65), (.045, .060, .026), (.13, .115, .070)), Roughness=.95, Normal=m.bump(f, .3)).p.outputs[0], 120, 2600, .9))
N = 700; t = np.linspace(-450, 450, N); XX, YY = np.meshgrid(t, t+330); R = np.hypot((XX-10)/230, (YY-150)/168); R += .16*fbm(XX*.012, YY*.012, 6, 4); H = np.where(R > 1, (R-1)*34, (R-1)*20)+1.6*fbm(XX*.03, YY*.03, 6, 8)*smooth(.98, 1.2, R); o = terrain('bank', 900, H, m.m, (0, 330, -.15))
hz = lambda x, y: H[np.clip(((y-330+450)/900*(N-1)).astype(int), 0, N-1), np.clip(((x+450)/900*(N-1)).astype(int), 0, N-1)]-.15
nm = M('needle'); q = nm.n('ObjectInfo').outputs['Random']; nm.surf(air(nm, nm.bsdf(Base_Color=nm.mix(q, (.018, .040, .018), (.050, .072, .026)), Roughness=.75).p.outputs[0], 120, 2600, .9)); bk = plain('bark', (.075, .06, .05), .9); pn = [pine(i, 1., (nm.m, bk), 40, 22) for i in range(4)]
for p in pn: p.location = (0, 0, -99)
X_, Y_ = g.uniform(-330, 340, 26000), g.uniform(-20, 620, 26000); h_ = hz(X_, Y_); dn = fbm(X_*.02, Y_*.02, 4, 44); ok = (h_ > .5) & (h_ < 34) & (dn > -.12) & (np.hypot(X_, Y_+14) > 34); X_, Y_, h_ = X_[ok][:5200], Y_[ok][:5200], h_[ok][:5200]
for i in range(len(X_)): s = g.uniform(8, 19)*(1 if h_[i] > 1.2 else .7); put(pn[g.integers(4)], (X_[i], Y_[i], h_[i]-.3), (g.normal(0, .02), g.normal(0, .02), g.uniform(0, 6.3)), (s*.95, s*.95, s))
# water
m = M('water'); v = m.n('NewGeometry').outputs['Position']; dr = val(m, 'drift', 0.); mv = m.n('CombineXYZ', X=dr, Y=m.math('MULTIPLY', dr, .6), Z=dr).outputs[0]; ad = m.t.nodes.new('ShaderNodeVectorMath'); m.t.links.new(v, ad.inputs[0]); m.t.links.new(mv, ad.inputs[1]); p = ad.outputs[0]
w1 = m.noise(.55, 3, .5, p, (1, .45, 1)); w2 = m.noise(2.6, 3, .55, p, (1, .5, 1)); wind = m.ramp(m.noise(.018, 3, .5, p, (1, .35, 1)), .46, .66); dist = m.n('CameraData').outputs['View Distance']; fade = m.ramp(dist, 4, 160, 1., .22)
h = m.math('MULTIPLY', m.math('ADD', m.math('MULTIPLY', w1, 1.), m.math('MULTIPLY', w2, m.math('ADD', .10, m.math('MULTIPLY', wind, .28)))), fade)
m.bsdf(Base_Color=(.004, .012, .013), Roughness=m.math('MULTIPLY_ADD', wind, .05, .015), IOR=1.333, Specular_IOR_Level=.5, Normal=m.bump(h, .030)); mesh('water', [(-900, -120, 0), (900, -120, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)], m.m, False)
# jetty: weathered boards, each a little different
wd = M('wood'); v = wd.obj(); rn = wd.n('ObjectInfo').outputs['Random']; gr = wd.noise(3.2, 7, .65, v, (.35, 9, 6), .4); kn = wd.noise(1.2, 5, .6, v); c = wd.mix(wd.ramp(gr, .3, .72), (.235, .225, .21), (.095, .088, .080)); c = wd.mix(wd.math('MULTIPLY', rn, .5), c, (.12, .112, .104)); wd = wd.bsdf(Base_Color=c, Roughness=.8, Normal=wd.bump(gr, .010)).m
JX = 1.15
for i in range(92): y = -15.4+i*.198; box('b', (1.75+g.normal(0, .02), .182, .042), (JX+g.normal(0, .012), y, .52+g.normal(0, .003)), wd, .006, (g.normal(0, .006), g.normal(0, .004), g.normal(0, .006)))
for s in (-1, 1): box('beam', (.10, 18.2, .16), (JX+s*.68, -6.4, .42), wd, .01)
for i in range(7):
    for s in (-1, 1): h_t = .86 if i in (6, 3) else .46; o = lathe('post', bevelprof([(.075, -3), (.070, h_t), (0, h_t+.01)], .012), wd, 24); o.location = (JX+s*.80, -14+i*2.75, 0)
# canoe tied on the left
cm = M('canoe'); v = cm.obj(); n = cm.noise(2, 7, .62, v); cm = cm.bsdf(Base_Color=cm.mix(cm.ramp(n, .3, .75, 0, .5), (.40, .030, .018), (.24, .018, .012)), Roughness=cm.ramp(n, .3, .7, .22, .42), Coat_Weight=.5, Coat_Roughness=.1).m
a = np.linspace(-1, 1, 90); u = np.linspace(-1, 1, 41); W_ = .43*(1-np.abs(a)**2.4)**.85+.004; Z_ = .30+.20*np.abs(a)**3.2; K_ = -.13+.36*np.abs(a)**7; V = np.stack([np.sign(u)[None]*np.abs(u)[None]**.62*W_[:, None], np.repeat((a*2.45)[:, None], 41, 1), K_[:, None]+(Z_-K_)[:, None]*np.abs(u)[None]**2.6], -1)
cn = mesh('hull', V.reshape(-1, 3), gridfaces(41, 90), cm); q = cn.modifiers.new('t', 'SOLIDIFY'); q.thickness = .022; K = [cn]
for s in (0, -1): K.append(tube('gun', V[:, s]+[0, 0, .008], .019, wd, 10))
for y in (-1.25, .1, 1.35): j = int((y/2.45+1)/2*89); K.append(box('seat', (W_[j]*1.9, .20, .022), (0, y, Z_[j]-.07), wd, .006))
K.append(tube('paddle', spline([(-.12, -1.0, .27), (.10, .9, .30)], 20), .016, wd, 10)); K.append(box('blade', (.17, .46, .014), (.13, 1.12, .305), wd, .006, (0, .15, -.1)))
cn = parent(K, 'canoe'); cn.location = (-1.05, -6.6, .03); cn.rotation_euler = (0, .02, .10); tube('rope', spline([(-.95, -4.3, .5), (-.4, -4.0, .28), (.1, -4.6, .30), (.34, -5.72, .70)], 40), .012, plain('rope', (.40, .35, .27), .9), 8)
# lantern on the jetty
lb = plain('lb', (.03, .03, .032), .4, .8); L = [lathe('lbase', bevelprof([(0, 0), (.075, 0), (.075, .05), (.05, .07), (0, .07)], .006), lb, 48), lathe('ltop', bevelprof([(.075, .22), (.06, .26), (.03, .29), (0, .29)], .006), lb, 48), lathe('lglass', [(.052, .07), (.062, .14), (.052, .22)], plain('lg', (1, 1, 1), .02, 0, Transmission_Weight=1., IOR=1.1), 48)]+[tube('lr', [(.066*math.cos(q), .066*math.sin(q), .05), (.066*math.cos(q), .066*math.sin(q), .22)], .004, lb, 8) for q in np.arange(4)*math.pi/2]
fm = M('flame'); fm.surf(fm.n('Emission', Color=(1., .48, .13), Strength=val(fm, 'lamp', 0.)).outputs[0]); L.append(lathe('fl', [(0, .085), (.016, .11), (.010, .14), (0, .175)], fm.m, 24)); lp = parent(L, 'lantern'); lp.location = (JX+.55, -8.4, .543); lp.scale = (1.15,)*3
pl = bpy.data.lights.new('pl', 'POINT'); pl.color = (1, .55, .22); pl.shadow_soft_size = .03; po = bpy.data.objects.new('pl', pl); bpy.context.collection.objects.link(po); po.location = (JX+.55, -8.4, .70)
# a cabin on the far bank
cw = plain('logs', (.075, .055, .042), .85); wn = M('win'); wn.surf(wn.n('Emission', Color=(1, .55, .22), Strength=val(wn, 'lamp2', 0.)).outputs[0]); CX, CY = -62., 128.
for x in range(-70, -40):
    pass
cand = [(x, y) for x in range(-150, -20, 3) for y in range(60, 330, 3) if .6 < hz(np.array([float(x)]), np.array([float(y)]))[0] < 1.3]; CX, CY = min(cand, key=lambda p: abs(p[0]/(p[1]+14)+.30)*300+abs(p[1]-190)*.4) if cand else (CX, CY); cz = float(hz(np.array([float(CX)]), np.array([float(CY)]))[0]); print('DBG cabin', CX, CY, cz)
for o in list(bpy.context.scene.objects):
    if o.name.startswith('needles') and abs(o.location.x-CX) < 11 and -26 < o.location.y-CY < 7 and o.location.z > -50: bpy.data.objects.remove(o)
K = [box('wall', (9, 6, 3.6), (0, 0, 1.8), cw, .05), mesh('roof', [(-5.2, -4, 3.3), (5.2, -4, 3.3), (5.2, 0, 6.4), (-5.2, 0, 6.4), (-5.2, 4, 3.3), (5.2, 4, 3.3)], [(0, 1, 2, 3), (3, 2, 5, 4)], plain('roof', (.05, .052, .055), .8), False), mesh('gab', [(-4.5, -3, 3.6), (-4.5, 3, 3.6), (-4.5, 0, 5.9), (4.5, -3, 3.6), (4.5, 3, 3.6), (4.5, 0, 5.9)], [(0, 1, 2), (3, 4, 5)], cw, False)]+[box('w', (1.3, .1, 1.3), (x, -3.03, 2.0), wn.m, 0) for x in (-2.8, 0, 2.8)]+[box('chim', (.8, .8, 2.6), (2.6, 1.1, 5.8), plain('stn', (.16, .155, .15), .9), .03)]
c_ = parent(K, 'cabin'); c_.location = (CX, CY, cz-.3); c_.rotation_euler = (0, 0, -.25)
# mist sheets sliding over the water
for i, (y, hh, sd) in enumerate(((70, 5, 1), (125, 9, 5), (200, 16, 9), (290, 26, 13))):
    m = M('mistp'); p = m.n('NewGeometry').outputs['Position']; mv = m.n('CombineXYZ', X=val(m, 'mv', 0.), Z=sd*7.).outputs[0]; ad = m.t.nodes.new('ShaderNodeVectorMath'); m.t.links.new(p, ad.inputs[0]); m.t.links.new(mv, ad.inputs[1]); z = m.n('SeparateXYZ', Vector=p).outputs[2]
    a_ = m.math('MULTIPLY', m.ramp(m.noise(.022, 6, .55, ad.outputs[0], (1, 1, 2.6)), .40, .70), m.ramp(z, hh, hh*.15)); a_ = m.math('MULTIPLY', a_, val(m, 'fog', .5)); m.surf(m.n('MixShader', Fac=a_, Shader=m.n('BsdfTransparent').outputs[0], Shader_001=m.n('Emission', Color=rgb(m, 'fogc', (.7, .75, .8)), Strength=1.).outputs[0]).outputs[0]); o = mesh('mist', [(-500, y, .02), (500, y, .02), (500, y, hh), (-500, y, hh)], [(0, 1, 2, 3)], m.m, False); o.visible_shadow = False; o.visible_diffuse = False
# moon
mo = M('moon'); n = mo.noise(3.2, 6, .6); mo.surf(mo.n('Emission', Color=mo.mix(mo.ramp(n, .4, .65), (1, .98, .92), (.62, .62, .62)), Strength=val(mo, 'moon', 0.)).outputs[0]); a = np.linspace(0, math.pi, 40); ms = lathe('moon', [(26*math.sin(q), -26*math.cos(q)) for q in a], mo.m, 64); ms.visible_diffuse = False
def ex(m, c):
    v = m.n('TexCoord').outputs['Generated']; c = clouds(m, c, (1, 1, 1), .5, .8, 0.) if False else c; nn = m.n('Mapping', vector_type='POINT', Vector=v, Scale=(1, 1, 3.6), Location=(0, 0, 0)).outputs[0]; ad = m.t.nodes.new('ShaderNodeVectorMath'); m.t.links.new(nn, ad.inputs[0]); m.t.links.new(m.n('CombineXYZ', X=val(m, 'cl', 0.)).outputs[0], ad.inputs[1])
    f = m.math('MULTIPLY', m.ramp(m.noise(2.3, 10, .60, ad.outputs[0], None, .5), .50, .74), val(m, 'cla', .7)); nd = m.t.nodes.new('ShaderNodeMix'); nd.data_type = 'RGBA'; m.t.links.new(f, nd.inputs[0]); m.t.links.new(c, nd.inputs[6]); m.t.links.new(rgb(m, 'clc', (7, 7, 7)), nd.inputs[7]); c = nd.outputs[2]
    if not NIGHT: return c
    d = m.t.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; m.t.links.new(v, d.inputs[0]); d.inputs[1].default_value = tuple(Vector((.80, -.28, .53)).normalized()); bd = m.ramp(m.math('ABSOLUTE', d.outputs['Value']), .34, .02); mk = m.math('MULTIPLY', m.math('POWER', bd, 1.6), m.ramp(m.noise(4.5, 9, .66, v, None, .4), .38, .72)); k = val(m, 'star', 0.)
    st = 0.
    for sc_, rr, pw in ((170, .06, 14.), (420, .10, 9.)): vo = m.n('TexVoronoi', Vector=v, Scale=sc_); s = m.math('MULTIPLY', m.ramp(vo.outputs['Distance'], rr, rr*.2), m.math('POWER', m.n('SeparateColor', Color=vo.outputs['Color']).outputs[0], pw)); s = m.math('MULTIPLY', s, m.math('ADD', .45, m.math('MULTIPLY', mk, 3.))); st = m.math('ADD', st, s)
    tot = m.math('MULTIPLY', m.math('ADD', m.math('MULTIPLY', st, 1.5), m.math('MULTIPLY', mk, .016)), k); z = m.n('SeparateXYZ', Vector=v).outputs[2]; tot = m.math('MULTIPLY', tot, m.math('MULTIPLY', m.ramp(z, .02, .3), m.math('SUBTRACT', 1., f))); nd = m.t.nodes.new('ShaderNodeMix'); nd.data_type = 'RGBA'; nd.blend_type = 'ADD'; nd.inputs[0].default_value = 1.; m.t.links.new(c, nd.inputs[6]); m.t.links.new(m.n('CombineColor', Red=tot, Green=m.math('MULTIPLY', tot, 1.04), Blue=m.math('MULTIPLY', tot, 1.16)).outputs[0], nd.inputs[7]); return nd.outputs[2]
S = sky(10, 60, .1, not NIGHT, 1.4, ex); ml = sun((0, 0, -1), 0., (.62, .74, 1.), .6)
# t, sun height, sun bearing, sky strength, exposure, mist, fog sheets, haze, sheet colour, cloud colour, cloud amount, stars, lamp
DAY = [(0, 1.5, 68, .22, .55, .75, .85, (.62, .52, .42), (.88, .70, .52), (3.6, 2.2, 1.7), .75, 0, 1), (.18, 9, 82, .13, .25, .55, .7, (.62, .62, .64), (.88, .84, .78), (6, 5.4, 4.8), .7, 0, 0), (.42, 38, 125, .105, 0, .16, .10, (.48, .60, .76), (.75, .82, .9), (8, 8, 7.9), .75, 0, 0), (.62, 42, 205, .105, 0, .12, .05, (.46, .59, .76), (.75, .82, .9), (8, 8, 7.9), .85, 0, 0), (.84, 11, 262, .13, .2, .22, .15, (.66, .58, .50), (.9, .75, .6), (7, 5.2, 3.9), .8, 0, 0), (1, 1.6, 284, .22, .5, .40, .45, (.62, .45, .32), (.88, .60, .38), (4, 1.9, 1.2), .8, 0, 1)]
NGT = [(0, -1.6, 296, .60, .55, .40, .4, (.24, .17, .13), (.44, .29, .20), (1.05, .46, .22), .7, .0, 1), (.22, -5, 306, 1.4, .7, .35, .35, (.055, .060, .105), (.10, .11, .17), (.10, .08, .12), .5, .25, 1), (.45, -9, 330, 2.6, .9, .30, .3, (.018, .024, .044), (.045, .056, .085), (.016, .02, .03), .4, 1., 1), (.72, -9, 30, 2.6, .9, .45, .6, (.018, .024, .044), (.05, .06, .09), (.016, .02, .03), .35, 1., 1), (.88, -5, 52, 1.4, .7, .6, .8, (.06, .062, .10), (.12, .13, .18), (.12, .09, .12), .5, .2, 1), (1, -1.6, 62, .60, .55, .75, .9, (.27, .20, .16), (.50, .36, .26), (1.15, .54, .28), .7, 0, 1)]
KY = NGT if NIGHT else DAY; fl = lambda k: np.concatenate([np.atleast_1d(np.array(q, float)) for q in k[1:]]); KT_ = np.array([k[0] for k in KY]); KD = np.array([fl(k) for k in KY])
if NIGHT: KD[3:, 1] += 360
cam = Cam([(0, (0, -15.6, 1.62), (.25, 40, 5.4), 26, 60, 8), (1, (.25, -12.6, 1.72), (.25, 40, 6.6), 26, 60, 8)], [(0, (.55, -16.6, 1.75), (.3, 40, 6.0), 25, 60, 8), (1, (.6, -14.2, 1.85), (.3, 40, 8.), 25, 60, 8)])
def frame(t):
    cam.at(t); d = [np.interp(t, KT_, KD[:, j]) for j in range(KD.shape[1])]; el, az_, sk, exp_, mi, fo = d[:6]; hc, fc, cc = d[6:9], d[9:12], d[12:15]; ca, st, la = d[15:18]
    S['sky'].sun_elevation = math.radians(el); S['sky'].sun_rotation = math.radians(az_ % 360); S['bg'].inputs['Strength'].default_value = sk; sc.view_settings.exposure = exp_
    for k, x in (('mist', mi), ('fog', fo), ('haze', hc), ('fogc', fc), ('clc', cc), ('cla', ca), ('star', st), ('cl', t*.55), ('mv', t*70), ('drift', t*2.2), ('lamp', 60*la), ('lamp2', 9*la if NIGHT or la > .5 else 0.)): setv(k, x)
    pl.energy = 9*la*(1 if NIGHT else .5)
    if NIGHT: q = np.clip((t-.12)/.78, 0, 1); ma = math.radians(-34+62*q); me_ = math.radians(4+25*math.sin(math.pi*q)); dv = np.array([math.cos(me_)*math.sin(ma), math.cos(me_)*math.cos(ma), math.sin(me_)]); ms.location = dv*2300+[0, 0, 0]; f_ = float(smooth(.10, .22, t)*(1-smooth(.80, .92, t))); setv('moon', 14*f_); ml.data.energy = .42*f_; ml.rotation_euler = Vector(-dv*[1.0, -.35, 1]).to_track_quat('-Z', 'Y').to_euler()
    else: ms.location = (0, 0, -900)
render('lake', 84, frame)
