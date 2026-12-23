"""World 3: a macro flight over a circuit board. One unit is a centimetre. Project names are etched on the packages."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
sc = reset(); T = opt('tall'); g = np.random.default_rng(11); D = NIGHT
mask = plain('mask', (.010, .012, .015) if D else (.70, .71, .70), .34, 0, Coat_Weight=.5, Coat_Roughness=.12)
trm = plain('trace', (.030, .036, .043) if D else (.55, .565, .56), .30, .1, Coat_Weight=.5, Coat_Roughness=.12)
tin = metal('tin', (.62, .62, .62), .24, 0, .35); silk = plain('silk', (.62, .63, .62) if D else (.06, .065, .07), .6); etch = plain('etch', (.74, .75, .76), .7)
epoxy = M('epoxy'); v = epoxy.obj(); n = epoxy.noise(60, 4, .7, v); epoxy = epoxy.bsdf(Base_Color=(.016, .0165, .018), Roughness=.52, Normal=epoxy.bump(n, .006), Specular_IOR_Level=.45).m
lid = metal('lid', (.60, .605, .61), .30, .02, .3, None, 0., .08); alu = metal('alu', (.72, .72, .72), .26, 0, .2); ferr = plain('ferrite', (.055, .057, .062), .6); cer = plain('ceramic', (.42, .36, .29), .5); cerw = plain('cer2', (.74, .73, .70), .45); sub = plain('substrate', (.018, .036, .034), .3, 0, Coat_Weight=.5); black = plain('blk', (.012, .012, .013), .45); steel = metal('st', (.45, .45, .46), .3, .02, .5)
die = M('die'); v = die.obj(); x = die.n('TexVoronoi', Vector=die.n('Mapping', vector_type='POINT', Vector=v, Scale=(1, 1.6, 1)).outputs[0], Scale=7, distance='CHEBYCHEV'); h = die.n('SeparateColor', Color=x.outputs['Color']); lw = die.n('LayerWeight', Blend=.5).outputs['Facing']
hue = die.n('CombineColor', mode='HSV', Red=die.math('FRACT', die.math('ADD', die.math('MULTIPLY', h.outputs[0], .13), die.math('ADD', .42, die.math('MULTIPLY', lw, .06)))), Green=.55, Blue=die.math('ADD', .35, die.math('MULTIPLY', h.outputs[1], .35))).outputs[0]; die = die.bsdf(Base_Color=hue, Metallic=1., Roughness=.10, Coat_Weight=1., Coat_Roughness=.02).m
glow = emit('led', (1., .36, .05), 40 if D else 14); glow2 = emit('led2', (.15, .85, .75), 26 if D else 8)
RB = lambda V, F, k, v, f: (V.append(v), F.append(np.asarray(f)+k[0]), k.__setitem__(0, k[0]+len(v)))
TV, TF, TK = [], [], [0]; SV, SF, SK = [], [], [0]; PV, PF, PK = [], [], [0]
def ribbon(P, w, z, h, st):
    """A flat strip with real thickness, mitred at the corners"""
    P = np.asarray(P, float); d = np.diff(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]+1e-9; nn = np.stack([-d[:, 1], d[:, 0]], 1); a = np.concatenate([nn[:1], (nn[:-1]+nn[1:])/2, nn[-1:]]); a /= (a**2).sum(1)[:, None]; m = len(P)
    pro = [(-w/2, 0), (-w/2+h*.5, h), (w/2-h*.5, h), (w/2, 0)]; V = np.stack([np.concatenate([P+a*o, np.full((m, 1), z+q)], 1) for o, q in pro], 1).reshape(-1, 3); RB(*st, V, gridfaces(4, m))
def offset(P, o):
    P = np.asarray(P, float); d = np.diff(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]+1e-9; nn = np.stack([-d[:, 1], d[:, 0]], 1); a = np.concatenate([nn[:1], (nn[:-1]+nn[1:])/2, nn[-1:]]); a /= (a**2).sum(1)[:, None]; return P+a*o
def via(x, y, r=.05):
    a = np.linspace(0, 2*np.pi, 16, endpoint=False); V = np.concatenate([np.stack([x+q*np.cos(a), y+q*np.sin(a), 0*a+z], 1) for q, z in ((r, .001), (r*.92, .010), (r*.50, .010), (r*.42, -.03))]); RB(PV, PF, PK, V, gridfaces(16, 4, cu=True))
def bus(P, n, gap=.085, w=.036, ends=True):
    for i in range(n):
        q = offset(P, (i-(n-1)/2)*gap); q[0] += (q[1]-q[0])/np.linalg.norm(q[1]-q[0])*g.uniform(0, .5); q[-1] += (q[-2]-q[-1])/np.linalg.norm(q[-2]-q[-1])*g.uniform(0, .5); ribbon(q, w, .0, .010, (TV, TF, TK))
        if ends:
            for e in (0, -1): via(*q[e], .042)
def pad(x, y, w, d, z=0.): V = np.array([(x+i*w/2, y+j*d/2, z+k) for k in (0, .012) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); RB(PV, PF, PK, V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
def srect(x, y, w, d, t=.022): ribbon([(x-w/2, y-d/2), (x+w/2, y-d/2), (x+w/2, y+d/2), (x-w/2, y+d/2), (x-w/2, y-d/2-t/2)], t, 0, .006, (SV, SF, SK))
FONT = 'Etch.ttf' if os.path.exists(HERE+'/fonts/Etch.ttf') else None
def etchtext(lines, x, y, z, rot=0., mat=None):
    for s, sz, dy in lines: text(s, sz, mat or etch, (x-dy*math.sin(rot)*-1*0+(-math.sin(rot))*dy, y+math.cos(rot)*dy, z), (0, 0, rot), .0006, FONT, track=1.04)
def ref(s, x, y, sz=.16): text(s, sz, silk, (x, y, .007), (0, 0, 0), .0005, FONT)
def qfp(x, y, w, d, n, m_, lines, name='U1', h=.16, tex=1.):
    box('pkg', (w, d, h), (x, y, .07+h/2), epoxy, .022); o = lathe('dot', [(0, 0), (.055, 0), (.06, .004)], etch, 32); o.location = (x-w/2+.17, y+d/2-.17, .07+h+.0005)
    sc_ = [(0, .10), (.09, .10), (.13, .095), (.17, .03), (.20, .014), (.30, .012)]; th = .016
    for side, cnt, L in (((0, 1), n, w), ((0, -1), n, w), ((1, 0), m_, d), ((-1, 0), m_, d)):
        for i in range(cnt):
            u = (i-(cnt-1)/2)*L*.90/max(cnt-1, 1); lw_ = min(.032, L/cnt*.28); s = np.array(side); t_ = np.array([-side[1], side[0]]); b = np.array([x, y])+s*(d if side[0] == 0 else w)/2+t_*u
            V = np.array([[*(b+s*(q-.01)+t_*o*lw_), z+k*th] for q, z in sc_ for o, k in ((-1, 0), (1, 0), (1, 1), (-1, 1))]); RB(PV, PF, PK, V, gridfaces(4, len(sc_), cu=True)); pad(*(b+s*.26), lw_*2.8 if side[0] == 0 else .20, .20 if side[0] == 0 else lw_*2.8, 0)
    etchtext(lines, x, y, .07+h+.0004); ref(name, x-w/2-.1, y+d/2+.48); srect(x, y, w+.86, d+.86)
def bga(x, y, w, dw, lines, name, l=None, mir=None):
    box('sub', (w, w, .10), (x, y, .09), sub, .012); srect(x, y, w+.25, w+.25)
    if mir: box('die', (dw, dw*.82, .07), (x, y, .175), mir, .006); etchtext(lines, x, y-dw*.41-.24, .1415)
    else: box('lidb', (dw+.32, dw+.32, .05), (x, y, .165), l, .02); box('lid', (dw, dw, .10), (x, y, .23), l, .035); etchtext(lines, x, y, .2806, mat=plain('eng', (.05, .05, .055), .6))
    ref(name, x-w/2+.2, y+w/2+.28)
    for s in np.linspace(-w/2+.35, w/2-.35, 9):
        for k in (-1, 1): mlcc(x+s, y+k*(dw/2+(w-dw)/4+.02), .16, 0, .14) if not l else None
def mesh1(f): o = f(); o.location = (0, 0, -60); return o
def cap0(w, d, h, m, e=.24):
    a = box('c', (w*(1-2*e)+.004, d*.96, h*.96), (0, 0, h/2), m, .008); V = [box('e', (w*e, d, h), (s*w*(1-e)/2, 0, h/2), tin, .014) for s in (-1, 1)]; bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in V+[a]]; bpy.context.view_layer.objects.active = a
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(); o.location = (0, 0, -60); return o
C1, C2, C3 = cap0(1, .55, .5, cer), cap0(1, .52, .34, black), cap0(1, .55, .5, cerw)
def mlcc(x, y, s, r=0., z=.012, src=None):
    put(src or C1, (x, y, z), (0, 0, r), s*2)
    if z < .05:
        for k in (-1, 1): pad(x+k*s*.92*math.cos(r), y+k*s*.92*math.sin(r), s*.8 if abs(math.cos(r)) > .5 else s*1.3, s*1.3 if abs(math.cos(r)) > .5 else s*.8)
def ecap(x, y, r, h, lab=None):
    box('base', (r*2.15, r*2.15, .16), (x, y, .09), black, .05); o = lathe('can', bevelprof([(r*.96, .1), (r*.96, .24), (r*.90, .29), (r*.96, .34), (r*.97, h-.06), (r*.86, h), (r*.80, h-.025), (0, h-.025)], .03), alu, 96); o.location = (x, y, 0)
    a = np.linspace(-1.0, 1.0, 20); V = np.concatenate([np.stack([x+q*np.cos(a), y+q*np.sin(a), 0*a+h-.022], 1) for q in (r*.35, r*.80)]); 
    ao = np.array([(x+r*.78*math.cos(t), y+r*.78*math.sin(t)) for t in np.linspace(math.pi*.62, math.pi*1.38, 30)]); V = np.concatenate([np.c_[ao, np.full(30, h-.0235)], [[*ao.mean(0), h-.0235]]]); mesh('mark', V, [(i, i+1, 30) for i in range(29)], black, False); srect(x, y, r*2.6, r*2.6)
    if lab: text(lab, r*.34, black, (x+r*.22, y, h-.0225), (0, 0, math.pi/2), .0004, FONT)
def ind(x, y, s, lab): box('ind', (s, s, s*.46), (x, y, s*.23+.02), ferr, .05); text(lab, s*.30, etch, (x, y, s*.46+.0215), (0, 0, 0), .0005, FONT); [pad(x+k*s*.42, y, s*.3, s*.8) for k in (-1, 1)]
def led(x, y, m): box('ledb', (.20, .12, .07), (x, y, .047), cerw, .012); o = box('ledg', (.11, .095, .02), (x, y, .086), m, .012); l = bpy.data.lights.new('l', 'POINT'); l.energy = 2.6 if D else .5; l.color = (1, .40, .10) if m is glow else (.2, .9, .8); l.shadow_soft_size = .06; q = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(q); q.location = (x, y, .22)
def xtal(x, y): o = box('x', (1.0, .42, .30), (x, y, .17), lid, .12, None, 6); text('16.000', .13, etch, (x, y, .3206), (0, 0, 0), .0003, FONT); srect(x, y, 1.25, .62)
def hole(x, y): o = lathe('ring', bevelprof([(.62, .0), (.62, .02), (.34, .02), (.34, -.1)], .006), tin, 64); o.location = (x, y, 0); o = lathe('screw', bevelprof([(0, .20), (.16, .20), (.20, .24), (.42, .22), (.50, .10), (.50, .02), (0, .02)], .02), steel, 64); o.location = (x, y, 0); q = lathe('hex', [(0, .243), (.21, .243)], black, 6); q.location = (x, y, 0)
mesh('board', [(-40, -40, 0), (140, -40, 0), (140, 60, 0), (-40, 60, 0)], [(0, 1, 2, 3)], mask, False)
# ---- packages along the way
bga(0, 0, 5.2, 3.6, [('LOKESH BABU', .40, .52), ('AI ENGINEER', .26, .02), ('AGENTS   RETRIEVAL   FULL STACK', .115, -.42), ('KURNOOL  INDIA', .115, -.68)], 'U1', lid)
for i, x in enumerate((13.2, 18.0)): qfp(x, 1.2 if i else -.4, 3.0, 3.0, 26, 26, [('MR. VIDEO', .36, .42), ('NODE %d OF 2' % (i+1), .19, .02), ('MAP  SHUFFLE  REDUCE', .125, -.36)], 'U%d' % (i+2))
for i in range(5): qfp(30.0+i*.0, -3.6+i*1.75, 3.4, 1.05, 22, 1, [('CASE DIARY', .27, .12), ('HEARINGS  %03d-%03d' % (i*101+1, min(505, (i+1)*101)), .13, -.22)], 'U%d' % (i+4), .14)
bga(43, .4, 4.4, 2.3, [('MODEL UNLEARNING', .20, 0), ('GEMMA-2-2B  SAE', .12, -.24)], 'U9', None, die)
for i in range(7): qfp(55+i*1.75, -.2+(i % 2)*.0, 1.05, 1.35, 5, 7, [('%d' % (i+1), .46, .10), ('PROTO', .13, -.28), ('FLOW', .13, -.44)], 'U%d' % (i+10), .13)
qfp(72.5, -1.8, 2.2, 2.6, 18, 22, [('SEVASETU', .27, .2), ('10 CERTIFICATES', .15, -.16)], 'U17'); qfp(72.5, 4.6, 2.2, 2.6, 18, 22, [('SEVASETU', .27, .2), ('9 LANGUAGES', .15, -.16)], 'U18')
for i in range(9): x = 72.5+(i-4)*.17; y = np.linspace(-.35, 3.15, 50); tube('wire', np.stack([0*y+x, y, .10+1.05*np.sin(np.linspace(0, np.pi, 50))**.8], 1), .055, [plain('w%d' % i, c, .35) for c in ((.55, .04, .02),)][0] if i == 4 else ferr, 12)
for i in range(6):
    for j in range(4): ecap(84+i*1.55, -2.6+j*1.6, .52, .95+.55*g.random(), '%d' % (100+47*((i+j) % 3)))
text('CROPORIA', .62, silk, (87.9, -4.5, .007), (0, 0, 0), .0005, FONT, track=1.1); text('43 CROP PROFILES', .24, silk, (87.9, -5.2, .007), (0, 0, 0), .0005, FONT)
# ---- routing
XS = [0, 13.2, 18, 30, 43, 58, 72.5, 88]
for a, b in zip(XS[:-1], XS[1:]):
    for k in range(7):
        y0, y1 = g.uniform(-3, 3), g.uniform(-3, 3); xa, xb = a+2.2, b-2.2; s = np.sign(y1-y0); dy = abs(y1-y0); xm = g.uniform(xa+.4, max(xa+.5, xb-dy-.4)); 
        if xb-xa > dy+1: bus([(xa, y0), (xm, y0), (xm+dy, y1), (xb, y1)], g.integers(4, 13))
for i in range(150):
    x, y = g.uniform(-14, 104), g.choice([-1, 1])*g.uniform(4.2, 18); L1, L2, dd = g.uniform(1, 6), g.uniform(1, 6), g.uniform(.6, 3); s = g.choice([-1, 1])
    bus([(x, y), (x+L1, y), (x+L1+dd, y+s*dd), (x+L1+dd, y+s*(dd+L2))] if i % 2 else [(x, y), (x+L1, y), (x+L1+dd, y+s*dd), (x+L1+dd+L2, y+s*dd)], g.integers(3, 14))
for i in range(900): via(g.uniform(-14, 104), g.uniform(-16, 18), g.choice([.04, .055, .075]))
# ---- small parts
busy = [(0, 0, 3.4, 3.4), (13.2, -.4, 2.3, 2.3), (18, 1.2, 2.3, 2.3), (30, 0, 2.4, 5.2), (43, .4, 2.9, 2.9), (60.2, -.2, 6.4, 1.5), (72.5, 1.4, 2, 5.2), (88, -.4, 5.4, 5.8)]
free = lambda x, y, r: all(abs(x-a) > w+r or abs(y-b) > d+r for a, b, w, d in busy)
for i in range(330):
    x, y = g.uniform(-13, 102), g.uniform(-9, 12); k = g.integers(3, 8); s = g.choice([.13, .18, .24]); src = [C1, C2, C3][g.integers(3)]; rr = g.integers(2)*math.pi/2
    if not free(x, y, .5) or not free(x+(k*s*2.0 if rr else 0), y+(0 if rr else k*s*2.0), .5): continue
    busy.append((x+(k*s*1.0 if rr else 0), y+(0 if rr else k*s*1.0), .3+(k*s if rr else s), .3+(s if rr else k*s)))
    for j in range(k): mlcc(x+(j*s*2.0 if rr else 0), y+(0 if rr else j*s*2.0), s, rr, .012, src)
def spot(f, n, r, lo=-8, hi=11):
    c = 0
    for _ in range(4000):
        x, y = g.uniform(-13, 102), g.uniform(lo, hi)
        if free(x, y, r): f(x, y); busy.append((x, y, r, r)); c += 1
        if c >= n: return
spot(lambda x, y: ind(x, y, 1.1, g.choice(['1R0', '2R2', '4R7'])), 26, .75); spot(lambda x, y: ecap(x, y, .5, 1.1, '220'), 22, .75); spot(xtal, 9, .75); spot(hole, 7, .9); spot(lambda x, y: led(x, y, glow if g.random() < .7 else glow2), 34, .25, -5, 6)
for j in range(3): qfp(-9+j*.0, -5+j*5., 2.4, 2.4, 20, 20, [('LB-%d' % (2023+j), .2, 0)], 'U%d' % (30+j))
mesh('traces', np.concatenate(TV), np.concatenate(TF), trm, False); mesh('silk', np.concatenate(SV), np.concatenate(SF), silk, False)
mesh('pads', np.concatenate(PV), [tuple(q) for f in PF for q in f], tin, False)
# ---- light: long soft boxes that slide over the metal as the camera flies
if D:
    flat((.10, .14, .20), .35); [area((x, 13, 9), (x, 0, 0), 5, 700, (.80, .90, 1.), 3) for x in range(-6, 110, 16)]; [area((x+7, -14, 5), (x+7, 0, 0), 2.2, 160, (1, .72, .46), 6) for x in range(-6, 110, 22)]
else:
    flat((.95, .97, 1.), .75); [area((x, 12, 10), (x, 0, 0), 6, 900, (1, .98, .95), 4) for x in range(-6, 110, 16)]; sun((.5, -.6, -.75), 1.6, (1, .97, .92), 5); sc.view_settings.exposure = -.1
DF = 2.1
S_ = [(0, (-3.6, -9.6, 5.8), (.1, .1, .0), 42, None, .16), (.07, (-3.0, -8.2, 4.6), (.1, .1, .0), 42, None, .13), (.21, (12.0, -7.2, 3.6), (15.5, .4, 0), 40, 8.2, .10), (.35, (26.2, -7.6, 3.8), (30.1, -.2, 0), 40, 7.6, .10), (.49, (41.2, -5.8, 3.4), (43., .1, 0), 42, None, .09), (.63, (54.2, -4.6, 2.3), (59.6, -.1, 0), 38, 5.6, .08), (.77, (68.4, -6.6, 3.1), (72.6, .9, .3), 38, 7.6, .10), (.91, (82.0, -8.6, 3.8), (87.6, -1.6, .4), 38, 8.4, .11), (1, (88, -17, 24), (76, 6, 0), 32, None, .5)]
S_ = [(*k[:5], k[5]*DF) for k in S_]
KT = [(t, tuple(np.array(l)+(np.array(p)-l)*1.35), l, f, None if z is None else z*1.35, fs) for t, p, l, f, z, fs in S_]
cam = Cam(S_, KT); sc.camera.data.clip_start = .05; shift(0, .12) if T else shift(-.13, 0)
render('board', 96, cam.at)
