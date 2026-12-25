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
    T = dict(hip=V3(.235, 0, 1.000), mid=V3(.288, 0, 1.206), neck=V3(.238, 0, 1.508), head=V3(.200, 0, 1.584), top=V3(.188, 0, 1.774)); bones = [('spine', 'hip', 'mid', None), ('chest', 'mid', 'neck', 'spine'), ('neckb', 'neck', 'head', 'chest'), ('headb', 'head', 'top', 'neckb')]
    for s, n in ((1, 'L'), (-1, 'R')):
        J |= {'sh'+n: V3(.02, s*.185, 1.415), 'el'+n: V3(.035, s*.305, 1.145), 'wr'+n: V3(-.02, s*.405, .90), 'fi'+n: V3(-.05, s*.435, .74), 'th'+n: V3(.0, s*.095, .92), 'kn'+n: V3(-.02, s*.135, .505), 'an'+n: V3(.045, s*.165, .085), 'to'+n: V3(-.10, s*.20, .02)}
        l = lambda a, c: np.linalg.norm(J[a+n]-J[c+n]); sh = V3(.246, s*.186, 1.428); th = V3(.235, s*.100, .970); an = V3(.300, s*.185, .335); knee = ik(th, an, l('th', 'kn'), l('kn', 'an'), V3(-1, s*.62, .35))
        leg = (knee-th)/np.linalg.norm(knee-th); lift = V3(-.35, -.25, 1.); lift -= leg*(lift@leg); lift /= np.linalg.norm(lift)
        wr = V3(-.190, .385, 1.288) if s > 0 else th*.62+knee*.38+lift*.128      # one hand on the throttle, the other resting on the leg
        T |= {'sh'+n: sh, 'el'+n: ik(sh, wr, l('sh', 'el'), l('el', 'wr'), V3(.25, s*.55, -1.) if s > 0 else V3(.75, -.85, .05)), 'wr'+n: wr, 'fi'+n: wr+(V3(-.15, -.01, -.045) if s > 0 else leg*.146-lift*.018), 'th'+n: th, 'kn'+n: knee, 'an'+n: an, 'to'+n: an+V3(-.155, s*.02, -.04)}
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
    # turn the resting hand so the palm lies on the leg
    hw = w('haR'); hq = Q[hw > .9]; ax_ = T['fiR']-T['wrR']; ax_ = ax_/np.linalg.norm(ax_); flat = np.linalg.svd(hq-hq.mean(0), full_matrices=False)[2][2]; flat = flat-ax_*(flat@ax_); flat /= np.linalg.norm(flat); flat *= -np.sign(flat[1]); up_ = lift-ax_*(lift@ax_); up_ /= np.linalg.norm(up_)
    an_ = math.atan2(np.cross(flat, up_)@ax_, flat@up_)*np.clip(hw*1.15, 0, 1); d_ = Q-T['wrR']; ca, sa = np.cos(an_)[:, None], np.sin(an_)[:, None]; Q = T['wrR']+d_*ca+np.cross(ax_, d_)*sa+(d_@ax_)[:, None]*ax_*(1-ca); print('DBG hand', round(math.degrees(an_.min()), 1), round(math.degrees(an_.max()), 1))
    b.modifiers.clear(); b.parent = None; b.data.vertices.foreach_set('co', Q.astype(np.float32).ravel()); b.data.update(); bpy.data.objects.remove(r)
    N = np.array([v.normal for v in b.data.vertices]); Q -= N*(w('chest', 'ua', 'spine')*.012+w('tg')*.005-w('fa')*.0065-w('ha')*.0035)[:, None]      # a slimmer build
    F = [tuple(p.vertices) for p in b.data.polygons]; bpy.data.objects.remove(b); out = []
    def wear(nm, keep, th, mat, vox, sm, seed, amp, freq=9.):
        """One garment: the skin pushed out, sealed, smoothed until the anatomy is gone, then creased."""
        k = keep > .5; idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); Fk = [tuple(idx[list(f)]) for f in F if all(k[list(f)])]
        o = mesh(nm, Q[k]+N[k]*(th[k] if hasattr(th, '__len__') else th)[..., None] if hasattr(th, '__len__') else Q[k]+N[k]*th, Fk, mat); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bm.to_mesh(o.data)
        for kind, kw in (('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.5, iterations=sm))):
            q = o.modifiers.new('m', kind); [setattr(q, a, c) for a, c in kw.items()]; bpy.ops.object.modifier_apply(modifier=q.name)
        X = np.array([v.co for v in o.data.vertices]); Nn = np.array([v.normal for v in o.data.vertices]); jt = np.array([T[q] for q in T if q[:2] in ('el', 'kn', 'th') or q == 'mid']); d = np.min(np.linalg.norm(X[:, None]-jt[None], axis=2), 1)
        c = 1-np.abs(fbm(X[:, 0]*freq+X[:, 2]*4, X[:, 2]*freq*1.5+X[:, 1]*freq, 3, seed)*2.2); X += Nn*(amp*(c-.6)*(.35+1.3*np.exp(-(d/.13)**2)))[:, None]
        o.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); o.data.update(); o.data.materials.clear(); o.data.materials.append(mat); out.append(o); return o
    sh = cloth('shirt', (.082, .078, .042), (.122, .114, .064), 1.2, .008, .88); pt = cloth('trousers', (.026, .020, .016), (.046, .036, .029), .8); gl = plain('glove', (.013, .013, .014), .52, 0, Specular_IOR_Level=.5, Sheen_Weight=.15); gh = plain('guard', (.020, .020, .021), .26, 0, Coat_Weight=.4); st = cloth('shoe', (.20, .18, .155), (.30, .275, .24), 2., .003); wh = plain('sole', (.62, .60, .55), .7); dk = plain('hdark', (.02, .02, .022), .45); hr = plain('hair', (.012, .009, .008), .55, Specular_IOR_Level=.6)
    along = lambda a, c: ((Q-T[a])@(T[c]-T[a]))/((T[c]-T[a])@(T[c]-T[a]))
    fL, fR = along('elL', 'wrL'), along('elR', 'wrR'); fore = np.where(Q[:, 1] > 0, fL, fR); torso = w('chest', 'ua', 'spine'); arm = w('fa')
    collar = w('neckb', 'headb'); low = smooth(.95, .97, Q[:, 2])
    wear('shirt', np.maximum(torso*low*(collar < .55), (arm > .4)*(fore < .30)*(w('ha') < .3)), .017, sh, .007, 9, 3, .009, 8.); wear('trousers', w('tg', 'sn', 'spine')*(Q[:, 2] < 1.06), .021, pt, .009, 8, 5, .010)
    wear('shoes', w('ft'), .013, st, .006, 6, 7, .001)
    # skin: the head and the forearms
    sk = M('skin'); v = sk.obj(); n1 = sk.noise(60, 4, .6, v); n2 = sk.noise(9, 4, .6, v); hq = T['head']; sk.bsdf(Base_Color=sk.mix(sk.ramp(n2, .3, .7), (.280, .130, .066), (.325, .156, .081)), Roughness=.5, Specular_IOR_Level=.4, Subsurface_Weight=.12, Subsurface_Radius=(.012, .005, .003), Subsurface_Scale=1., Normal=sk.bump(n1, .0006))
    k = ((arm > .35) & (fore > .15) & (fore < 1.05)) | ((w('haR', 'faR') > .5) & (fore > .15) & (w('haR') < .6)); idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); o = mesh('skin', Q[k], [tuple(idx[list(f)]) for f in F if all(k[list(f)])], sk.m); subsurf(o, 1); out.append(o)
    k = w('haR') > .45; idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); o = mesh('glove', Q[k]+N[k]*.0050, [tuple(idx[list(f)]) for f in F if all(k[list(f)])], gl); subsurf(o, 1); out.append(o)
    for s, n in ((1, 'L'), (-1, 'R')):
        c = V3(-.275, s*.372, 1.250); a, e = T['wr'+n], T['el'+n]; u = (e-a)/np.linalg.norm(e-a)
        if s < 0:     # follow the arm as it really lies, not the bone inside it
            side_a = (Q[:, 1] < 0) & (arm > .4); ca_, cb_ = (Q[side_a & (fR > p_) & (fR < q_)].mean(0) for p_, q_ in ((.92, 1.02), (.66, .78))); u = (cb_-ca_)/np.linalg.norm(cb_-ca_); a = ca_+u*.004
        K = [tube('cuff', np.stack([a+u*x for x in (-.034, -.01, .015, .045, .068, .074)]), np.array([.035, .040, .0415, .046, .050, .044]), gl, 28), tube('strap', np.stack([a+u*x for x in (.004, .006, .026, .028)]), np.array([.041, .0445, .0465, .042]), gh, 28)]
        if s > 0:
            K += [tube('palm', spline([a+u*.01, a*.5+c*.5+V3(0, 0, .022), c+V3(.004, 0, .030)], 14), np.linspace(.041, .039, 14), gl, 18)]
            for j in range(4):
                y = c[1]+(j-1.5)*.023; an_ = np.linspace(1.35, -2.4, 16); K += [tube('fing', np.stack([c[0]-.031*np.cos(an_-.35), np.full(16, y), c[2]+.031*np.sin(an_)], 1), np.linspace(.0172, .0135, 16), gl, 12)]
            an_ = np.linspace(1.9, 4.6, 12); K += [tube('thumb', np.stack([c[0]-.030*np.cos(an_), np.full(12, c[1]-s*.058), c[2]+.030*np.sin(an_)], 1), .0145, gl, 12), box('guard', (.040, .078, .014), c+V3(.010, 0, .052), gh, .006)]
        # the sleeve rolled twice, just under the elbow
        for t_, r_ in ((.24, .060), (.30, .061), (.345, .057)): q = e-(e-a)*t_; r1, r2 = np.cross(u, [0, 0, 1.]), None; r1 /= np.linalg.norm(r1); r2 = np.cross(u, r1); th = np.linspace(0, 2*np.pi, 40, endpoint=False); K.append(tube('roll', q+r_*.88*(np.cos(th)[:, None]*r1+np.sin(th)[:, None]*r2)+u*(.006*np.sin(3*th+t_*9))[:, None], .0125, sh, 12, True))
        # cargo pocket on the outside of the thigh
        p0, p1 = T['th'+n], T['kn'+n]; ax = (p1-p0)/np.linalg.norm(p1-p0); q = p0*.38+p1*.62; oy = V3(0, s, 0); oy -= ax*(oy@ax); oy /= np.linalg.norm(oy); oz = np.cross(ax, oy); R = Matrix((ax, oy, oz)).transposed()
        for sz_, off_ in (((.17, .030, .15), 0.), ((.055, .038, .156), -.070)): o = box('pocket', sz_, q+oy*.082+ax*off_, pt, .010); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = R.to_quaternion(); K.append(o)
        # shoe sole, laces and a dark panel
        f0, f1 = T['an'+n], T['to'+n]; d = f1-f0; d[2] = 0; d /= np.linalg.norm(d); sel = w('ft'+n) > .6; X = Q[sel]; tt = (X-f0)@d; lo, hi = tt.min()-.012, tt.max()+.014; side_ = np.cross(d, [0, 0, 1.]); mid_ = float(np.median((X-f0)@side_)); th = np.linspace(0, 2*np.pi, 48, endpoint=False); z0 = X[:, 2].min()-.012
        gx = (lo+hi)/2+np.cos(th)*(hi-lo)/2; gy = mid_+np.sin(th)*.046*(1-.16*np.cos(th+math.pi)*.8); O = f0+gx[:, None]*d+gy[:, None]*side_; slope_ = np.interp(gx, [lo, hi], [X[tt < lo+.05][:, 2].min(), X[tt > hi-.06][:, 2].min()]); V = np.r_[np.c_[O[:, :2], slope_-.026], np.c_[O[:, :2], slope_+.008]]
        o = mesh('sole', V, [tuple(range(47, -1, -1)), tuple(range(48, 96))]+[(i, (i+1) % 48, (i+1) % 48+48, i+48) for i in range(48)], wh, False); bevel(o, .006, 3); K.append(o); out += K
    # collar: a soft stand with two points falling forward
    nk = T['neck']*.62+T['head']*.38+V3(.004, 0, -.028); th = np.linspace(-2.42, 2.42, 70); rows = []
    for t_, r_, z_ in ((0, .070, -.012), (.35, .067, .018), (.6, .071, .026), (.8, .080, .012), (1., .092, -.018)): fl_ = np.clip((np.abs(th)-1.6)/.82, 0, 1); rows.append(np.stack([nk[0]+np.cos(th)*(r_*1.02+.012*fl_*t_), nk[1]+np.sin(th)*r_, nk[2]+z_-.052*fl_*t_+.010*np.cos(th)-.012*np.abs(th)/2.4], 1))
    o = mesh('collar', np.concatenate(rows), gridfaces(70, 5), sh); subsurf(o, 2); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003; out.append(o)
    # the top buttons are open: skin in a V, edged by the shirt front
    from mathutils.bvhtree import BVHTree
    so = out[0]; tree = BVHTree.FromPolygons([v.co[:] for v in so.data.vertices], [tuple(q.vertices) for q in so.data.polygons]); zt, dp = T['neck'][2]+.006, .118
    def on(y, z, up): h = tree.ray_cast(Vector((-1., y, z)), Vector((1, 0, 0)))[0]; return V3((h[0] if h else T['neck'][0]-.05)-up, y, z)
    U, Vv = np.meshgrid(np.linspace(-1, 1, 15), np.linspace(0, 1, 15)); wd = lambda t: .046*(1-t)**.8+.0015
    o = mesh('chest', np.array([on(a*wd(b_), zt-dp*b_, .0025+.007*(1-b_)**4) for a, b_ in zip(U.ravel(), Vv.ravel())]), gridfaces(15, 15), sk.m); subsurf(o, 1); out.append(o)
    for q in (1, -1): L_ = np.array([on(q*(wd(t)+.004), zt-dp*t, .004+.007*(1-t)**4) for t in np.linspace(0, 1, 16)]); out.append(tube('placket', spline(L_, 30), .0065, sh, 10))
    for z in (1.31, 1.22, 1.13): c = on(0, z+.02, .002); out.append(cyl('button', c, c-V3(.003, 0, 0), .0055, plain('button', (.10, .07, .045), .5), 16))
    from helmet import helmet
    H = helmet(T, Q, w, F, eyes, sk.m); pv = T['neck']; hd = bpy.data.objects.new('headg', None); bpy.context.collection.objects.link(hd); hd.location = pv; hd.scale = (1.,)*3
    for o in H: o.parent = hd; o.matrix_parent_inverse = Matrix.Translation(-Vector(pv))
    return parent(out+[hd], 'rider')
