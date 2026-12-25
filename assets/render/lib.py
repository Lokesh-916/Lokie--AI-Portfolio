"""Shared Blender helpers: meshes from numpy, node materials, terrain, cameras and rendering."""
import bpy, bmesh, numpy as np, math, os, sys, time
from mathutils import Vector, Matrix, Euler, Quaternion
HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def opt(k, d=None):
    for a in argv:
        if a.startswith(k+'='): return a[len(k)+1:]
    return d
NIGHT = opt('theme', 'night') == 'night'
rng = np.random.default_rng(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    c = sc.cycles; c.device = 'GPU'; c.use_adaptive_sampling = True; c.adaptive_threshold = float(opt('noise', .02))
    c.samples = int(opt('spp', 96)); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.max_bounces = 8; c.transparent_max_bounces = 16; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 8
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    return sc

# ---------- meshes ----------
def mesh(name, V, F, mat=None, smooth=True, uv=None):
    me = bpy.data.meshes.new(name)
    V = np.asarray(V, np.float32)
    if isinstance(F, np.ndarray):
        k = F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
        me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32))
        me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32))
        me.update(calc_edges=True); me.validate()
    else: me.from_pydata(V.tolist(), [], F)
    if uv is not None:
        l = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', l)
        me.uv_layers.new().data.foreach_set('uv', np.asarray(uv, np.float32)[l].ravel())
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def gridfaces(nu, nv, cu=False, cv=False):
    a = np.arange(nu*nv).reshape(nv, nu)
    if cu: a = np.concatenate([a, a[:, :1]], 1)
    if cv: a = np.concatenate([a, a[:1]], 0)
    return np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4)
def lathe(name, prof, mat=None, n=128, axis='Z', cap=False):
    """Revolve (radius, height) points. Repeat a point to keep an edge crisp."""
    p = np.array(prof, float); t = np.linspace(0, 2*np.pi, n, endpoint=False)
    V = np.stack([np.outer(p[:, 0], np.cos(t)), np.outer(p[:, 0], np.sin(t)), np.outer(p[:, 1], np.ones(n))], -1).reshape(-1, 3)
    o = mesh(name, V, gridfaces(n, len(p), cu=True), mat)
    if axis == 'Y': o.data.transform(Matrix.Rotation(-math.pi/2, 4, 'X'))
    if axis == 'X': o.data.transform(Matrix.Rotation(math.pi/2, 4, 'Y'))
    return o
def bevelprof(pts, r=.01, k=4):
    """Round every corner of a (radius, height) outline."""
    P = [np.array(p, float) for p in pts]; out = [P[0]]
    for a, b, c in zip(P[:-2], P[1:-1], P[2:]):
        u, v = a-b, c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-6 or lv < 1e-6: continue
        d = min(r, lu*.45, lv*.45); s, e = b+u/lu*d, b+v/lv*d
        for t in np.linspace(0, 1, k+1): out.append((1-t)**2*s+2*t*(1-t)*b+t*t*e)
    out.append(P[-1]); return out
def tube(name, pts, r, mat=None, n=16, closed=False, up=(0, 0, 1)):
    P = np.asarray(pts, float); m = len(P); r = np.broadcast_to(r, m)
    T = (np.roll(P, -1, 0)-np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]+1e-12
    N = np.zeros_like(T); u = np.array(up, float)
    if abs(u@T[0]) > .95: u = np.array([1., .1, 0])
    N[0] = np.cross(T[0], np.cross(u, T[0]))
    for i in range(1, m): N[i] = N[i-1]-T[i]*(N[i-1]@T[i])
    N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N)
    t = np.linspace(0, 2*np.pi, n, endpoint=False)
    V = P[:, None]+r[:, None, None]*(np.cos(t)[None, :, None]*N[:, None]+np.sin(t)[None, :, None]*B[:, None])
    o = mesh(name, V.reshape(-1, 3), gridfaces(n, m, cu=True, cv=closed), mat)
    return o
