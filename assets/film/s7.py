"""The vault. A plan on the table, a door that takes its time, and a storm of paper that is worth one good idea each."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from maul import emblem
sc = reset(); r = np.random.default_rng(9); C = Vector((0, 2.0, 1.78)); RO = 1.52
st = metal('steel', (.58, .60, .63), .24, .012, .35, (.88, .90, .92), .1, .35); dk = metal('gun', (.075, .082, .092), .36, .014, .4, (.42, .44, .47)); tl = metal('teal', (.010, .120, .122), .28, .010, .3, (.55, .62, .63), .5, .5)
def tex(name, rough=.7, coat=0., back=None):
    m = M(name); k = m.n('TexImage', image=fimage(name, np.load(f'{HERE}/tex/{name}.npy')), interpolation='Cubic').outputs[0]; f = m.noise(260, 3, .7); m.bsdf(Base_Color=k, Roughness=rough, Coat_Weight=coat, Normal=m.bump(f, .0006)); m.set(m.p, 'Subsurface Weight', .08); m.set(m.p, 'Subsurface Scale', .01); return m.m
note, plan = tex('note'), tex('plan', .8)
# ---- room
con = M('concrete'); v = con.obj(); a = con.noise(.9, 9, .65, v); b_ = con.noise(30, 6, .7, v); base = .055 if NIGHT else .42
con.bsdf(Base_Color=con.mix(con.ramp(a, .3, .7), (base, base*1.03, base*1.08), (base*.55, base*.57, base*.62)), Roughness=con.ramp(a, .35, .65, .22, .55), Normal=con.bump(b_, .004)); mesh('floor', [(-14, -14, 0), (14, -14, 0), (14, 9, 0), (-14, 9, 0)], [(0, 1, 2, 3)], con.m, False)
q = np.linspace(0, 2*np.pi, 256, endpoint=False); c_, s_ = np.cos(q), np.sin(q); k = 1/np.maximum(np.abs(c_), np.abs(s_)); box_ = np.stack([np.clip(c_*k*12, -12, 12), 0*q+2.0, np.clip(s_*k*12, -C.z, 9)], 1); hole = np.stack([RO*1.06*c_, 0*q+2.0, RO*1.06*s_], 1); V = np.concatenate([hole, box_])+[0, 0, C.z]; mesh('wall', V, [(i, (i+1) % 256, 256+(i+1) % 256, 256+i) for i in range(256)], con.m, False)
def disc(name, prof, mat, n=200): o = lathe(name, prof, mat, n); o.rotation_euler = (math.pi/2, 0, 0); return o
fr_ = disc('frame', bevelprof([(RO, -.9), (RO, .02), (RO+.05, .10), (RO+.10, .16), (RO+.34, .16), (RO+.38, .12), (RO+.38, -.02)], .012), dk); fr_.location = C
for z, rr in ((.165, RO+.14), (.165, RO+.30)): o = disc('fl', [(rr-.012, z-.01), (rr-.012, z+.012), (rr+.012, z+.012), (rr+.012, z-.01)], tl); o.location = C
for a in np.radians(np.arange(0, 360, 15)): o = disc('rivet', bevelprof([(0, .200), (.028, .194), (.040, .16)], .004), st, 24); o.location = C+Vector((math.cos(a)*(RO+.22), 0, math.sin(a)*(RO+.22)))
# inside: shelves of bundles, lit warm
ins = plain('inside', (.30, .29, .27), .5); box('back', (4, .1, 3.6), (0, 4.6, 1.8), ins); box('sideL', (.1, 2.6, 3.6), (-1.75, 3.35, 1.8), ins); box('sideR', (.1, 2.6, 3.6), (1.75, 3.35, 1.8), ins); box('top', (4, 2.6, .1), (0, 3.35, 3.5), ins); box('bot', (4, 2.6, .1), (0, 3.35, .20), ins)
NW, NH = .34, .16
def bundle(x, y, z, k, rz):
    h = .05*k; V = [(sx*NW/2, sy*NH/2, zz) for zz in (0, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; pap = PAP; o = mesh('bundle', V, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pap, False); t = mesh('top', [(a, b, h+.0005) for a, b, _ in V[:4]], [(0, 1, 2, 3)], note, False, uv=np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float))
    bd = box('band', (.05, NH+.004, h+.004), (0, 0, h/2+.001), BND, .001); e = parent([o, t, bd], 'b'); e.location = (x, y, z); e.rotation_euler = (0, 0, rz)
PAP, BND = plain('paper', (.62, .66, .58), .85), plain('band', (.012, .16, .16), .7)
for lv, z in enumerate((.25, .98, 1.72, 2.46)):
    if lv: box('shelf', (3.4, .62, .035), (0, 4.2, z-.02), dk, .006)
    for i in range(8):
        for j in range(int(r.integers(1, 5))): bundle(-1.46+i*.415+r.normal(0, .012), 4.18+r.normal(0, .02), z+j*.10, 2, r.normal(0, .05))
# ---- the door: stepped plug, sixteen bolts and a five-spoke wheel, on a hinge at the right
kids = [disc('plug', bevelprof([(0, -.42), (RO-.16, -.42), (RO-.16, -.24), (RO-.09, -.24), (RO-.09, -.06), (RO-.02, -.06), (RO-.02, .10), (RO-.07, .15), (1.18, .15), (1.15, .115), (.78, .115), (.75, .16), (.44, .16), (.40, .19), (0, .19)], .010), st, 256)]
for z, rr in ((.150, 1.30), (.118, .97)): kids.append(disc('inlay', [(rr-.055, z-.01), (rr-.055, z+.008), (rr+.055, z+.008), (rr+.055, z-.01)], tl, 256))
bolts = []
for i, a in enumerate(np.radians(np.arange(16)*22.5)):
    o = lathe('bolt', bevelprof([(0, -.25), (.055, -.25), (.055, .13), (.040, .15), (0, .15)], .006), dk, 40); o.rotation_euler = Euler((0, math.pi/2, 0)); e = parent([o], 'bolt'); e.rotation_euler = (0, -a, 0); e['a'] = a; bolts.append(e); kids.append(e)
for a in np.radians(np.arange(24)*15+7.5): o = disc('stud', bevelprof([(0, .152), (.018, .148), (.026, .118)], .003), st, 20); o.location = (1.06*math.cos(a)*1.08, 0, 1.06*math.sin(a)*1.08); kids.append(o)
Hm = emblem(runes=False); S = .86; A, R = np.meshgrid(np.linspace(0, 2*np.pi, 900, endpoint=False), np.linspace(.002, .43, 260)); u, w = .5+R*np.cos(A)/S, .5+R*np.sin(A)/S; hh = Hm[(w*(Hm.shape[0]-1)).astype(int), (u*(Hm.shape[1]-1)).astype(int)]; k = .30/.43
wh = [mesh('badge', np.stack([R*k*np.cos(A), -.285-.012*hh, R*k*np.sin(A)], -1).reshape(-1, 3), gridfaces(900, 260, cu=True), st), disc('hub', bevelprof([(0, .28), (.31, .28), (.33, .26), (.33, .19), (.12, .16)], .008), dk, 128)]
a = np.linspace(0, 2*np.pi, 160, endpoint=False); wh.append(tube('wheel', np.stack([.66*np.cos(a), 0*a-.34, .66*np.sin(a)], 1), .034, st, 20, True))
for g in np.radians(np.arange(5)*72+90):
    t = np.linspace(0, 1, 24); rr = .30+t*.36; wh.append(tube('spoke', np.stack([rr*math.cos(g), -.24-.10*t, rr*math.sin(g)], 1), .026, st, 16)); o = lathe('grip', bevelprof([(0, 0), (.036, 0), (.044, .10), (.036, .20), (0, .20)], .008), dk, 32); o.rotation_euler = (math.pi/2, 0, 0); o.location = (.66*math.cos(g), -.34, .66*math.sin(g)); wh.append(o)
wheel = parent(wh, 'wheel'); kids.append(wheel); door = parent(kids, 'door'); door.location = (-(RO+.30), 0, 0); hinge = parent([door], 'hinge'); hinge.location = C+Vector((RO+.30, -.02, 0))
for z in (-.75, .75): o = lathe('knuckle', bevelprof([(0, -.24), (.13, -.24), (.13, .24), (0, .24)], .02), dk, 64); o.location = C+Vector((RO+.30, -.10, z))
# ---- the table
wd = M('wood'); v = wd.obj(); g = wd.noise(3, 6, .6, v, (.6, 14, 14), 1.); wd.bsdf(Base_Color=wd.mix(wd.ramp(g, .35, .65), (.050, .030, .020), (.022, .014, .010)) if NIGHT else wd.mix(wd.ramp(g, .35, .65), (.20, .125, .080), (.12, .070, .044)), Roughness=wd.ramp(g, .3, .7, .28, .45), Normal=wd.bump(g, .002)); box('table', (5.2, 1.9, .07), (0, -3.3, .915), wd.m, .012)
TZ = .952; nx, ny = 160, 110; X, Y = np.meshgrid(np.linspace(-.75, .75, nx), np.linspace(-.5, .5, ny)); edge = np.clip((np.abs(X)-.60)/.15, 0, 1); Z = .006+.10*edge**2.2+.006*pnoise(X*3, Y*3, 4)*(1-edge)+.012*np.exp(-((Y-.0)/.012)**2)*.3
o = mesh('plan', np.stack([X*(1-.05*edge**2), Y, Z], -1).reshape(-1, 3), gridfaces(nx, ny), plan, uv=np.stack(np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, ny)), -1).reshape(-1, 2)); o.location = (-.16, -3.34, TZ); o.rotation_euler = (0, 0, math.radians(7))
rd = metal('pen', (.10, .10, .11), .3, .004, .3); o = lathe('pencil', bevelprof([(0, 0), (.0016, 0), (.011, .045), (.011, .42), (.009, .43), (0, .43)], .001), plain('pencil', (.70, .42, .04), .35, 0, Coat_Weight=.5), 6); o.rotation_euler = (math.pi/2, 0, math.radians(58)); o.location = (-.62, -3.60, TZ+.028)
for i, (x, y, z_) in enumerate(((1.18, -3.10, .5), (1.24, -3.02, -.3), (-1.36, -3.0, .9))): bundle(x, y, TZ, 2, z_)
bundle(1.20, -3.07, TZ+.10, 2, .2)
# a crane folded from a corner of the blueprint: the plan takes off
red = M('fold'); v = red.obj(); f = red.noise(180, 3, .7); g = red.n('SeparateXYZ', Vector=red.n('Mapping', vector_type='POINT', Vector=v, Rotation=(0, 0, .5), Scale=(26, 26, 26)).outputs[0]); ln = red.math('MAXIMUM', red.math('GREATER_THAN', red.math('FRACT', g.outputs[0]), .95), red.math('GREATER_THAN', red.math('FRACT', g.outputs[1]), .95))
red.bsdf(Base_Color=red.mix(ln, (.045, .20, .50), (.70, .80, .90)), Roughness=.62, Normal=red.bump(f, .0008))
def fold(name, P, F): o = mesh(name, P, F, red.m, False); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .0022; return o
body = fold('body', [(0, -.075, .06), (0, .075, .06), (-.045, 0, .01), (.045, 0, .01), (0, 0, .115), (0, -.23, .25), (0, .25, .235), (-.012, -.07, .085), (.012, -.07, .085), (-.012, .07, .085), (.012, .07, .085), (0, -.31, .205), (0, -.222, .222)],
            [(0, 2, 7), (0, 3, 8), (1, 2, 9), (1, 3, 10), (2, 4, 7), (3, 4, 8), (2, 4, 9), (3, 4, 10), (0, 7, 5), (0, 8, 5), (1, 9, 6), (1, 10, 6), (5, 11, 12)])
wings = []
for sx in (-1, 1): o = fold('wing', [(0, -.075, 0), (0, .075, 0), (sx*.17, -.050, .018), (sx*.17, .062, .018), (sx*.34, .040, -.004)], [(0, 1, 3, 2), (2, 3, 4)]); o.location = (sx*.010, 0, .085); wings.append(o)
bird = parent([body]+wings, 'bird'); bird.scale = (1.15,)*3
# ---- notes in the air
def curl(seed):
    n, m = 22, 10; u, w = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m)); q = np.random.default_rng(seed); a, b, c = q.normal(0, 1, 3); z = .030*a*u**2+.018*b*u*w+.016*c*np.sin(u*2.6+b)+.008*w**2
    me = mesh('nt', np.stack([u*NW/2*(1-.04*a*a*.5), w*NH/2, z], -1).reshape(-1, 3), gridfaces(n, m), note, uv=np.stack([(u+1)/2, (w+1)/2], -1).reshape(-1, 2)); d = me.data; bpy.data.objects.remove(me); return d
shapes = [curl(i) for i in range(12)]; NT = []
for i in range(230):
    o = bpy.data.objects.new('n', shapes[i % 12]); bpy.context.collection.objects.link(o); near = i % 9 == 0
    s0 = np.array([r.uniform(-.8, .8), r.uniform(2.4, 3.6), C.z+r.uniform(-.8, .8)]); end = np.array([r.normal(0, 2.5), r.uniform(-4.6, 1.2) if not near else r.uniform(-6.2, -4.8), r.uniform(.9, 4.1)])
    if near: end[0] = r.choice((-1, 1))*r.uniform(.7, 1.9); end[2] = r.uniform(1.2, 2.7)
    NT.append((o, s0, end, r.uniform(.40, .74), r.uniform(0, 6.3, 3), r.normal(0, 1, 3)*[5, 4, 5], r.uniform(0, 6.3)))
# ---- light
if NIGHT:
    flat((.006, .008, .011), 1); area((-4.5, -4.5, 4.2), (0, -1, 1.2), 1.6, 190, (.60, .78, 1.)); area((4.2, -2.6, 3.6), (0, 1.5, 1.6), 1.2, 230, (.70, .84, 1.)); area((.4, -3.5, 3.3), (0, -3.3, .95), .8, 42, (1., .78, .52)); warm = 760
else:
    flat((.80, .86, .94), .62); area((-5, -5, 5.5), (0, 0, 1.2), 4, 620, (1., .97, .92)); area((4.5, -3, 4.5), (0, 1.5, 1.6), 2, 300, (.9, .95, 1.)); warm = 620
gl = area((0, 3.5, 3.3), (0, 3.4, 0), 1.6, 1, (1., .74, .40)); out = area((0, 2.9, C.z), (0, -4, 1.0), 2.0, 1, (1., .72, .38)); out.visible_camera = False
cam = Cam([(0, (.95, -5.35, 1.72), (.02, -3.30, 1.02), 52, 2.35, 2.8), (.30, (.55, -6.1, 1.78), (-.30, -1.6, 1.38), 42, 3.4, 4), (.60, (.15, -7.0, 1.80), (-1.10, 1.5, 1.70), 34, 8.2, 5), (1, (-.15, -7.6, 1.95), (-1.35, 1.0, 1.85), 32, 7.4, 5)],
      [(0, (.75, -5.75, 1.95), (.04, -3.30, 1.02), 46, 2.7, 3), (.30, (.4, -6.9, 1.9), (0, -1.6, 1.5), 42, 4.2, 4), (.60, (.1, -8.6, 1.95), (.1, 1.5, 1.75), 40, 9.6, 5), (1, (-.1, -9.2, 2.05), (.1, 1.0, 1.9), 40, 9.0, 5)])
def fr(t):
    cam.at(t); un = float(smooth(.12, .36, t)); op = float(smooth(.36, .82, t)); wheel.rotation_euler = (0, -math.radians(400)*un, 0)
    for e in bolts: d = 1.40-.20*un; e.location = (d*math.cos(e['a']), .02, d*math.sin(e['a']))
    hinge.rotation_euler = (0, 0, math.radians(112*op)); lit = .02+.98*smooth(.36, .60, t); gl.data.energy = warm*lit; out.data.energy = warm*.55*float(smooth(.37, .66, t))
    fl = float(smooth(.52, 1., t)); bird.location = (lerp(.36, .62, fl), lerp(-3.92, -3.0, fl), TZ+.010+1.25*fl); bird.rotation_euler = (-.28*fl, .16*math.sin(fl*3), math.radians(lerp(-38, -72, fl)))
    for o, sx in zip(wings, (-1, 1)): o.rotation_euler = (0, sx*(.10-(.55*math.sin(t*36)*.8)*fl*(1-fl*.4)-.12*fl), 0)
    for o, s0, end, b, r0, w, ph in NT:
        p = (t-b)/(1.02-b); o.hide_render = p <= 0
        if p <= 0: continue
        e = 1-math.exp(-3.2*p); P = s0+(end-s0)*e/(1-math.exp(-3.2)); through = np.clip((2.4-P[1])/1.2, 0, 1); P[0] = P[0]*(.35+.65*through) if P[1] > 1.2 else P[0]; P[2] += .55*math.sin(math.pi*min(p, 1))+.05*math.sin(ph+p*7)
        if -4.4 < P[1] < -2.2 and abs(P[0]) < 2.8: P[2] = max(P[2], 1.25)
        o.location = P; o.rotation_euler = Euler([r0[i]+w[i]*e+.4*p*math.sin(ph+i) for i in range(3)])
if __name__ == '__main__': render('vault', 72, fr)
