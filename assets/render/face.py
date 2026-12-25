"""Lokesh's head, drawn the way the approved sketch draws it: a long slim face, strong brows, round wire glasses, a moustache,
a chin beard and medium curly hair with short sides. An animated-film character, not a copy of a photograph."""
from kit import *
def V3(*a): return np.array(a, float)
def ball(c, r, n=32):
    u, v = np.meshgrid(np.linspace(0, 2*np.pi, n, endpoint=False), np.linspace(.02, np.pi-.02, n)); return np.stack([c[0]+r*np.sin(v)*np.cos(u), c[1]+r*np.sin(v)*np.sin(u), c[2]+r*np.cos(v)], -1).reshape(-1, 3), gridfaces(n, n, cu=True)
def strands(name, L, rad, mat, taper=.75):
    """L is (n, k, 3); drawn as true hair curves"""
    n, k, _ = L.shape; d = bpy.data.hair_curves.new(name); d.add_curves([k]*n); d.points.foreach_set('position', L.astype(np.float32).ravel()); r = np.broadcast_to(np.asarray(rad).reshape(-1, 1), (n, k))*(1-taper*np.linspace(0, 1, k)**2)[None]
    a = d.attributes.get('radius') or d.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', r.astype(np.float32).ravel()); d.materials.append(mat); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); return o
def hairmat(name, k, rough=.5):
    m = M(name); r = m.ramp(m.n('HairInfo').outputs['Random'], 0, 1, .6, 1.5); return m.bsdf(Base_Color=m.mix(r, (0, 0, 0), (.0100*k, .0072*k, .0056*k)), Roughness=rough, Specular_IOR_Level=.16).m
def bump3(P, c, r): return np.exp(-(((P-np.asarray(c))/np.asarray(r))**2).sum(1))
def under(d):
    """Where hair grows on the scalp: over the forehead, down in front of the ears, low at the neck"""
    ax_, ay_, az_ = d[:, 0], np.abs(d[:, 1]), d[:, 2]; line = np.interp(ay_, [0, .03, .046, .058, .068, .078], [.068, .069, .064, .046, .014, -.034]); behind = np.clip((-ax_-.055)/.05, 0, 1)
    low = np.where(behind > 0, line*(1-behind)+np.interp(-ax_, [.05, .10, .135, .20], [.02, .012, -.045, -.075])*behind, line); ear = sum(bump3(d, (-.092, s*.084, -.014), (.022, .016, .034)) for s in (1, -1)) > .35; return np.where(ear, 0, smooth(-.003, .006, az_-low))
def brow(y): return np.interp(y, [.006, .014, .034, .044, .056], [.0142, .0162, .0218, .0212, .0170])          # low by the nose, rising outwards: steady, not worried
def tache(y): return -.0672-.035*y-.6*y*y
def facial(d):
    """Skin darkened under brows, moustache and beard, so they read from far away"""
    ay, az = np.abs(d[:, 1]), d[:, 2]; on = d[:, 0] > -.02; b = np.exp(-((az-brow(ay))/.0036)**2)*smooth(.006, .011, ay)*(1-smooth(.046, .056, ay))
    t = np.exp(-((az-tache(ay))/np.interp(ay, [0, .012, .031], [.0030, .0036, .0018]))**2)*(1-smooth(.024, .031, ay)); c = bump3(d, (.03, 0, -.110), (.05, .021, .014)); j = sum(np.exp(-((az-(-.112+.62*(ay-.02)))/.010)**2)*(ay > .016)*(ay < .070)*(d[:, 1]*s > 0) for s in (1, -1))*(d[:, 0] > -.08)
    return np.clip(np.maximum.reduce([.8*b*on, .62*t*on, .70*c*on, .30*j]), 0, 1)