def spline(P, n=100, closed=False):
    """Catmull-Rom through the points"""
    P = np.asarray(P, float); m = len(P)
    Q = np.concatenate([P[-1:], P, P[:2]]) if closed else np.concatenate([2*P[:1]-P[1:2], P, 2*P[-1:]-P[-2:-1]])
    s = m if closed else m-1; u = np.linspace(0, s, n, endpoint=not closed); i = np.minimum(u.astype(int), s-1); t = (u-i)[:, None]
    a, b, c, d = Q[i], Q[i+1], Q[i+2], Q[i+3]
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3)
def box(name, size, loc=(0, 0, 0), mat=None, bev=.01, rot=None, seg=3):
    x, y, z = [s/2 for s in size]
    V = [(i*x, j*y, k*z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    o = mesh(name, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, smooth=False)
    o.location = loc
    if rot: o.rotation_euler = rot
    if bev: bevel(o, bev, seg)
    return o
def bevel(o, w, seg=3, ang=30):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang); m.harden_normals = True
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); return o
def subsurf(o, k=2):
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = k; return o
def parent(kids, name='g'):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    for k in kids: k.parent = e
    return e

# ---------- noise and terrain ----------
def pnoise(x, y, seed=0):
    r = np.random.default_rng(seed); p = r.permutation(512); g = r.uniform(0, 2*np.pi, 512); gx, gy = np.cos(g), np.sin(g)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x-i, y-j
    h = lambda a, b: p[(p[a % 512]+b) % 512]
    q = lambda a, b: gx[h(i+a, j+b)]*(fx-a)+gy[h(i+a, j+b)]*(fy-b)
    s = lambda t: t*t*t*(t*(t*6-15)+10); u, v = s(fx), s(fy)
    return ((q(0, 0)*(1-u)+q(1, 0)*u)*(1-v)+(q(0, 1)*(1-u)+q(1, 1)*u)*v)*1.41
def fbm(x, y, o=6, seed=0, gain=.5):
    return sum(gain**k*pnoise(x*2**k+k*17.3, y*2**k-k*9.1, seed+k) for k in range(o))
def ridged(x, y, o=8, seed=0, gain=.5, sharp=2.0):
    w, out, a = 1., 0., 1.
    for k in range(o):
        n = (1-np.abs(pnoise(x*2.03**k+k*31.7, y*2.03**k+k*11.9, seed+k)))**sharp; out = out+a*n*w; w = np.clip(n*1.6, 0, 1); a *= gain
    return out
def erode(H, n=60000, steps=60, rounds=4, seed=1, cap=.0025):
    """Rain: drops run downhill, cut where they are fast and drop silt where they slow."""
    r = np.random.default_rng(seed); s = H.shape[0]
    for _ in range(rounds):
        p = r.uniform(2, s-3, (n, 2)); d = np.zeros((n, 2)); sed = np.zeros(n); vel = np.ones(n); wat = np.ones(n)
        for _ in range(steps):
            i = p.astype(int); f = p-i; a, b = i.T
            h00, h10, h01, h11 = H[a, b], H[a+1, b], H[a, b+1], H[a+1, b+1]
            g = np.stack([(h10-h00)*(1-f[:, 1])+(h11-h01)*f[:, 1], (h01-h00)*(1-f[:, 0])+(h11-h10)*f[:, 0]], 1)
            h = (h00*(1-f[:, 0])+h10*f[:, 0])*(1-f[:, 1])+(h01*(1-f[:, 0])+h11*f[:, 0])*f[:, 1]
            d = d*.25-g*.75*400; L = np.linalg.norm(d, axis=1)[:, None]+1e-9; d /= L
            q = np.clip(p+d, 1, s-3); j = q.astype(int); dh = H[j[:, 0], j[:, 1]]-h
            c = np.maximum(-dh, .0002)*vel*wat*5; e = np.where(dh > 0, -np.minimum(dh, sed), np.where(sed > c, -(sed-c)*.3, np.minimum((c-sed)*.3, -dh)))
            e = np.clip(e, -cap, cap)
            for u, v, w in ((0, 0, .4), (1, 0, .2), (0, 1, .2), (1, 1, .2)): np.add.at(H, (a+u, b+v), -e*w)
            sed += e; vel = np.sqrt(np.clip(vel**2-dh*20, .01, 9)); wat *= .97; p = q
    return H
