"""The rider: Blender's CC0 human base mesh, posed on the bike by its joints, then dressed. Faces -x like the bike."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from bike import *
import glob
def V3(*a): return np.array(a, float)
def ik(a, b, l1, l2, pole):
    d = b-a; L = min(np.linalg.norm(d), (l1+l2)*.995); u = d/np.linalg.norm(d); k = (l1*l1-l2*l2+L*L)/(2*L); h = math.sqrt(max(l1*l1-k*k, 0)); p = pole-u*(pole@u); return a+u*k+p/np.linalg.norm(p)*h
def cloth(name, col, col2, scale=1., wr=.010, rough=.82):
    m = M(name); v = m.obj(); f = m.n('TexWave', Vector=v, Scale=260, Distortion=1.5, Detail=2).outputs[0]; big = m.noise(5, 5, .6, v); w = m.noise(15*scale, 4, .55, v, (1, 1, .45), 1.4)
    m.bsdf(Base_Color=m.mix(m.ramp(big, .35, .7), col, col2), Roughness=rough, Sheen_Weight=.25, Sheen_Roughness=.5, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', w, 1.), m.math('MULTIPLY', f, .025)), wr)); return m.m
def rider():
    f = glob.glob(os.path.expanduser('~/lokesh-portfolio/human/**/*.blend'), recursive=True)[0]
    with bpy.data.libraries.load(f) as (s, t): t.objects = ['GEO-body_male_realistic', 'GEO-body_male_realistic.eye.L', 'GEO-body_male_realistic.eye.R']
    TR = Matrix.Rotation(-math.pi/2, 4, 'Z') @ Matrix.Scale(1.03, 4); b = t.objects[0]; EY = [np.array([TR @ (Matrix.Translation(-b.location) @ e.matrix_basis @ v.co) for v in e.data.vertices]) for e in t.objects[1:]]
    for e in list(t.objects[1:]): bpy.data.objects.remove(e)
    bpy.context.collection.objects.link(b); b.modifiers.clear(); b.data.materials.clear(); b.data.transform(TR); b.matrix_world = Matrix()
    J = dict(hip=V3(.0, 0, .95), mid=V3(.0, 0, 1.16), neck=V3(.025, 0, 1.475), head=V3(-.01, 0, 1.56), top=V3(-.02, 0, 1.75))
    # joints in the standing pose, then where they go on the bike
    T = dict(hip=V3(.215, 0, 1.00), mid=V3(.185, 0, 1.22), neck=V3(.055, 0, 1.515), head=V3(.005, 0, 1.595), top=V3(-.035, 0, 1.78)); bones = [('spine', 'hip', 'mid', None), ('chest', 'mid', 'neck', 'spine'), ('neckb', 'neck', 'head', 'chest'), ('headb', 'head', 'top', 'neckb')]
    for s, n in ((1, 'L'), (-1, 'R')):
        J |= {'sh'+n: V3(.02, s*.185, 1.415), 'el'+n: V3(.035, s*.305, 1.145), 'wr'+n: V3(-.02, s*.405, .90), 'fi'+n: V3(-.05, s*.435, .74), 'th'+n: V3(.0, s*.095, .92), 'kn'+n: V3(-.02, s*.135, .505), 'an'+n: V3(.045, s*.165, .085), 'to'+n: V3(-.10, s*.20, .02)}
        l = lambda a, c: np.linalg.norm(J[a+n]-J[c+n]); sh = V3(.075, s*.190, 1.45); wr = V3(-.195, s*.385, 1.285); th = V3(.205, s*.095, .97); an = V3(.335, s*.175, .335)
        T |= {'sh'+n: sh, 'el'+n: ik(sh, wr, l('sh', 'el'), l('el', 'wr'), V3(.35, s*.9, -.75)), 'wr'+n: wr, 'fi'+n: wr+V3(-.15, s*-.01, -.045), 'th'+n: th, 'kn'+n: ik(th, an, l('th', 'kn'), l('kn', 'an'), V3(-1, s*.42, .35)), 'an'+n: an, 'to'+n: an+V3(-.155, s*.02, -.04)}
        bones += [('ua'+n, 'sh'+n, 'el'+n, 'chest'), ('fa'+n, 'el'+n, 'wr'+n, 'ua'+n), ('ha'+n, 'wr'+n, 'fi'+n, 'fa'+n), ('tg'+n, 'th'+n, 'kn'+n, 'spine'), ('sn'+n, 'kn'+n, 'an'+n, 'tg'+n), ('ft'+n, 'an'+n, 'to'+n, 'sn'+n)]
    A = bpy.data.armatures.new('rig'); r = bpy.data.objects.new('rig', A); bpy.context.collection.objects.link(r); bpy.context.view_layer.objects.active = r; bpy.ops.object.select_all(action='DESELECT'); r.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for n, a, c, p in bones:
        e = A.edit_bones.new(n); e.head, e.tail = J[a], J[c]; e.parent = A.edit_bones[p] if p else None
    bpy.ops.object.mode_set(mode='OBJECT'); b.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    W = np.zeros((len(b.data.vertices), len(bones))); ix = {b.vertex_groups[n].index: k for k, (n, *_) in enumerate(bones)}
    for v in b.data.vertices:
        for g in v.groups:
            if g.group in ix: W[v.index, ix[g.group]] = g.weight
    W /= W.sum(1, keepdims=True)+1e-9; P = np.array([v.co for v in b.data.vertices]); Q = np.zeros_like(P)
    for k, (n, a, c, p) in enumerate(bones):
        q = Vector(J[c]-J[a]).rotation_difference(Vector(T[c]-T[a])); R = np.array(q.to_matrix())
        if n[:2] in ('fa', 'ha'): R = R @ np.eye(3)
        Q += W[:, k:k+1]*((P-J[a]) @ R.T+T[a])
        if n == 'headb': eyes = [(e-J[a]) @ R.T+T[a] for e in EY]
    name = [x[0] for x in bones]; w = lambda *k: W[:, [i for i, n in enumerate(name) if any(n.startswith(q) for q in k)]].sum(1)
    b.modifiers.clear(); b.parent = None; b.data.vertices.foreach_set('co', Q.astype(np.float32).ravel()); b.data.update(); bpy.data.objects.remove(r)
    N = np.array([v.normal for v in b.data.vertices]); Q -= N*(w('chest', 'ua', 'spine')*.012+w('fa', 'tg')*.005)[:, None]      # a slimmer build
    F = [tuple(p.vertices) for p in b.data.polygons]; bpy.data.objects.remove(b); out = []
    def wear(nm, keep, th, mat, vox, sm, seed, amp, freq=9.):
        """One garment: the skin pushed out, sealed, smoothed until the anatomy is gone, then creased."""
        k = keep > .5; idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); Fk = [tuple(idx[list(f)]) for f in F if all(k[list(f)])]
        o = mesh(nm, Q[k]+N[k]*(th[k] if hasattr(th, '__len__') else th)[..., None] if hasattr(th, '__len__') else Q[k]+N[k]*th, Fk, mat); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bm.to_mesh(o.data)
        for kind, kw in (('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.5, iterations=sm))):
            q = o.modifiers.new('m', kind); [setattr(q, a, c) for a, c in kw.items()]; bpy.ops.object.modifier_apply(modifier=q.name)
        X = np.array([v.co for v in o.data.vertices]); Nn = np.array([v.normal for v in o.data.vertices]); jt = np.array([T[q] for q in T if q[:2] in ('el', 'kn', 'th', 'sh') or q == 'mid']); d = np.min(np.linalg.norm(X[:, None]-jt[None], axis=2), 1)
        c = 1-np.abs(fbm(X[:, 0]*freq+X[:, 2]*4, X[:, 2]*freq*1.5+X[:, 1]*freq, 3, seed)*2.2); X += Nn*(amp*(c-.6)*(.35+1.3*np.exp(-(d/.13)**2)))[:, None]
        o.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); o.data.update(); o.data.materials.clear(); o.data.materials.append(mat); out.append(o); return o
    sh = cloth('shirt', (.47, .385, .275), (.58, .49, .37), 1.2, .008, .88); pt = cloth('trousers', (.026, .020, .016), (.046, .036, .029), .8); gl = cloth('glove', (.030, .024, .020), (.050, .041, .034), 2., .003); st = cloth('shoe', (.20, .18, .155), (.30, .275, .24), 2., .003); wh = plain('sole', (.62, .60, .55), .7); dk = plain('hdark', (.02, .02, .022), .45); hr = plain('hair', (.012, .009, .008), .55, Specular_IOR_Level=.6)
    along = lambda a, c: ((Q-T[a])@(T[c]-T[a]))/((T[c]-T[a])@(T[c]-T[a]))
    fL, fR = along('elL', 'wrL'), along('elR', 'wrR'); fore = np.where(Q[:, 1] > 0, fL, fR); torso = w('chest', 'ua', 'spine'); arm = w('fa')
    collar = w('neckb', 'headb'); low = smooth(.95, .97, Q[:, 2])
    wear('shirt', np.maximum(torso*low*(collar < .55), (arm > .4)*(fore < .30)*(w('ha') < .3)), .024, sh, .008, 8, 3, .011, 8.); wear('trousers', w('tg', 'sn', 'spine')*(Q[:, 2] < 1.06), .021, pt, .009, 8, 5, .010)
    wear('shoes', w('ft'), .013, st, .006, 6, 7, .001)
    # skin: the head and the forearms
    sk = M('skin'); v = sk.obj(); n1 = sk.noise(60, 4, .6, v); n2 = sk.noise(9, 4, .6, v); hq = T['head']; sk.bsdf(Base_Color=sk.mix(sk.ramp(n2, .3, .7), (.300, .150, .082), (.375, .196, .112)), Roughness=.5, Specular_IOR_Level=.4, Subsurface_Weight=.12, Subsurface_Radius=(.012, .005, .003), Subsurface_Scale=1., Normal=sk.bump(n1, .0006))
    k = (w('neckb', 'headb') > .35) | ((arm > .35) & (fore > .15) & (fore < 1.05)); idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); o = mesh('skin', Q[k], [tuple(idx[list(f)]) for f in F if all(k[list(f)])], sk.m); subsurf(o, 1); out.append(o)
    for s, n in ((1, 'L'), (-1, 'R')):
        c = V3(-.275, s*.372, 1.250); a, e = T['wr'+n], T['el'+n]; u = (e-a)/np.linalg.norm(e-a); K = [tube('cuff', np.stack([a+u*x for x in (-.03, .0, .018, .024)]), np.array([.034, .036, .037, .033]), gl, 24)]
        K += [tube('palm', spline([a+u*.01, a*.5+c*.5+V3(0, 0, .022), c+V3(.004, 0, .030)], 14), np.linspace(.036, .034, 14), gl, 18)]
        for j in range(4):
            y = c[1]+(j-1.5)*.023; an_ = np.linspace(1.35, -2.4, 16); K += [tube('fing', np.stack([c[0]-.031*np.cos(an_-.35), np.full(16, y), c[2]+.031*np.sin(an_)], 1), np.linspace(.0145, .011, 16), gl, 12)]
        an_ = np.linspace(1.9, 4.6, 12); K += [tube('thumb', np.stack([c[0]-.030*np.cos(an_), np.full(12, c[1]-s*.056), c[2]+.030*np.sin(an_)], 1), .012, gl, 12)]
        # the sleeve rolled twice, just under the elbow
        for t_, r_ in ((.24, .060), (.30, .061), (.345, .057)): q = e-(e-a)*t_; r1, r2 = np.cross(u, [0, 0, 1.]), None; r1 /= np.linalg.norm(r1); r2 = np.cross(u, r1); th = np.linspace(0, 2*np.pi, 40, endpoint=False); K.append(tube('roll', q+r_*.88*(np.cos(th)[:, None]*r1+np.sin(th)[:, None]*r2)+u*(.006*np.sin(3*th+t_*9))[:, None], .0125, sh, 12, True))
        if s > 0:     # the watch
            q = a+u*.052; K += [tube('strap', np.stack([q-u*.010, q-u*.009, q+u*.009, q+u*.010]), np.array([.030, .0365, .0365, .030]), dk, 28)]; up = V3(-.2, .25, 1.); up -= u*(up@u); up /= np.linalg.norm(up); K += [cyl('case', q+up*.030, q+up*.047, .021, plain('case', (.10, .10, .11), .25, .9), 32), cyl('glass', q+up*.047, q+up*.048, .0175, plain('dial', (.01, .01, .012), .08), 32)]
        # cargo pocket on the outside of the thigh
        p0, p1 = T['th'+n], T['kn'+n]; ax = (p1-p0)/np.linalg.norm(p1-p0); q = p0*.38+p1*.62; oy = V3(0, s, 0); oy -= ax*(oy@ax); oy /= np.linalg.norm(oy); oz = np.cross(ax, oy); R = Matrix((ax, oy, oz)).transposed()
        for sz_, off_ in (((.17, .030, .15), 0.), ((.055, .038, .156), -.070)): o = box('pocket', sz_, q+oy*.082+ax*off_, pt, .010); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = R.to_quaternion(); K.append(o)
        # shoe sole, laces and a dark panel
        f0, f1 = T['an'+n], T['to'+n]; d = f1-f0; d[2] = 0; d /= np.linalg.norm(d); sel = w('ft'+n) > .6; X = Q[sel]; tt = (X-f0)@d; lo, hi = tt.min()-.012, tt.max()+.014; side_ = np.cross(d, [0, 0, 1.]); mid_ = float(np.median((X-f0)@side_)); th = np.linspace(0, 2*np.pi, 48, endpoint=False); z0 = X[:, 2].min()-.012
        gx = (lo+hi)/2+np.cos(th)*(hi-lo)/2; gy = mid_+np.sin(th)*.046*(1-.16*np.cos(th+math.pi)*.8); O = f0+gx[:, None]*d+gy[:, None]*side_; slope_ = np.interp(gx, [lo, hi], [X[tt < lo+.05][:, 2].min(), X[tt > hi-.06][:, 2].min()]); V = np.r_[np.c_[O[:, :2], slope_-.026], np.c_[O[:, :2], slope_+.008]]
        o = mesh('sole', V, [tuple(range(47, -1, -1)), tuple(range(48, 96))]+[(i, (i+1) % 48, (i+1) % 48+48, i+48) for i in range(48)], wh, False); bevel(o, .006, 3); K.append(o); out += K
    # collar: a soft stand with two points falling forward
    nk = T['neck']*.62+T['head']*.38+V3(.004, 0, -.028); th = np.linspace(-2.62, 2.62, 70); rows = []
    for t_, r_, z_ in ((0, .070, -.012), (.35, .067, .018), (.6, .071, .026), (.8, .080, .012), (1., .092, -.018)): fl_ = np.clip((np.abs(th)-1.9)/.7, 0, 1); rows.append(np.stack([nk[0]+np.cos(th)*(r_*1.02+.012*fl_*t_), nk[1]+np.sin(th)*r_, nk[2]+z_-.035*fl_*t_+.010*np.cos(th)-.012*np.abs(th)/2.6], 1))
    o = mesh('collar', np.concatenate(rows), gridfaces(70, 5), sh); subsurf(o, 2); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003; out.append(o)
    H = head(T, Q, w, F, hr, dk, sk.m, eyes)
    hd = parent(H, 'helmetg'); return parent(out+[hd], 'rider')
def head(T, Q, w, F, hr, dk, skin, eyes):
    """Open-face helmet over dark curls, round wire glasses, a moustache and a light beard"""
    g = np.random.default_rng(3); hd = w('headb') > .5; P = Q[hd]; top, bot = P[:, 2].max(), P[:, 2].min(); front = P[:, 0].min(); mid_ = P[(P[:, 2] > top-.16)]; cx = (mid_[:, 0].min()+mid_[:, 0].max())/2; ec = np.mean([e.mean(0) for e in eyes], 0); print('DBG head', np.round([front, top, bot, cx], 3), 'eyes', np.round([e.mean(0) for e in eyes], 3), flush=True)
    H = []; hc = V3(cx+.008, 0, ec[2]+.030); A, B, C = .134, .110, top-hc[2]+.026
    sh_ = M('shell'); v = sh_.obj(); y = sh_.n('SeparateXYZ', Vector=v).outputs[1]; stripe = sh_.ramp(sh_.math('ABSOLUTE', y), .021, .0195); thin = sh_.math('MULTIPLY', sh_.ramp(sh_.math('ABSOLUTE', sh_.math('SUBTRACT', sh_.math('ABSOLUTE', y), .029)), .0032, .0022), 1.)
    col = sh_.mix(sh_.math('MAXIMUM', stripe, thin), (.030, .042, .036), (.66, .58, .44)); sh_.bsdf(Base_Color=col, Roughness=sh_.ramp(sh_.noise(40, 5, .6, v), .3, .7, .24, .36), Coat_Weight=.7, Coat_Roughness=.12, Normal=sh_.bump(sh_.noise(90, 3, .5, v), .0002))
    a = np.linspace(0, 2*np.pi, 128, endpoint=False); da = np.abs((a-np.pi+np.pi) % (2*np.pi)-np.pi); da = np.abs(np.angle(np.exp(1j*(a-np.pi)))); vm = np.radians(np.interp(da, np.radians([0, 38, 52, 66, 84, 110, 150, 180]), [66, 67, 78, 112, 126, 126, 119, 117])); ker = np.array([1, 2, 3, 2, 1])/9; vm = np.convolve(np.r_[vm[-2:], vm, vm[:2]], ker, 'valid')
    def shell(k, t): vv = np.outer(t, vm); lo = np.clip(-np.cos(vv), 0, 1); return np.stack([hc[0]+k*A*np.sin(vv)*np.cos(a), hc[1]+k*B*np.sin(vv)*np.sin(a), hc[2]+k*C*np.cos(vv)*np.where(np.cos(vv) < 0, .98, 1)], -1), lo
    t = np.linspace(.002, 1, 60); O, _ = shell(1., t); I, _ = shell(.90, t[::-1]); o = mesh('helmet', np.concatenate([O, I]).reshape(-1, 3), gridfaces(128, 120, cu=True), sh_.m); o.data.materials.append(plain('lining', (.030, .026, .023), .95)); m_ = np.zeros((119, 128), np.int32); m_[60:] = 1; o.data.polygons.foreach_set('material_index', m_.ravel()); H.append(o)
    H.append(tube('rim', shell(.955, np.array([1.]))[0][0], .0075, dk, 12, True))
    pk = [];                                                                       # short snap-on peak
    for q in np.linspace(-1, 1, 25):
        for r_ in np.linspace(0, 1, 8): an = math.pi+q*.92; e_ = math.radians(60); base = np.array([hc[0]+1.01*A*math.sin(e_)*math.cos(an), 1.01*B*math.sin(e_)*math.sin(an), hc[2]+C*math.cos(e_)]); pk.append(base+np.array([-.062*r_*(1-.45*q*q), 0, -.004*r_-.010*r_*r_+.004*(1-q*q)]))
    o = mesh('peak', np.array(pk), gridfaces(8, 25), dk); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; H.append(o)
    for s in (1, -1):
        for q in (.86, 0., -.86): an = math.pi+q; e_ = math.radians(58); H.append(cyl('snap', V3(hc[0]+1.0*A*math.sin(e_)*math.cos(an), 1.0*B*math.sin(e_)*math.sin(an), hc[2]+C*math.cos(e_)), V3(hc[0]+1.05*A*math.sin(e_)*math.cos(an), 1.05*B*math.sin(e_)*math.sin(an), hc[2]+1.02*C*math.cos(e_)), .0065, plain('chrome', (.7, .7, .7), .2, 1.), 16)) if s > 0 else None
        jaw = P[np.abs(P[:, 2]-(ec[2]-.105)) < .012]; jy = np.abs(jaw[:, 1]).max(); H.append(tube('strap', spline([V3(cx+.004, s*B*.88, ec[2]-.045), V3(cx-.014, s*(jy+.010), ec[2]-.095), V3(cx-.036, s*.030, ec[2]-.142), V3(cx-.038, 0, ec[2]-.146)], 24), .0055, dk, 8))
    # eyes, lids of the glasses, brows
    ew, iris = plain('eye', (.40, .37, .34), .2), plain('iris', (.018, .010, .007), .08); wire = plain('wire', (.030, .028, .026), .25, .8); lens_ = M('lens'); lens_.surf(lens_.n('MixShader', Fac=.07, Shader=lens_.n('BsdfTransparent').outputs[0], Shader_001=lens_.n('BsdfGlossy', Roughness=.02).outputs[0]).outputs[0])
    gx_ = min(e[:, 0].min() for e in eyes)-.016
    for e in eyes:
        c = e.mean(0); r = (e[:, 2].max()-e[:, 2].min())/2; s = np.sign(c[1]); b = mesh('ball', *ball(c, r*.95), ew); H += [b, mesh('iris', *ball(c+V3(-r*.36, 0, -r*.04), r*.655), iris)]
        gc = V3(gx_, c[1]*1.04, c[2]-.004); th = np.linspace(0, 2*np.pi, 48, endpoint=False); ring = np.stack([gc[0]+.10*np.abs(np.cos(th)*.024*(np.cos(th)*s > 0)), gc[1]+.0245*np.cos(th), gc[2]+.0225*np.sin(th)], 1); H += [tube('rimg', ring, .0013, wire, 8, True), mesh('lens', np.r_[ring, [gc]], [(i, (i+1) % 48, 48) for i in range(48)], lens_.m)]
        H += [tube('temple', spline([gc+V3(.002, s*.0245, .006), gc+V3(.012, s*.034, .007), V3(cx-.02, s*(np.abs(P[:, 1]).max()*.93), gc[2]+.006), V3(cx+.02, s*(np.abs(P[:, 1]).max()*.93), gc[2]+.0)], 20), .0013, wire, 6)]
        br = np.linspace(-1, 1, 14); H.append(tube('brow', np.stack([surf(P, c[1]+br*.017, c[2]+.021+.004*(1-br**2)-.002*br*s)-.0, c[1]+br*.017, c[2]+.021+.004*(1-br**2)-.002*br*s], 1), .0036*(1-.55*np.abs(br)), hr, 8))
    H.append(tube('bridge', spline([V3(gx_, eyes[0].mean(0)[1]*.26, ec[2]-.002), V3(gx_-.003, 0, ec[2]+.001), V3(gx_, -eyes[0].mean(0)[1]*.26, ec[2]-.002)], 10), .0013, wire, 6))
    # moustache, chin and jaw hair: short strands planted on the skin
    f = np.abs(P[:, 1]); nose = P[(f < .01) & (P[:, 2] < ec[2]-.01) & (P[:, 2] > ec[2]-.06)]; nz = nose[nose[:, 0].argmin()][2]; print('DBG nose', round(float(nz), 3), flush=True); L = []
    for k in range(2600):
        u_ = g.random()
        if u_ < .48: y_ = g.normal(0, .0135); z_ = nz-.0175-.25*abs(y_)+g.normal(0, .0024); d_, ln = V3(-.35, np.sign(y_)*.8, -.75), .010
        elif u_ < .72: y_ = g.normal(0, .010); z_ = nz-.062+g.normal(0, .0075); d_, ln = V3(-.35, y_*8, -1.), .008
        else: y_ = np.sign(g.normal())*g.uniform(.012, .048); z_ = nz-.066+.75*(abs(y_)-.012)+g.normal(0, .006); d_, ln = V3(-.2, 0, -1.), .0045
        if abs(y_) > .052: continue
        x_ = float(surf(P, np.array([y_]), np.array([z_]))[0]); p_ = V3(x_-.0005, y_, z_); L.append((p_, p_+d_/np.linalg.norm(d_)*ln*g.uniform(.6, 1.1)))
    for sg in (1, -1): yy = np.linspace(.001, .030, 14)*sg; zz = nz-.0165-.10*np.abs(yy)-6.*yy**2; H.append(tube('tache', np.stack([surf(P, yy, zz)-.0012, yy, zz], 1), .0052*(1-.8*(np.abs(yy)/.030)**2), hr, 10))
    V, Fc = [], []
    for i, (p_, q_) in enumerate(L): e_ = V3(0, .0008, 0); V += [p_-e_, p_+e_, q_]; Fc.append((3*i, 3*i+1, 3*i+2))
    H.append(mesh('beard', V, Fc, hr, False))
    # curls escaping at the back, the sides and under the peak
    for k in range(330):
        an = g.uniform(-2.25, 2.25) if k < 270 else math.pi+g.uniform(-.75, .75); fr = abs(np.angle(np.exp(1j*(an-math.pi)))) < 1.
        lim = float(np.interp(an % (2*np.pi), a, vm)); vv = lim+(g.uniform(-.06, .30) if not fr else g.uniform(-.05, .10)); kk = .80 if not fr else .885; c = V3(hc[0]+kk*A*math.sin(vv)*math.cos(an), kk*B*math.sin(vv)*math.sin(an), hc[2]+C*.92*math.cos(vv)); ax = g.normal(size=3); ax /= np.linalg.norm(ax); r1 = np.cross(ax, g.normal(size=3)); r1 /= np.linalg.norm(r1); r2 = np.cross(ax, r1); th = np.linspace(0, g.uniform(6, 13), 22); r_ = g.uniform(.0065, .0125)*(1-.25*th/13); H.append(tube('curl', c+(np.cos(th)*r_)[:, None]*r1+(np.sin(th)*r_)[:, None]*r2+(th*.0011)[:, None]*ax, g.uniform(.0016, .0028), hr, 5))
    return H
def ball(c, r, n=24):
    u, v = np.meshgrid(np.linspace(0, 2*np.pi, n, endpoint=False), np.linspace(.02, np.pi-.02, n)); return np.stack([c[0]+r*np.sin(v)*np.cos(u), c[1]+r*np.sin(v)*np.sin(u), c[2]+r*np.cos(v)], -1).reshape(-1, 3), gridfaces(n, n, cu=True)
def surf(P, y, z):
    """How far forward the face reaches at a point seen from the front"""
    y, z = np.atleast_1d(y), np.atleast_1d(z); f = P[P[:, 0] < P[:, 0].min()+.12]; d = (f[None, :, 1]-y[:, None])**2+(f[None, :, 2]-z[:, None])**2; w_ = np.exp(-d/.004**2)+1e-9; w_ *= np.exp(-(f[None, :, 0]-P[:, 0].min())/.03); return (w_*f[None, :, 0]).sum(1)/w_.sum(1)
if __name__ == '__main__':
    sc = reset(); root, st, wf, wr = bike(.6); r = rider(); r.parent = root; sky(38, 40, .10)
    mesh('fl', [(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [(0, 1, 2, 3)], plain('f', (.16, .16, .15), .9))
    cam = Cam([(0, (-3.3, 3.2, 1.3), (0, 0, .82), 48, None, 11), (.2, (.1, 4.8, 1.2), (0, 0, .85), 48, None, 11), (.4, (3.9, 2.0, 1.6), (0, 0, .85), 48, None, 11), (.6, (-1.3, .55, 1.75), (-.05, 0, 1.70), 60, None, 16), (.8, (1.0, 1.0, 1.9), (0, 0, 1.55), 45, None, 16), (1, (-1.9, -1.9, 1.7), (-.05, 0, 1.25), 50, None, 11)]); render('rider', 6, cam.at)