def head(T, Q, w, F, eyes):
    g = np.random.default_rng(3); k = w('neckb', 'headb') > .25; idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); P = Q[k].copy(); Fc = [tuple(idx[list(f)]) for f in F if all(k[list(f)])]; hw = np.clip(w('headb')[k], 0, 1)
    ec = np.mean([e.mean(0) for e in eyes], 0); ey = abs(eyes[0].mean(0)[1]); top = P[:, 2].max(); print('DBG eyes', np.round(ec, 3), round(ey, 3), 'top', round(top, 3), 'front', round(P[:, 0].min(), 3))
    # work in face space: x forward, y left, z up, eyes at 0
    f = np.stack([ec[0]-P[:, 0], P[:, 1], P[:, 2]-ec[2]], 1)
    def grow(c, r, by): nonlocal f; c = np.asarray(c, float); q = bump3(f, c, r)[:, None]*hw[:, None]; f = f+(f-c)*q*np.asarray(by)
    def push(c, r, by): nonlocal f; f = f+bump3(f, c, r)[:, None]*hw[:, None]*np.asarray(by)
    for s in (1, -1): grow((.0, s*ey, 0), (.03, .021, .017), (0, .17, .15))                                   # a little more eye
    jaw = np.clip((-.035-f[:, 2])/.07, 0, 1)*hw; f[:, 1] *= 1-.07*jaw; f[:, 2] -= .008*jaw                        # long and slim
    push((.04, 0, -.045), (.022, .022, .014), (.003, 0, -.002))
    for s in (1, -1): push((.022, s*.017, -.047), (.014, .010, .010), (.001, s*.0035, 0)); push((.0, s*.055, -.030), (.03, .02, .02), (.002, s*.0025, .001)); push((.0, s*.052, -.075), (.04, .02, .025), (0, -s*.004, 0)); push((-.09, s*.078, -.02), (.03, .02, .035), (0, s*.005, 0))
    for s in (1, -1): push((.012, s*.026, -.072), (.012, .012, .010), (-.001, s*.0024, .0085))                       # the start of a smile
    for s in (1, -1): q = bump3(f, (.012, s*ey, .0100), (.024, .020, .0060))*hw; f[:, 2] -= .0036*q; f[:, 0] += .0014*q      # calm upper lids
    lo = (f[:, 2] < -.0833)*np.exp(-np.abs(f[:, 2]+.0833)/.014)*np.exp(-(f[:, 1]/.030)**2)*(f[:, 0] > -.03)*hw; f[:, 2] += .0104*lo; f[:, 0] += .0020*lo; up_ = (f[:, 2] >= -.0815)*np.exp(-((f[:, 2]+.0815)/.007)**2)*np.exp(-(f[:, 1]/.028)**2)*(f[:, 0] > -.03)*hw*(lo < .01); f[:, 2] -= .0016*up_      # lips closed
    X = np.stack([ec[0]-f[:, 0], f[:, 1], f[:, 2]+ec[2]], 1)
    # colour painted on the points: lips, a warm nose and cheeks, a shaved shadow
    lip = np.exp(-((f[:, 2]+.0815)/.0085)**4)*np.exp(-(f[:, 1]/.0225)**4)*(f[:, 0] > -.0)*.8; warm = sum(bump3(f, (.0, s*.045, -.035), (.05, .022, .018)) for s in (1, -1))*.5+bump3(f, (.045, 0, -.042), (.02, .018, .012))*.6+sum(bump3(f, (-.09, s*.08, -.02), (.03, .02, .03)) for s in (1, -1))*.6
    shade = np.clip(sum(bump3(f, (.0, s*.035, -.10), (.06, .028, .022)) for s in (1, -1))+bump3(f, (.03, 0, -.108), (.05, .03, .018)), 0, 1)
    sk = M('face'); at = sk.n('Attribute', attribute_name='tone'); sep = sk.n('SeparateColor', Color=at.outputs['Color']); v = sk.obj(); n1 = sk.noise(75, 4, .6, v); base = sk.mix(sk.ramp(sk.noise(8, 3, .5, v), .3, .7), (.226, .106, .053), (.268, .131, .068))
    c = sk.mix(sep.outputs[1], base, (.33, .118, .062)); c = sk.mix(sep.outputs[0], c, (.250, .100, .066)); c = sk.mix(sep.outputs[2], c, (.030, .020, .016))
    sk.bsdf(Base_Color=c, Roughness=sk.ramp(n1, .3, .7, .42, .54), Specular_IOR_Level=.4, Subsurface_Weight=.18, Subsurface_Radius=(.010, .004, .0025), Subsurface_Scale=1., Normal=sk.bump(n1, .00035))
    o = mesh('face', X, Fc, sk.m); q = o.data.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', np.stack([np.clip(lip*1.25, 0, 1), np.clip(warm, 0, 1), np.maximum.reduce([shade*.35, under(f)*.95, facial(f)]), np.ones(len(X))], 1).astype(np.float32).ravel()); subsurf(o, 2); H = [o]
    # a dense copy of the surface to plant hair on
    dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); D = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', D); D = D.reshape(-1, 3).astype(float); Dn = np.zeros(len(D)*3, np.float32); me.vertices.foreach_get('normal', Dn); Dn = Dn.reshape(-1, 3).astype(float); o.evaluated_get(dg).to_mesh_clear()
    d = np.stack([ec[0]-D[:, 0], D[:, 1], D[:, 2]-ec[2]], 1); dn = Dn*[-1, 1, 1]; world = lambda q: np.stack([ec[0]-q[..., 0], q[..., 1], q[..., 2]+ec[2]], -1); H0 = top-ec[2]
    from mathutils.kdtree import KDTree
    kd = KDTree(len(d)); [kd.insert(q, i) for i, q in enumerate(d)]; kd.balance()
    def plant(m, n, jit=.0016):
        """n points spread over the skin where m says, with their normals"""
        i = g.choice(len(d), n, p=m/m.sum()); q = d[i]+g.normal(0, jit, (n, 3)); no = dn[i]/np.linalg.norm(dn[i], axis=1, keepdims=True); q = q-no*((q-d[i])*no).sum(1, keepdims=True); return q, no
    area_ = np.ones(len(d)); 
    for a in range(0, len(d), 2000): area_[a:a+2000] = (((d[a:a+2000, None]-d[None, ::7])**2).sum(-1) < .008**2).sum(1)
    area_ = 1/np.maximum(area_, 1)
    blk = hairmat('hair', 1.); fine = hairmat('beard', 1., .5)
    front = d[:, 0] > -.03
    ax_, ay_, az_ = d[:, 0], np.abs(d[:, 1]), d[:, 2]
    scalp = under(d)
    crown = smooth(.040, .066, az_)                                                                              # long on top, clipped at the sides and the back
    # curls: clumps of strands wound round a guide that rises, leans and falls over
    def curls(n, m, per, len_, wind, rad, lift, spread, th, seed):
        q, no = plant(m, n, .003); K = 22; t = np.linspace(0, 1, K); ln = g.uniform(*len_, n); part = np.c_[np.where(q[:, 0] > .0, .55, -.35)+g.normal(0, .35, n), np.sign(q[:, 1])*.35+g.normal(0, .45, n), np.full(n, .1)]; dir_ = no*lift+part*(1-lift); dir_ /= np.linalg.norm(dir_, axis=1, keepdims=True)
        G = q[:, None]+dir_[:, None]*(ln[:, None]*t)[..., None]+np.array([0, 0, -1.])*(ln[:, None]*.42*t**2.2)[..., None]; tan = dir_; e1 = np.cross(tan, g.normal(size=(n, 3))); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(tan, e1); ph = g.uniform(0, 6.28, n); tw = g.uniform(*wind, n)*np.sign(g.normal(size=n)); R = g.uniform(*rad, n)
        A = ph[:, None]+tw[:, None]*t; ramp_ = smooth(0, .28, t); C = G+(R[:, None]*ramp_*np.cos(A))[..., None]*e1[:, None]+(R[:, None]*ramp_*np.sin(A))[..., None]*e2[:, None]
        off = g.normal(size=(n, per, 3))*spread; S = C[:, None]+off[:, :, None]*(1-.35*t)[None, None, :, None]+g.normal(size=(n, per, 1, 3))*.0007*t[None, None, :, None]; S = S.reshape(-1, K, 3)
        # nothing may sink into the head
        return strands('curl', world(S), g.uniform(.7, 1.15, len(S))*th, blk)
    H += [curls(620, scalp*crown*area_, 60, (.036, .058), (6, 10), (.0055, .0095), .50, .0017, .000135, 1), curls(260, scalp*crown*area_, 26, (.044, .064), (7, 11), (.007, .011), .58, .0024, .00011, 2), curls(60, scalp*crown*area_, 9, (.055, .075), (8, 13), (.007, .011), .66, .0030, .00009, 5)]
    q, no = plant(scalp*area_*(1-.8*crown), 42000, .0012); fl = np.array([-.55, 0, -.75]); dirs = no*.55+fl*.55+g.normal(0, .16, q.shape); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True); lg = np.interp(q[:, 2], [-.06, .02, .06], [.006, .013, .026])*g.uniform(.7, 1.2, len(q)); t = np.linspace(0, 1, 6); wv = g.normal(0, .0011, (len(q), 1, 3))*np.sin(t*4)[None, :, None]
    H.append(strands('sides', world(q[:, None]-no[:, None]*.0008+dirs[:, None]*(lg[:, None]*t)[..., None]+wv), np.full(len(q), .00015), blk, .5))
    cap = scalp > .5
    def fuzz(m, n, dfun, ln, th, mat=fine, curl=.0):
        q, no = plant(m*area_, n, .0009); dr = dfun(q)+no*.38+g.normal(0, .14, q.shape); dr /= np.linalg.norm(dr, axis=1, keepdims=True); t = np.linspace(0, 1, 6); l_ = ln*g.uniform(.6, 1.15, len(q)); bend = -no[:, None]*(l_[:, None]*.35*t**2)[..., None]
        return strands('fuzz', world(q[:, None]-no[:, None]*.0004+dr[:, None]*(l_[:, None]*t)[..., None]+bend+g.normal(0, curl, (len(q), 1, 3))*np.sin(t*3)[None, :, None]), np.full(len(q), th), mat, .7)
    # brows: thick, nearly straight, tapering outwards
    bz = brow; bw = lambda y: np.interp(y, [.008, .014, .034, .054], [.0034, .0046, .0038, .0010])
    m = np.exp(-((az_-bz(ay_))/bw(ay_))**2)*smooth(.007, .012, ay_)*(1-smooth(.047, .055, ay_))*(ax_ > -.02); H.append(fuzz(m, 2600, lambda q: np.c_[np.zeros(len(q)), np.sign(q[:, 1]), .35-.8*smooth(.02, .05, np.abs(q[:, 1]))], .0075, .000085))
    # moustache, chin and a thin jaw line
    mz = tache
    m = np.exp(-((az_-mz(ay_))/np.interp(ay_, [0, .006, .02, .032], [.0018, .0034, .0030, .0011]))**2)*(ay_ < .032)*(ax_ > -.02); H.append(fuzz(m, 5600, lambda q: np.c_[np.zeros(len(q)), np.sign(q[:, 1])*np.clip(np.abs(q[:, 1])/.010, .15, 1.2), np.full(len(q), -.55)], .0075, .0001))
    m = bump3(d, (.03, 0, -.112), (.05, .022, .011))+.55*bump3(d, (.03, 0, -.0925), (.05, .0075, .005)); m = m*(az_ < -.087)+.26*sum(np.exp(-((az_-(-.112+.62*(ay_-.02)))/.009)**2)*(ay_ > .018)*(ay_ < .072)*(d[:, 1]*s > 0) for s in (1, -1))*(ax_ > -.09); H.append(fuzz(m, 8000, lambda q: np.c_[np.full(len(q), .1), q[:, 1]*5, np.full(len(q), -.9)], .0072, .00008, curl=.0008))
    # eyes
    ew = plain('eye', (.30, .27, .24), .4, 0, Specular_IOR_Level=.3, Subsurface_Weight=.1); im = M('iris'); im.bsdf(Base_Color=(.012, .0055, .003), Roughness=.5, Specular_IOR_Level=.05); pu = plain('pupil', (.002, .002, .002), .03)
    for e in eyes:
        c = e.mean(0); r = (e[:, 2].max()-e[:, 2].min())/2; s = np.sign(c[1]); H += [mesh('ball', *ball(c, r*1.0), ew), mesh('iris', *ball(c+V3(-r*.36, -s*r*.02, -r*.02), r*.75), im.m), mesh('pupil', *ball(c+V3(-r*.80, -s*r*.03, -r*.03), r*.345), pu)]
    # round wire glasses
    wire = plain('wire', (.035, .032, .030), .22, .9); lens_ = M('lens'); lens_.surf(lens_.n('MixShader', Fac=.006, Shader=lens_.n('BsdfTransparent').outputs[0], Shader_001=lens_.n('BsdfGlossy', Roughness=.02).outputs[0]).outputs[0])
    side_ = np.abs(d[(np.abs(az_) < .02) & (ax_ < -.03) & (ax_ > -.07)][:, 1]).max()
    for s in (1, -1):
        gc = V3(.026, s*(ey+.001), -.004); th = np.linspace(0, 2*np.pi, 56, endpoint=False); out_ = np.cos(th)*s; ring = np.stack([gc[0]-.10*np.clip(out_*s, 0, 1)*.0262*1.3, gc[1]+.0262*np.cos(th), gc[2]+.0248*np.sin(th)], 1)
        H += [tube('rimg', world(ring), .0015, wire, 10, True), mesh('lens', world(np.r_[ring, [gc-[.0012, 0, 0]]]), [(i, (i+1) % 56, 56) for i in range(56)], lens_.m), tube('temple', world(spline([gc+V3(-.0036, s*.0262, .005), V3(.010, s*(side_+.001), .004), V3(-.040, s*(side_+.0025), .004), V3(-.092, s*(side_+.004), .002), V3(-.106, s*(side_+.002), -.018)], 28)), .0014, wire, 8), tube('pad', world(spline([gc+V3(0, -s*.0235, -.003), gc+V3(-.006, -s*.0235, -.004), gc+V3(-.010, -s*.0215, -.009)], 8)), .0008, wire, 6)]
    H.append(tube('bridge', world(spline([V3(.026, ey-.0255, .001), V3(.0285, .006, .0045), V3(.0285, -.006, .0045), V3(.026, -ey+.0255, .001)], 14)), .0015, wire, 8))
    for o in H:
        if o.name.split('.')[0] in ('rimg', 'lens', 'temple', 'pad', 'bridge'): o.visible_shadow = False      # its shadow reads as a scar
    return H
