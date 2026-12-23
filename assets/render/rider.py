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
    with bpy.data.libraries.load(f) as (s, t): t.objects = ['GEO-body_male_realistic']
    b = t.objects[0]; bpy.context.collection.objects.link(b); b.modifiers.clear(); b.data.materials.clear(); b.data.transform(Matrix.Rotation(-math.pi/2, 4, 'Z') @ Matrix.Scale(1.03, 4)); b.matrix_world = Matrix()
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
    name = [x[0] for x in bones]; w = lambda *k: W[:, [i for i, n in enumerate(name) if any(n.startswith(q) for q in k)]].sum(1)
    b.modifiers.clear(); b.parent = None; b.data.vertices.foreach_set('co', Q.astype(np.float32).ravel()); b.data.update(); bpy.data.objects.remove(r)
    N = np.array([v.normal for v in b.data.vertices]); F = [tuple(p.vertices) for p in b.data.polygons]; bpy.data.objects.remove(b); out = []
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
    jk = cloth('jacket', (.030, .040, .038), (.050, .062, .058)); pt = cloth('pants', (.026, .026, .028), (.048, .047, .048), .8); bt = plain('boot', (.022, .019, .017), .55); gl = cloth('glove', (.018, .018, .019), (.03, .03, .031), 2., .003); hv = plain('trim', (.80, .25, .05), .6)
    wear('jacket', w('chest', 'ua', 'fa', 'spine')*(Q[:, 2] > .99)+w('neckb')*(Q[:, 2] < 1.56), .021, jk, .009, 9, 3, .010); wear('pants', w('tg', 'sn', 'spine')*(Q[:, 2] < 1.10), .017, pt, .009, 7, 5, .008)
    wear('boots', np.maximum(w('ft'), w('sn')*(Q[:, 2] < .56)), .023, bt, .0075, 6, 7, .001); wear('neck', w('neckb'), .012, pt, .008, 6, 8, .004)
    for s, n in ((1, 'L'), (-1, 'R')):
        c = V3(-.275, s*.372, 1.250); a, e = T['wr'+n], T['el'+n]; u = (e-a)/np.linalg.norm(e-a); K = [tube('cuff', np.stack([a+u*x for x in (-.03, .02, .07, .10)]), np.array([.036, .041, .048, .046]), gl, 20)]
        K += [tube('palm', spline([a+u*.01, a*.5+c*.5+V3(0, 0, .022), c+V3(.004, 0, .030)], 14), np.linspace(.036, .034, 14), gl, 18)]
        for j in range(4):
            y = c[1]+(j-1.5)*.023; an_ = np.linspace(1.35, -2.4, 16); K += [tube('fing', np.stack([c[0]-.031*np.cos(an_-.35), np.full(16, y), c[2]+.031*np.sin(an_)], 1), np.linspace(.0145, .011, 16), gl, 12)]
        an_ = np.linspace(1.9, 4.6, 12); K += [tube('thumb', np.stack([c[0]-.030*np.cos(an_), np.full(12, c[1]-s*.056), c[2]+.030*np.sin(an_)], 1), .012, gl, 12)]
        out += K
        # armour at the shoulder and elbow, a reflective band on the arm
        q = T['el'+n]*.42+T['sh'+n]*.58; d = (T['el'+n]-T['sh'+n]); d /= np.linalg.norm(d); out += [tube('band', np.stack([q-d*.009, q+d*.009]), .066, hv, 32)]
    # helmet: adventure shell with a chin bar, peak and dark visor
    hc = (T['head']+T['top'])/2+V3(-.012, 0, -.040); sh_ = M('shell'); v = sh_.obj(); sh_.bsdf(Base_Color=(.72, .70, .66), Roughness=.28, Coat_Weight=.6, Coat_Roughness=.05); dk = plain('hdark', (.02, .02, .022), .4); vz = plain('visor', (.012, .013, .016), .06, 0, Coat_Weight=1.)
    u, vv = np.meshgrid(np.linspace(0, 2*np.pi, 96, endpoint=False), np.linspace(0, np.pi, 60)); sx, sy, sz = np.sin(vv)*np.cos(u), np.sin(vv)*np.sin(u), np.cos(vv); fr = np.clip(-sx, 0, 1)
    low = np.clip(-sz, 0, 1); R_ = 1+.34*fr**1.5*np.clip(low*1.9, 0, 1)-.06*low*(1-fr); HX = np.stack([sx*.146*R_, sy*.121*(1-.12*low-.10*fr*low), sz*.138*np.where(sz < 0, 1.10, 1.)], -1); HX[..., 2] += .012*np.clip(sx, 0, 1)*low; keep = (sz > -.86)
    eye = (fr > .60) & (sz < .34) & (sz > -.34) & (np.abs(sy) < .80); HX[eye] *= .955
    o = mesh('helmet', (HX+hc).reshape(-1, 3), gridfaces(96, 60, cu=True), sh_.m); o.data.materials.append(vz); e_ = eye.reshape(-1); fi = np.array([p.vertices[:] for p in o.data.polygons]); o.data.polygons.foreach_set('material_index', (e_[fi].mean(1) > .5).astype(np.int32)); subsurf(o, 1); H = [o]
    pk = [];
    for a in np.linspace(-1, 1, 21):
        for t_ in np.linspace(0, 1, 9): pk.append(hc+V3(-.118-.115*t_*(1-.25*a*a), a*(.098-.022*t_), .070+.030*t_-.030*a*a-.018*t_**2))
    o = mesh('peak', np.array(pk), gridfaces(9, 21), sh_.m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .005; H += [o]
    H += [tube('gasket', np.stack([hc+V3(-math.sqrt(max(0, 1-(.80*math.sin(a))**2-(.34*math.cos(a))**2))*.143-.002, .80*math.sin(a)*.122, .34*math.cos(a)*.140) for a in np.linspace(0, 2*np.pi, 64, endpoint=False)]), .005, dk, 8, True), cyl('hinge', hc+V3(-.01, .121, .02), hc+V3(-.01, .131, .02), .020, dk), cyl('hinge', hc+V3(-.01, -.121, .02), hc+V3(-.01, -.131, .02), .020, dk)]
    hd = parent(H, 'helmetg'); return parent(out+[hd], 'rider')
if __name__ == '__main__':
    sc = reset(); root, st, wf, wr = bike(.6); r = rider(); r.parent = root; sky(38, 40, .10)
    mesh('fl', [(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [(0, 1, 2, 3)], plain('f', (.16, .16, .15), .9))
    cam = Cam([(0, (-3.3, 3.2, 1.3), (0, 0, .82), 48, None, 11), (.33, (.1, 4.8, 1.2), (0, 0, .85), 48, None, 11), (.66, (3.9, 2.0, 1.6), (0, 0, .85), 48, None, 11), (1, (-1.9, -1.9, 1.7), (-.05, 0, 1.25), 50, None, 11)]); render('rider', 4, cam.at)
