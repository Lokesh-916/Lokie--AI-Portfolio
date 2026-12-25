"""A full-face adventure helmet: cream shell, dark visor, peak, vents. x forward, y left, z up, measured from between the eyes."""
from kit import *
from bike import cyl
def V3(*a): return np.array(a, float)
CX, Z0, UP, LO = -.078, .012, .132, -.138
def S(a, z, out=0.):
    """A point on the shell at an angle from straight ahead and a height; out pushes it off the surface"""
    a, z = np.broadcast_arrays(np.asarray(a, float), np.asarray(z, float)); up = np.clip((z-Z0)/UP, 0, 1); dn = np.clip((Z0-z)/(Z0-LO), 0, 1); s = np.where(z > Z0, np.sqrt(np.clip(1-up**2.15, 0, 1)), 1-.17*dn**2.2)
    c, q = np.cos(a), np.sin(a); f = lambda v, p: np.sign(v)*np.abs(v)**p; lx = np.where(c > 0, .134, .152+.004*np.exp(-((z-.03)/.05)**2)); front = np.clip(c, 0, 1)
    x = CX+(s*lx+out)*f(c, .94)+.030*np.exp(-((z+.084)/.040)**2)*front**2.2-.010*np.exp(-((z-.010)/.040)**2)*front**3-.026*dn**2*(c < 0)*np.abs(c); y = (s*.121+out)*f(q, .94)*(1-.05*np.exp(-((z+.10)/.05)**2)*front)
    return np.stack([x, y, z+out*np.where(z > Z0, up, 0)], -1)
def helmet(T, Q, w, F, eyes, skin):
    ec = np.mean([e.mean(0) for e in eyes], 0); W = lambda q: np.stack([ec[0]-q[..., 0], q[..., 1], q[..., 2]+ec[2]], -1).reshape(-1, 3); H = []
    # the neck
    k = (w('neckb', 'headb') > .25) & (Q[:, 2] < ec[2]-.065); idx = np.full(len(Q), -1); idx[k] = np.arange(k.sum()); o = mesh('neck', Q[k], [tuple(idx[list(f)]) for f in F if all(k[list(f)])], skin); subsurf(o, 1); H.append(o)
    dark = plain('trim', (.014, .015, .016), .55); soft = plain('lining', (.018, .018, .019), .95)
    # shell: cream above, charcoal below, a thin orange line where they meet
    na, nz = 160, 110; a = np.linspace(0, 2*np.pi, na, endpoint=False); t = np.linspace(0, 1, nz); z = np.where(t < .5, Z0+UP*np.cos(np.pi*t), Z0+(LO-Z0)*(t-.5)*2); z[0] -= 1e-5; A, Z = np.meshgrid(a, z); P = S(A, Z)
    m = M('shell'); e = m.n('Attribute', attribute_name='edge').outputs['Fac']; cream, char, org = (.62, .55, .43), (.030, .032, .034), (.80, .13, .015)
    col = m.mix(m.ramp(e, .4985, .5015), char, org); col = m.mix(m.ramp(e, .5135, .5165), col, cream); m.bsdf(Base_Color=col, Roughness=.34, Coat_Weight=.35, Coat_Roughness=.12, Specular_IOR_Level=.5)
    o = mesh('shell', W(P), gridfaces(na, nz, cu=True), m.m); at = o.data.attributes.new('edge', 'FLOAT', 'POINT'); line = P[..., 2]-(-.052+.30*np.clip(-P[..., 0]-.05, -.05, .2)); at.data.foreach_set('value', np.clip(.5+line*3., 0, 1).astype(np.float32).ravel()); H.append(o)
    B = S(a, LO); H.append(tube('rim', W(B), .0055, dark, 10, True)); C = B.mean(0); r_ = np.stack([C+(B-C)*k_+[0, 0, u_] for k_, u_ in ((1., 0), (.86, .006), (.70, .030), (.60, .060))]); H.append(mesh('lining', W(r_), gridfaces(na, 4, cu=True), soft))
    # visor, with a rubber seal all round
    vz = lambda u: .008+.006*np.abs(u)**2; hh = lambda u: .046*(1-np.abs(u)**4.5)**.42*(1-.10*np.abs(u)); wide = math.radians(74); u, v = np.meshgrid(np.sin(np.linspace(-1, 1, 90)*np.pi/2), np.linspace(-1, 1, 30))
    vm = M('visor'); vm.bsdf(Base_Color=(.006, .007, .009), Roughness=.06, Specular_IOR_Level=.62, Coat_Weight=.6, Coat_Roughness=.03); H.append(mesh('visor', W(S(u*wide, vz(u)+hh(u)*v, .0042)), gridfaces(90, 30), vm.m))
    th = np.sin(np.linspace(-1, 1, 70)*np.pi/2); ring = np.r_[S(th*wide, vz(th)+hh(th), .0030), S(th[::-1]*wide, vz(th)-hh(th), .0030)]; H.append(tube('seal', W(ring[np.r_[True, np.linalg.norm(np.diff(ring, axis=0), axis=1) > 1e-4]]), .0036, dark, 10, True))
    for s in (1, -1):      # hinges
        p = S(s*math.radians(82), .016, .0015); H.append(cyl('hinge', W(p)[0], W(p+V3(.0008, s*.0075, 0))[0], .0215, dark, 40)); H.append(cyl('bolt', W(p+V3(0, s*.007, 0))[0], W(p+V3(.0008, s*.0095, 0))[0], .0085, plain('steel', (.35, .35, .35), .3, .9), 24))
    def patch(nm, a0, a1, z0, z1, mat, out=.0022):
        u, v = np.meshgrid(np.linspace(-1, 1, 24), np.linspace(-1, 1, 10)); f = (1-np.abs(u)**4)**.3; H.append(mesh(nm, W(S(math.radians((a0+a1)/2)+math.radians((a1-a0)/2)*u, (z0+z1)/2+(z1-z0)/2*v*f, out)), gridfaces(24, 10), mat))
    patch('chinvent', -20, 20, -.100, -.074, dark)
    for q in (-.0935, -.087, -.0805): patch('slat', -17, 17, q-.0013, q+.0013, plain('slat', (.10, .10, .10), .5), .0040)
    for s in (1, -1): patch('cheekvent', *sorted((s*34, s*48)), -.094, -.080, dark); patch('exhaust', *sorted((s*148, s*166)), .046, .060, dark)
    # the peak: it leaves the forehead, runs forward and lifts a little, with a raised middle
    u, v = np.meshgrid(np.linspace(-1, 1, 41), np.linspace(0, 1, 18)); root = S(u*math.radians(66), .072+.010*(1-u*u), .004); reach = .088*(1-np.abs(u)**2.6)**.55+.004; pk = root.copy(); pk[..., 0] += v*reach; pk[..., 1] *= 1-.10*v; pk[..., 2] += v*reach*.20+.020*v*(1-u*u)-.016*v**2*(1-u*u)-.010*v*u**4+.0060*np.exp(-(u/.22)**2)*np.sin(np.pi*np.clip(v*1.05, 0, 1))
    o = mesh('peak', W(pk), gridfaces(41, 18), plain('peak', (.62, .55, .43), .36, 0, Coat_Weight=.3, Coat_Roughness=.15)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0075; subsurf(o, 1); H.append(o)
    return H