def terrain(name, size, H, mat, loc=(0, 0, 0)):
    n = H.shape[0]; t = np.linspace(-size/2, size/2, n); X, Y = np.meshgrid(t, t, indexing='xy')
    o = mesh(name, np.stack([X, Y, H], -1).reshape(-1, 3), gridfaces(n, n), mat); o.location = loc; return o

# ---------- materials ----------
class M:
    """Thin wrapper so node graphs read like formulas."""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.n('OutputMaterial')
    def n(s, kind, **kw):
        nd = s.t.nodes.new('ShaderNode'+kind)
        for k, v in kw.items():
            if hasattr(nd, k) and k not in ('inputs',): setattr(nd, k, v)
            else: s.set(nd, k.replace('_', ' '), v)
        return nd
    def set(s, nd, k, v):
        i = nd.inputs[k] if k in nd.inputs else next(q for q in nd.inputs if q.identifier == k.replace(' ', '_'))
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
        else:
            if hasattr(i.default_value, '__len__') and len(i.default_value) == 4 and len(v) == 3: v = (*v, 1)
            i.default_value = v
    def math(s, op, a, b=0., c=0., clamp=False):
        nd = s.t.nodes.new('ShaderNodeMath'); nd.operation = op; nd.use_clamp = clamp
        for i, v in enumerate((a, b, c)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, nd.inputs[i])
            else: nd.inputs[i].default_value = v
        return nd.outputs[0]
    def mix(s, f, a, b):
        nd = s.t.nodes.new('ShaderNodeMix'); nd.data_type = 'RGBA'
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, nd.inputs[i])
            else: nd.inputs[i].default_value = v if i == 0 else (*v, 1)[:4]
        return nd.outputs[2]
    def ramp(s, f, lo, hi, a=0., b=1.):
        nd = s.t.nodes.new('ShaderNodeMapRange'); nd.interpolation_type = 'SMOOTHSTEP'
        s.t.links.new(f, nd.inputs[0])
        for i, v in enumerate((lo, hi, a, b)): nd.inputs[i+1].default_value = v
        return nd.outputs[0]
    def obj(s): return s.n('TexCoord').outputs['Object']
    def noise(s, scale, detail=6, rough=.55, vec=None, stretch=None, dist=0.):
        v = vec or s.obj()
        if stretch: v = s.n('Mapping', vector_type='POINT', Vector=v, Scale=stretch).outputs[0]
        return s.n('TexNoise', Vector=v, Scale=scale, Detail=detail, Roughness=rough, Distortion=dist).outputs[0]
    def bump(s, h, dist, strength=1., normal=None):
        nd = s.n('Bump', Height=h, Distance=dist, Strength=strength)
        if normal: s.set(nd, 'Normal', normal)
        return nd.outputs[0]
    def edge(s, r=.01):
        """1 on worn edges, 0 on flat metal"""
        b = s.n('Bevel', samples=4, Radius=r).outputs[0]; g = s.n('NewGeometry').outputs['Normal']
        v = s.t.nodes.new('ShaderNodeVectorMath'); v.operation = 'DOT_PRODUCT'; s.t.links.new(b, v.inputs[0]); s.t.links.new(g, v.inputs[1])
        return s.ramp(v.outputs['Value'], .995, .93)
    def bsdf(s, **kw):
        p = s.n('BsdfPrincipled')
        for k, v in kw.items(): s.set(p, k.replace('_', ' '), v)
        s.t.links.new(p.outputs[0], s.out.inputs[0]); s.p = p; return s
    def surf(s, sock): s.t.links.new(sock, s.out.inputs[0]); return s.m