def ball(c, r, n=24):
    u, v = np.meshgrid(np.linspace(0, 2*np.pi, n, endpoint=False), np.linspace(.02, np.pi-.02, n)); return np.stack([c[0]+r*np.sin(v)*np.cos(u), c[1]+r*np.sin(v)*np.sin(u), c[2]+r*np.cos(v)], -1).reshape(-1, 3), gridfaces(n, n, cu=True)
def surf(P, y, z):
    """How far forward the face reaches at a point seen from the front"""
    y, z = np.atleast_1d(y), np.atleast_1d(z); f = P[P[:, 0] < P[:, 0].min()+.12]; d = (f[None, :, 1]-y[:, None])**2+(f[None, :, 2]-z[:, None])**2; w_ = np.exp(-d/.004**2)+1e-9; w_ *= np.exp(-(f[None, :, 0]-P[:, 0].min())/.03); return (w_*f[None, :, 0]).sum(1)/w_.sum(1)
if __name__ == '__main__':
    sc = reset(); root, st, wf, wr = bike(.6); r = rider(); r.parent = root; sky(38, 40, .10)
    mesh('fl', [(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [(0, 1, 2, 3)], plain('f', (.16, .16, .15), .9))
    hx, hz = .17, 1.70
    cam = Cam([(0, (-3.6, 3.0, 1.35), (0, 0, .92), 48, None, 11), (.166, (.1, 4.8, 1.2), (0, 0, .92), 48, None, 11), (.333, (hx-1.35, .0, hz), (hx, 0, hz), 70, None, 16), (.5, (hx-.95, -.95, hz+.03), (hx, 0, hz), 70, None, 16), (.666, (hx, -1.35, hz), (hx, 0, hz), 70, None, 16), (.833, (hx+.95, .95, hz+.1), (hx, 0, hz-.05), 60, None, 16), (1, (-1.9, -2.1, 1.7), (.05, 0, 1.3), 50, None, 11)]); render('rider', 7, cam.at)
