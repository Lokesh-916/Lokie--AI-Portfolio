"""Real sky, stones, trees, lettering and scattering shared by the five worlds."""
from land import *
def sky(el, az, k=.1, disc=True, dust=1., extra=None):
    """Physical sky. az 0 puts the sun over +y, turning clockwise seen from above. Returns the node so it can be animated."""
    keep = {}
    def f(m):
        n = m.t.nodes.new('ShaderNodeTexSky')
        for t in ('MULTIPLE_SCATTERING', 'NISHITA'):
            try: n.sky_type = t; break
            except TypeError: pass
        n.sun_disc = disc; n.sun_elevation = math.radians(el); n.sun_rotation = math.radians(az); n.altitude = 1500 if n.sky_type != 'NISHITA' else 1500
        for a in ('dust_density', 'aerosol_density'):
            if hasattr(n, a): setattr(n, a, dust)
        c = n.outputs[0]
        if extra: c = extra(m, c)
        b = m.n('Background', Color=c, Strength=k); keep.update(sky=n, bg=b, m=m); return b.outputs[0]
    world(f); return keep
def sundir(el, az): e, a = math.radians(el), math.radians(az); return (-math.cos(e)*math.sin(a), -math.cos(e)*math.cos(a), -math.sin(e))
def shift(x=0., y=0.):
    c = bpy.context.scene.camera.data; c.shift_x, c.shift_y = x, y
def rock(seed, mat, r=1., k=4, flat_=.7):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=k, radius=1.); V = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
    g = np.random.default_rng(seed); d = np.ones(len(V))*9
    for _ in range(13): n = g.normal(size=3); n /= np.linalg.norm(n); d = np.minimum(d, g.uniform(.62, .95)/np.clip(V@n, 1e-3, None))     # flat broken faces
    P = V*np.minimum(d, 1.05)[:, None]; P = P*(1+.05*fbm(P[:, 0]*2+seed, P[:, 1]*2+P[:, 2]*1.7, 5, seed))[:, None]; P *= np.array([1, g.uniform(.65, 1), flat_*g.uniform(.6, 1.1)])*r
    return mesh('rock', P, F, mat)
def put(src, loc, rot=(0, 0, 0), s=1.):
    o = bpy.data.objects.new(src.name, src.data); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = s if hasattr(s, '__len__') else (s,)*3; return o
def text(body, size, mat, loc, rot=(0, 0, 0), ext=.0, font=None, align='CENTER', bev=0., track=1.):
    c = bpy.data.curves.new('t', 'FONT'); c.body = body; c.size = size; c.extrude = ext; c.bevel_depth = bev; c.align_x = align; c.align_y = 'CENTER'; c.space_character = track
    if font: c.font = bpy.data.fonts.load(HERE+'/fonts/'+font, check_existing=True)
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(mat); o.location = loc; o.rotation_euler = rot; return o
def pine(seed, h=1., mats=None, whorls=46, dens=30):
    """Spruce: drooping boughs in rings, each carrying rows of real needles"""
    g = np.random.default_rng(seed); V, F = [], []; k = 0
    for i in range(whorls):
        t = (i+.6)/whorls; z = .10+.90*t; L = .23*(1-t)**.82*(1+.18*np.sin(t*40))+.012; nb = int(9-4*t)
        for b in range(nb):
            a = g.uniform(0, 2*np.pi); l = L*g.uniform(.65, 1.12); n = max(5, int(dens*l/.23)); s = np.linspace(.06, 1, n); d = np.array([math.cos(a), math.sin(a), 0]); sd = np.array([-d[1], d[0], 0])
            c = d*(s*l)[:, None]+np.array([0, 0, 1])*(z-l*(.55*s-.22*s*s)+g.normal(0, .003))[:, None]
            w = l*.30*(1-s*.75)*np.sqrt(s)+.006
            for sg in (-1, 1, 0):
                nn = n*2; q = np.repeat(np.arange(n), 2); base = c[q]+g.normal(0, .0016, (nn, 3)); tip = base+(sd*sg*w[q][:, None]+d*(w[q]*.75)[:, None]+np.array([0, 0, -.30 if sg else -.9])*w[q][:, None]*g.uniform(.3, 1.2, nn)[:, None]); wd = d*.0042+np.array([0, 0, .0015])
                P = np.stack([base-wd, base+wd, tip+wd*.35, tip-wd*.35], 1).reshape(-1, 3); V.append(P); F.append(np.arange(nn*4).reshape(-1, 4)+k); k += nn*4
    o = mesh('needles', np.concatenate(V)*h, np.concatenate(F), mats[0], False); tk = tube('trunk', np.array([[0, 0, 0], [0, 0, .5], [0, 0, .98]])*h, np.array([.016, .009, .001])*h, mats[1], 10)
    o.data.materials.append(mats[1]); bpy.ops.object.select_all(action='DESELECT'); tk.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); return o