def plain(name, col, rough=.5, metal=0., **kw): return M(name).bsdf(Base_Color=col, Roughness=rough, Metallic=metal, **kw).m
def emit(name, col, k):
    m = M(name); m.surf(m.n('Emission', Color=col, Strength=k).outputs[0]); return m.m
def fimage(name, a):
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], float_buffer=True, is_data=True)
    a = np.asarray(a, np.float32); im.pixels.foreach_set((np.stack([a, a, a, np.ones_like(a)], -1) if a.ndim == 2 else np.dstack([a, np.ones(a.shape[:2])])).astype(np.float32).ravel()); im.update(); im.pack(); return im
def metal(name, col, rough=.3, wear=.02, scratch=.5, edgecol=None, coat=0., grime=.4):
    """Machined metal: uneven polish, fine scratches, brighter worn edges and dirt in the corners."""
    m = M(name); v = m.obj()
    n = m.noise(6, 8, .6, v); s1 = m.noise(9, 3, .7, v, (1, 30, 4)); s2 = m.noise(8, 3, .7, v, (26, 1, 9))
    sc = m.math('MAXIMUM', m.ramp(s1, .62, .72), m.ramp(s2, .63, .73))
    e = m.edge(wear) if wear else 0.
    c = m.mix(m.ramp(n, .35, .75, 0, grime), col, tuple(x*.55 for x in col))
    if wear: c = m.mix(e, c, edgecol or tuple(min(1, x*1.5+.1) for x in col))
    r = m.math('ADD', m.ramp(n, .3, .75, rough*.75, rough*1.35), m.math('MULTIPLY', sc, .12*scratch))
    m.bsdf(Base_Color=c, Metallic=1., Roughness=r, Coat_Weight=coat, Coat_Roughness=.06, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', sc, -.4*scratch), m.math('MULTIPLY', n, .25)), .0012))
    return m.m

# ---------- light, camera, output ----------
def area(loc, at, size, power, col=(1, 1, 1), sy=None, spread=None, vis=True):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = col; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    if spread: l.spread = math.radians(spread)
    o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = loc; aim(o, at); o.visible_camera = False
    if not vis: o.visible_glossy = False
    return o
def aim(o, at): o.rotation_euler = (Vector(at)-o.location).to_track_quat('-Z', 'Y').to_euler()
def sun(d, power, col=(1, 1, 1), ang=1.):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = power; l.color = col; l.angle = math.radians(ang)
    o = bpy.data.objects.new('s', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
def world(fn):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes.clear()
    m = M.__new__(M); m.t = w.node_tree; m.m = w; o = m.n('OutputWorld'); s = fn(m); m.t.links.new(s, o.inputs[0]); return w
def flat(col, k=1.): world(lambda m: m.n('Background', Color=col, Strength=k).outputs[0])
def studio(col, lit, seen):
    """One brightness for lighting the subject, another for what the camera sees behind it"""
    def f(m):
        z = m.n('SeparateXYZ', Vector=m.n('TexCoord').outputs['Window']); y = m.ramp(z.outputs[1], 0, 1, .80, 1.06)
        a = m.n('Background', Color=col, Strength=lit).outputs[0]; b = m.n('Background', Color=col); m.set(b, 'Strength', m.math('MULTIPLY', y, seen)); return m.n('MixShader', Fac=m.n('LightPath').outputs['Is Camera Ray'], Shader=a, Shader_001=b.outputs[0]).outputs[0]
    world(f)
def gradient(stops, k=1., extra=None):
    """Sky colour by height: list of (sin of elevation, colour)"""
    def f(m):
        z = m.n('SeparateXYZ', Vector=m.n('TexCoord').outputs['Generated']).outputs[2]
        r = m.n('ValToRGB', Fac=m.math('MULTIPLY_ADD', z, .5, .5)); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p*.5+.5; q.color = (*c, 1)
        c = r.outputs[0]
        if extra: c = extra(m, c)
        return m.n('Background', Color=c, Strength=k).outputs[0]
    world(f)
def smooth(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def lerp(a, b, t): return a+(b-a)*t
class Cam:
    """Keys of (time 0..1, position, look-at, lens, focus distance or None, f-stop) with smooth paths between."""
    def __init__(s, keys, tall=None):
        s.c = bpy.data.cameras.new('c'); s.o = bpy.data.objects.new('c', s.c); bpy.context.collection.objects.link(s.o)
        bpy.context.scene.camera = s.o; s.c.sensor_width = 36; s.c.dof.use_dof = True; s.c.clip_end = 5000; s.c.clip_start = .005
        s.k = tall if (tall and opt('tall')) else keys
        if opt('tall'): s.c.sensor_fit = 'VERTICAL'; s.c.sensor_height = 36
    def at(s, t):
        T = np.array([k[0] for k in s.k], float); D = np.array([[*k[1], *k[2], k[3], k[4] or np.linalg.norm(np.subtract(k[1], k[2])), k[5]] for k in s.k], float)
        i = int(np.clip(np.searchsorted(T, t, 'right')-1, 0, len(T)-2)); h = T[i+1]-T[i]; u = np.clip((t-T[i])/h, 0, 1)
        g = lambda j: np.zeros(D.shape[1]) if j in (0, len(T)-1) else (D[j+1]-D[j-1])/(T[j+1]-T[j-1])
        v = (2*u**3-3*u**2+1)*D[i]+(u**3-2*u**2+u)*h*g(i)+(-2*u**3+3*u**2)*D[i+1]+(u**3-u**2)*h*g(i+1)
        s.o.location = v[:3]; aim(s.o, v[3:6]); s.c.lens = v[6]; s.c.dof.focus_distance = v[7]; s.c.dof.aperture_fstop = v[8]
DOGS = {}      # name: (object, height), filled by whoever places a dog
def anchors(name, n, frame):
    """Where every dog is on screen in each frame, as centre x, centre y and height, so visitors can pat them."""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    import json; sc = bpy.context.scene; w, h = map(int, opt('size', '960x540').split('x')); sc.render.resolution_x, sc.render.resolution_y = w, h; J = {k: [] for k in DOGS}
    for i in range(n):
        frame(i/(n-1)); bpy.context.view_layer.update()
        for k, (o, hh) in DOGS.items():
            a, b = (w2c(sc, sc.camera, o.matrix_world @ Vector((0, 0, z))) for z in (0, hh)); ok = a.z > .8 and b.z > .8 and -.1 < a.x < 1.1 and -.1 < 1-b.y < 1.05
            J[k].append([round((a.x+b.x)/2, 3), round(1-(a.y+b.y)/2, 3), round(b.y-a.y, 3)] if ok else 0)
    out = opt('out', HERE+'/prev'); os.makedirs(out, exist_ok=True); json.dump(J, open(f'{out}/{name}{"-tall" if opt("tall") else ""}.json', 'w'), separators=(',', ':')); print('DONE anchors', name)
def render(name, n, frame):
    n = int(opt('n', n))
    """frame(t) poses the scene for t in 0..1. Options: f=0,10,20  size=960x540  out=dir"""
    if opt('anchors'): return anchors(name, n, frame)
    sc = bpy.context.scene; w, h = map(int, opt('size', '960x540').split('x')); r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    q = int(opt('q', 90)); r.image_settings.file_format = 'WEBP'; r.image_settings.quality = q; r.image_settings.color_mode = 'RGB'
    out = opt('out', HERE+'/prev'); os.makedirs(out, exist_ok=True)
    fs = opt('f', 'all'); st = int(opt('step', 1)); F = range(0, n, st) if fs == 'all' else [int(x) for x in fs.split(',')]
    a, b = map(int, opt('part', '0/1').split('/'))
    for i in list(F)[a::b]:
        p = f'{out}/{name}{"" if NIGHT else "-day"}{"-tall" if opt("tall") else ""}-{i:03d}.webp'
        if os.path.exists(p) and opt('skip'): continue
        t0 = time.time(); frame(i/(n-1)); r.filepath = p; bpy.ops.render.render(write_still=True); print('DONE', p, round(time.time()-t0, 1), flush=True)
