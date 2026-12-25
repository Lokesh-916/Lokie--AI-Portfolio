"""Landscapes from scanned plants, rocks and skies (Poly Haven, CC0), with our own terrain, road, bike, rider and dogs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rider import *
import lib
LITE = bool(opt('lite')); PH = os.path.expanduser('~/lokesh-portfolio/ph'); TALL = bool(opt('tall'))
AIR = None        # (haze colour, start, length, strength): set it before loading plants so they fade with distance like the hills
def breathe(o):
    """Distance haze on a scanned material, leaving the gaps between leaves clear"""
    for sl in o.material_slots:
        m = sl.material
        if not m or m.get('air'): continue
        m['air'] = 1; t = m.node_tree; N, L = t.nodes.new, t.links.new; col, d0, d1, top = AIR
        def ma(op, a, b):
            q = N('ShaderNodeMath'); q.operation = op
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: L(v, q.inputs[i])
            return q.outputs[0]
        z = N('ShaderNodeCameraData').outputs['View Distance']; f = ma('MULTIPLY', ma('SUBTRACT', 1., ma('EXPONENT', ma('MULTIPLY', ma('MAXIMUM', ma('SUBTRACT', z, d0), 0.), -1./d1), None)), top)
        for p in [n for n in t.nodes if n.type == 'BSDF_PRINCIPLED']:
            mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; i = p.inputs['Base Color']; L(f, mx.inputs[0]); mx.inputs[7].default_value = (0, 0, 0, 1)
            if i.links: L(i.links[0].from_socket, mx.inputs[6])
            else: mx.inputs[6].default_value = i.default_value
            L(mx.outputs[2], i); p.inputs['Emission Color'].default_value = (*col, 1); L(f, p.inputs['Emission Strength'])
def warm(m, tint):
    t = m.node_tree
    for n in [n for n in t.nodes if n.type == 'BSDF_PRINCIPLED']:
        i = n.inputs['Base Color']
        if i.links: h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = .5+tint[0]; h.inputs['Saturation'].default_value = tint[1]; h.inputs['Value'].default_value = tint[2]; t.links.new(i.links[0].from_socket, h.inputs['Color']); t.links.new(h.outputs[0], i)
def leaf(m, gr, tint, through=.42):
    """A leaf that the sun shines through"""
    t = m.node_tree; N, L = t.nodes.new, t.links.new; src = {k: gr.inputs[k].links[0].from_socket for k in ('Diffuse', 'Alpha', 'Normal') if k in gr.inputs and gr.inputs[k].links}
    h = N('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = .5+tint[0]; h.inputs['Saturation'].default_value = tint[1]; h.inputs['Value'].default_value = tint[2]; L(src['Diffuse'], h.inputs['Color'])
    p = N('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .55; p.inputs['Specular IOR Level'].default_value = .35; L(h.outputs[0], p.inputs['Base Color'])
    if 'Normal' in src: nm = N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .6; L(src['Normal'], nm.inputs['Color']); L(nm.outputs[0], p.inputs['Normal'])
    g2 = N('ShaderNodeHueSaturation'); g2.inputs['Hue'].default_value = .485; g2.inputs['Saturation'].default_value = 1.15; g2.inputs['Value'].default_value = 1.5; L(h.outputs[0], g2.inputs['Color']); tr = N('ShaderNodeBsdfTranslucent'); L(g2.outputs[0], tr.inputs[0])
    mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = through; L(p.outputs[0], mx.inputs[1]); L(tr.outputs[0], mx.inputs[2]); out = mx.outputs[0]
    if AIR:
        col, d0, d1, top = AIR; z = N('ShaderNodeCameraData').outputs['View Distance']; f = z
        for op, v in (('SUBTRACT', d0), ('MAXIMUM', 0.), ('MULTIPLY', -1./d1), ('EXPONENT', None), ('MULTIPLY', -top), ('ADD', top)):
            q = N('ShaderNodeMath'); q.operation = op; L(f, q.inputs[0]); f = q.outputs[0]
            if v is not None: q.inputs[1].default_value = v
        e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); w = N('ShaderNodeMixShader'); L(f, w.inputs[0]); L(out, w.inputs[1]); L(e.outputs[0], w.inputs[2]); out = w.outputs[0]
    if 'Alpha' in src: k = N('ShaderNodeMixShader'); L(src['Alpha'], k.inputs[0]); L(N('ShaderNodeBsdfTransparent').outputs[0], k.inputs[1]); L(out, k.inputs[2]); out = k.outputs[0]
    L(out, next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output).inputs['Surface']); m['air'] = 1
STORE = {}; T0 = time.time()
def tick(w): print('DBG', w, round(time.time()-T0, 1), flush=True)
def asset(d, name, tint=None, scale=1.):
    """One scanned object, kept off stage as a source for copies. tint = (hue shift, saturation, value) on its leaves."""
    k = (d, name, tint, scale)
    if k in STORE: return STORE[k]
    with bpy.data.libraries.load(f'{PH}/{d}/{d}.blend') as (s, t):
        if name not in s.objects: raise SystemExit(f'rror: {d} has {[o for o in s.objects][:80]}')
        t.objects = [name]
    o = t.objects[0]; o.parent = None; o.animation_data_clear(); o.constraints.clear(); o.location = (0, 0, 0)
    o.data.transform(o.matrix_basis.to_3x3().to_4x4() if False else Matrix.Diagonal((*o.scale, 1)) ); o.rotation_euler = (0, 0, 0); o.scale = (scale,)*3; o.data.transform(Matrix.Scale(scale, 4)); o.scale = (1, 1, 1); STORE[k] = o
    for sl in o.material_slots:
        if not sl.material: continue
        m = sl.material = sl.material.copy(); gr = next((n for n in m.node_tree.nodes if n.type == 'GROUP' and 'Diffuse' in n.inputs and 'Alpha' in n.inputs), None)
        if gr: leaf(m, gr, tint or (0, 1.1, 1.4))
        elif tint and any(w in m.name for w in ('leaves', 'leaf', 'twig', 'needle', 'foliage')): warm(m, tint)
    if AIR:
        breathe(o)
    return o
def scatter(name, P, src, S=1., rz=None, tilt=.06, idx=None, seed=1, N=None, align=0.):
    """Copies of the sources on points, through geometry nodes, so a million blades of grass cost almost nothing."""
    P = np.asarray(P, np.float32)
    if LITE and len(P) > 40000: k_ = np.random.default_rng(1).random(len(P)) < .22; P = P[k_]; S = np.broadcast_to(S, len(k_))[k_]; idx = None if idx is None else idx[k_]
    n = len(P); g = np.random.default_rng(seed)
    if not n: return
    me = bpy.data.meshes.new(name); me.vertices.add(n); me.vertices.foreach_set('co', P.ravel()); S = np.broadcast_to(S, n).astype(np.float32)
    R = np.asarray(rz, np.float32) if np.ndim(rz) == 2 else np.stack([g.normal(0, tilt, n), g.normal(0, tilt, n), g.uniform(0, 6.283, n) if rz is None else np.broadcast_to(rz, n)], 1).astype(np.float32)
    idx = g.integers(0, len(src), n) if idx is None else idx
    for k, t, v, f in (('rot', 'FLOAT_VECTOR', R, 'vector'), ('scl', 'FLOAT', S, 'value'), ('pick', 'INT', idx.astype(np.int32), 'value')): me.attributes.new(k, t, 'POINT').data.foreach_set(f, v.ravel())
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    c = bpy.data.collections.new(name+'src')
    for i, s in enumerate(src): q = bpy.data.objects.new(f'{i:03d}', s.data); [q.data.materials for _ in ()]; c.objects.link(q)
    t = bpy.data.node_groups.new(name, 'GeometryNodeTree'); t.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); t.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N_ = t.nodes.new; L = t.links.new; a, z = N_('NodeGroupInput'), N_('NodeGroupOutput'); ci = N_('GeometryNodeCollectionInfo'); ci.inputs['Collection'].default_value = c; ci.inputs['Separate Children'].default_value = True; ci.inputs['Reset Children'].default_value = True
    ip = N_('GeometryNodeInstanceOnPoints'); ip.inputs['Pick Instance'].default_value = True; L(a.outputs[0], ip.inputs['Points']); L(ci.outputs[0], ip.inputs['Instance'])
    def attr(k, ty):
        q = N_('GeometryNodeInputNamedAttribute'); q.data_type = ty; q.inputs['Name'].default_value = k; return q.outputs['Attribute']
    e = N_('FunctionNodeEulerToRotation'); L(attr('rot', 'FLOAT_VECTOR'), e.inputs[0]); L(e.outputs[0], ip.inputs['Rotation']); L(attr('scl', 'FLOAT'), ip.inputs['Scale']); L(attr('pick', 'INT'), ip.inputs['Instance Index']); L(ip.outputs[0], z.inputs[0])
    o.modifiers.new('gn', 'NODES').node_group = t; print('DBG', name, n, flush=True); return o

def tile(name, src, n, size, S=(.6, 1.2), seed=1, p=None, tilt=.14):
    """Many plants merged into one square of meadow, so a hillside needs hundreds of copies rather than a million"""
    g = np.random.default_rng(seed); obs = []; pk = g.choice(len(src), n, p=p)
    for i in pk:
        o = bpy.data.objects.new('t', src[i].data); o.location = (*g.uniform(-size/2, size/2, 2), 0); o.rotation_euler = (*g.normal(0, tilt, 2), g.uniform(0, 6.28)); o.scale = (g.uniform(*S),)*3; bpy.context.collection.objects.link(o); obs.append(o)
    base = obs[0]; base.data = base.data.copy()
    with bpy.context.temp_override(active_object=base, object=base, selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    base.data.transform(base.matrix_basis); bpy.context.collection.objects.unlink(base); base.matrix_basis = Matrix(); base.name = name; return base
def meadow(name, land, tiles, size, along, reach, w0=3.1, dens=1., seed=1, far=1.7, mask=None):
    """Lay meadow squares beside the road on both sides, tipped to follow the slope"""
    g = np.random.default_rng(seed); r = land.road; st = size*.72; s = np.arange(*along, st); y = np.arange(w0+size*.42, reach, st); y = np.r_[-y[::-1], y]; S, Y = np.meshgrid(s, y); S = (S+g.uniform(-.3, .3, S.shape)*size).ravel().clip(0, r.L); Y = Y.ravel(); Y = Y+g.uniform(0, .3, Y.shape)*size*np.sign(Y)
    k = g.random(len(Y)) < dens*smooth(reach, reach*.55, np.abs(Y)); S, Y = S[k], Y[k]; C = np.stack([np.interp(S, r.u, r.P[:, i]) for i in range(2)], 1); T = np.stack([np.interp(S, r.u, r.T[:, i]) for i in range(2)], 1); Q = C+np.stack([-T[:, 1], T[:, 0]], 1)*Y[:, None]
    d = r.near(Q[:, 0], Q[:, 1])[0]; k = d > w0+size*.36
    if mask is not None: k &= mask(Q[:, 0], Q[:, 1])
    Q = Q[k]; e = size*.4; h = land.h; Z = h(Q[:, 0], Q[:, 1]); gx = (h(Q[:, 0]+e, Q[:, 1])-h(Q[:, 0]-e, Q[:, 1]))/(2*e); gy = (h(Q[:, 0], Q[:, 1]+e)-h(Q[:, 0], Q[:, 1]-e))/(2*e); rz = g.uniform(0, 6.283, len(Q))
    c, s_ = np.cos(rz), np.sin(rz); u, v = gx*c+gy*s_, -gx*s_+gy*c; rx, ry = np.arctan(v), -np.arctan(u*np.cos(np.arctan(v)))      # slope in the tile's own turned frame
    scatter(name, np.c_[Q, Z-.015], tiles, g.uniform(.85, 1.15, len(Q)), rz=np.stack([rx, ry, rz], 1), seed=seed)
# ---------- the road ----------
class Road:
    """A smooth centre line with heights. s runs from 0 to L in metres."""
    def __init__(s, pts, n=3000, w=2.9):
        P = spline(np.array(pts, float), n); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s.L = d[-1]; u = np.linspace(0, s.L, n); s.P = np.stack([np.interp(u, d, P[:, i]) for i in range(3)], 1); s.u = u; s.w = w
        for _ in range(60): s.P[1:-1, 2] = (s.P[:-2, 2]+s.P[2:, 2])/2*.5+s.P[1:-1, 2]*.5
        T = np.gradient(s.P, axis=0); s.T = T/np.linalg.norm(T, axis=1)[:, None]; s.K = np.gradient(np.unwrap(np.arctan2(s.T[:, 1], s.T[:, 0])))/np.gradient(u); s.K = np.convolve(np.pad(s.K, 60, 'edge'), np.ones(121)/121, 'valid')
    def at(s, q): return np.array([np.interp(q, s.u, s.P[:, i]) for i in range(3)])
    def dir(s, q): t = np.array([np.interp(q, s.u, s.T[:, i]) for i in range(3)]); return t/np.linalg.norm(t)
    def side(s, q): t = s.dir(q); v = np.array([-t[1], t[0], 0]); return v/np.linalg.norm(v)
    def off(s, q, y, z=0.): return s.at(q)+s.side(q)*y+np.array([0, 0, z])
    def near(s, X, Y, pad=60):
        """Distance to the centre line, signed side, road height and position along it, for any points"""
        X, Y = np.asarray(X, float), np.asarray(Y, float); x0, y0 = X.ravel(), Y.ravel(); lo, hi = s.P.min(0)-pad, s.P.max(0)+pad; ok = (x0 > lo[0]) & (x0 < hi[0]) & (y0 > lo[1]) & (y0 < hi[1]); x, y = x0[ok], y0[ok]; st = max(1, len(s.P)//(700 if pad < 100 else 220)); Q = s.P[::st]; D = np.full(len(x), 1e9); I = np.zeros(len(x), int)
        for a in range(0, len(x), 200000):
            d = (x[a:a+200000, None]-Q[None, :, 0])**2+(y[a:a+200000, None]-Q[None, :, 1])**2; i = d.argmin(1); I[a:a+200000] = i*st; D[a:a+200000] = np.sqrt(d[np.arange(len(i)), i])
        p, t = s.P[I], s.T[I]; al = (x-p[:, 0])*t[:, 0]+(y-p[:, 1])*t[:, 1]; sg = np.sign((y-p[:, 1])*t[:, 0]-(x-p[:, 0])*t[:, 1]); per = np.abs((y-p[:, 1])*t[:, 0]-(x-p[:, 0])*t[:, 1]); D = np.where(np.abs(al) < 3*st*s.L/len(s.P), per, D); z = p[:, 2]+t[:, 2]*np.clip(al, -5, 5)
        out = []
        for v, e in ((D, 1e3), (sg, 1.), (z, 0.), (s.u[I], 0.)): q = np.full(len(x0), e); q[ok] = v; out.append(q.reshape(X.shape))
        return out
    def mesh(s, mat, w=None, crown=.05, lift=.0):
        w = w or s.w; u = np.linspace(-1, 1, 25); n = np.stack([-s.T[:, 1], s.T[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]
        V = s.P[:, None]+np.concatenate([n[:, None]*(u*w)[None, :, None], (crown*(1-u**2)+lift)[None, :, None]*np.ones((len(n), 1, 1))], -1)
        V[:, [0, -1], 2] -= .22      # the edge turns down into the ground, so no gap shows under it
        o = mesh('road', V.reshape(-1, 3), gridfaces(25, len(n)), mat, uv=np.stack([np.repeat(s.u, 25), np.tile(u*w, len(n))], 1)); return o
def smoothmax(a, b, k): h = np.clip(.5+.5*(a-b)/k, 0, 1); return b+(a-b)*h+k*h*(1-h)
class Land:
    """Terrain from a height function, cut to the road, in a fine patch near the action and a coarse one to the horizon."""
    def __init__(s, fn, road, shoulder=1.2, bank=7., drop=.0, fit=150.):
        s.fn, s.road, s.sh, s.bk, s.dr, s.fit = fn, road, shoulder, bank, drop, fit; s.gap = None
        if road: e = road.P[:, 2]-fn(road.P[:, 0], road.P[:, 1]); k = 401; s.err = np.convolve(np.pad(e, k//2, 'edge'), np.ones(k)/k, 'valid')*(fit > 1)
    def h(s, X, Y):
        X, Y = np.asarray(X, float), np.asarray(Y, float); H = s.fn(X, Y)
        if s.road:
            d, sg, z, u = s.road.near(X, Y, s.fit*2.6); H = H+np.interp(u, s.road.u, s.err)*np.exp(-(d/s.fit)**2)      # the hills rise or sink to meet the road
            d, sg, z, u = s.road.near(X, Y); w = smooth(s.road.w+s.sh, s.road.w+s.sh+s.bk, d)
            if s.gap: w = np.maximum(w, 1-smooth(s.gap[1], s.gap[1]+3.5, np.abs(u-s.gap[0])))                 # a bridge: the ground stays down
            H = (z+s.dr+.05*fbm(X*.8, Y*.8, 3, 5)*np.clip(d-s.road.w, 0, 1))*(1-w)+H*w
        return H
    def patch(s, c, size, n, mat, sink=None):
        n = n//2 if LITE else n
        t = np.linspace(-size/2, size/2, n); X, Y = np.meshgrid(t+c[0], t+c[1]); H = s.h(X, Y)
        if sink: r = np.maximum(np.abs(X-sink[0]), np.abs(Y-sink[1])); H = H-smooth(sink[2]*.5, sink[2]*.5-size/n*4, r)*6.
        o = mesh('land', np.stack([X, Y, H], -1).reshape(-1, 3), gridfaces(n, n), mat); return X, Y, H
    def over(s, p, k):
        """Lift a camera position so it clears the ground by k metres"""
        p = np.array(p, float); p[2] = max(p[2], float(s.h(np.array([p[0]]), np.array([p[1]]))[0])+k); return p
def slope(H, dx): gy, gx = np.gradient(H, dx); return np.hypot(gx, gy)
def pick(P, dens, g): return P[g.random(len(P)) < dens]

# ---------- materials ----------
def tex(m, d, kind, scale, data=False, vec=None, box=False):
    import glob; pat = dict(diff=('diff', 'col'), rough=('rough',), nor=('nor_gl',), disp=('disp', 'height'))[kind]
    f = next(q for p in pat for q in glob.glob(f'{PH}/{d}/**/*_{p}_*', recursive=True)); im = bpy.data.images.load(f, check_existing=True)
    if kind != 'diff': im.colorspace_settings.name = 'Non-Color'
    v = m.n('Mapping', vector_type='POINT', Vector=vec or m.obj(), Scale=(1/scale,)*3).outputs[0]; return m.n('TexImage', image=im, Vector=v, projection='BOX' if box else 'FLAT', projection_blend=.3 if box else 0.).outputs[0]
def hsv(m, c, h=0., s=1., v=1.): return m.n('HueSaturation', Hue=.5+h, Saturation=s, Value=v, Color=c).outputs[0]
def layer(m, d, scale, hs=(0, 1, 1), box=False):
    """A scanned ground: colour with its tiling broken up by a second, larger copy, and height for relief"""
    a = tex(m, d, 'diff', scale, box=box); b = tex(m, d, 'diff', scale*4.7, box=box); c = m.mix(m.ramp(m.noise(.9/scale, 4, .6), .35, .65), a, b); return hsv(m, c, *hs), m.math('ADD', tex(m, d, 'disp', scale, box=box), m.math('MULTIPLY', tex(m, d, 'disp', scale*4.7, box=box), 2.))
def dye(m, c, lo, hi, f, mean=.16):
    """Keep the scan's light and dark detail but give it our own colour, drifting from lo to hi"""
    l = m.math('POWER', m.math('DIVIDE', m.n('RGBToBW', Color=c).outputs[0], mean), .75); k = m.mix(f, lo, hi); n = m.t.nodes.new('ShaderNodeVectorMath'); n.operation = 'SCALE'; m.t.links.new(k, n.inputs[0]); m.t.links.new(l, n.inputs['Scale']); return n.outputs[0]
def air(m, sh, col, d0, d1, top=.9, pw=1.):
    z = m.n('CameraData').outputs['View Distance']; f = m.math('MULTIPLY', m.math('SUBTRACT', 1., m.math('EXPONENT', m.math('MULTIPLY', m.math('MAXIMUM', m.math('SUBTRACT', z, d0), 0.), -1./d1))), top)
    return m.n('MixShader', Fac=f, Shader=sh, Shader_001=m.n('Emission', Color=col, Strength=1.).outputs[0]).outputs[0]
def asphalt(name='asphalt', line=True, d='asphalt_04', val=1., dust=(.30, .25, .19), wet=0., snow=0., haze=None):
    m = M(name); uv = m.n('UVMap').outputs[0]; xy = m.n('SeparateXYZ', Vector=uv); u, v = xy.outputs[0], xy.outputs[1]; av = m.math('ABSOLUTE', v)
    c = hsv(m, tex(m, d, 'diff', 3., vec=uv), 0, .6, val); big = m.noise(.35, 6, .62, uv); fine = m.noise(9, 5, .6, uv)
    tr = m.math('MULTIPLY', m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', av, 1.25)), .75, .1), .28); c = m.mix(tr, c, (.02, .02, .021))
    c = m.mix(m.ramp(m.math('ADD', av, m.math('MULTIPLY', m.math('SUBTRACT', m.noise(1.4, 6, .65, uv), .5), 1.7)), 2.1, 3.0, 0, .9), c, dust); r = m.math('SUBTRACT', m.ramp(fine, .3, .7, .70, .92), m.math('MULTIPLY', m.ramp(big, .48, .60), .62*wet))
    if line:
        worn = m.ramp(m.noise(6, 6, .7, uv), .36, .56); ds = m.math('LESS_THAN', m.math('FRACT', m.math('DIVIDE', u, 9.)), .42); ln = m.math('MULTIPLY', m.math('MULTIPLY', m.ramp(av, .075, .055), ds), worn); ed = m.math('MULTIPLY', m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', av, 2.55)), .062, .045), m.math('MULTIPLY', worn, .85))
        c = m.mix(m.math('MULTIPLY', ln, .85), c, (.72, .70, .64)); c = m.mix(m.math('MULTIPLY', ed, .85), c, (.70, .48, .10) if line == 'yellow' else (.70, .68, .62))
    if snow: k = m.ramp(m.math('ADD', m.math('MULTIPLY', av, .16), m.noise(1.1, 7, .62, uv)), .74-snow, .86-snow); c = m.mix(k, c, (.80, .83, .88))
    b = m.bump(tex(m, d, 'disp', 3., vec=uv), .012); p = m.n('BsdfPrincipled', Roughness=r, Normal=b); m.set(p, 'Base Color', c); m.surf(air(m, p.outputs[0], *haze) if haze else p.outputs[0]); return m.m
def hdri(name, sun_at=None, k=1., rot=0., sat=1., extra=None):
    """A photographed sky, turned so its sun (or moon) stands at the compass angle sun_at, in degrees from +x."""
    import glob, json
    p = f'{PH}/sky/{name}.sun'; f0 = glob.glob(f'{PH}/sky/{name}_*k.exr')[0]
    if not os.path.exists(p):
        q = bpy.data.images.load(f0); w, h = q.size; a = np.empty(w*h*4, np.float32); q.pixels.foreach_get(a); a = a.reshape(h, w, 4)[..., 1]; r, c = divmod(int(a.argmax()), w); bpy.data.images.remove(q); json.dump([180-c/w*360, (r/h-.5)*180, float(a.max()), float(a[h//2:].mean())], open(p, 'w'))
    az, el, mx, me = json.load(open(p)); print('DBG sky', name, 'sun', round(az), round(el), 'peak', round(mx, 1), 'mean', round(me, 3), flush=True)
    if sun_at is not None: rot = az-sun_at
    def f(m):
        im = bpy.data.images.load(f0); v = m.n('Mapping', vector_type='POINT', Vector=m.n('TexCoord').outputs['Generated'], Rotation=(0, 0, math.radians(rot))).outputs[0]
        c = hsv(m, m.n('TexEnvironment', image=im, Vector=v).outputs[0], 0, sat, 1.)
        if extra: c = extra(m, c)
        return m.n('Background', Color=c, Strength=k).outputs[0]
    world(f)
# ---------- cast ----------
def dog(name, h, loc, yaw, depth=.30, lit=.0, flip=False):
    """A photographed dog, gently inflated so it keeps its shape while the camera passes. yaw 0 looks along -y."""
    z = np.load(f'{HERE}/dogs/{name}-z.npy'); im = bpy.data.images.load(f'{HERE}/dogs/{name}.png', check_existing=True); H, W = z.shape; st = max(1, H//150); z = z[::st, ::st]; r, c = z.shape; s = h/H
    X, Z_ = np.meshgrid((np.arange(c)*st-W/2)*s, (H-6-np.arange(r)*st)*s); Y = -z*depth*h; uv = np.stack([np.meshgrid(np.arange(c)*st/W, 1-np.arange(r)*st/H)[i] for i in (0, 1)], -1).reshape(-1, 2)
    if flip: X = -X
    m = M('dog'); t = m.n('TexImage', image=im, extension='CLIP', Vector=m.n('UVMap').outputs[0]); col = hsv(m, t.outputs[0], 0, 1.05, .92); p = m.n('BsdfPrincipled', Roughness=.85, Sheen_Weight=.15); m.set(p, 'Base Color', col); 
    m.surf(m.n('MixShader', Fac=m.ramp(t.outputs[1], .35, .65), Shader=m.n('BsdfTransparent').outputs[0], Shader_001=p.outputs[0]).outputs[0])
    F = gridfaces(c, r); F = F if flip else F[:, ::-1]; o = mesh('dog', np.stack([X, Y, Z_], -1).reshape(-1, 3), F, m.m, uv=uv); o.location = loc; o.rotation_euler = (0, 0, yaw); lib.DOGS[name] = (o, h); return o
def fuse(tops):
    """Weld everything under each moving part into one mesh, so a frame only has to update a handful of shapes"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); tops = list(tops); owner = {}
    def walk(o, top):
        for c in o.children:
            tp = c if c in tops else top; owner[c] = tp; walk(c, tp)
    walk(tops[0], tops[0]); groups = {}; dead = []
    for o, tp in owner.items():
        if o.type not in ('MESH', 'CURVE'): continue
        if o.hide_render: dead.append(o); continue
        if o.name.startswith('dog'): continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(tp.matrix_world.inverted() @ o.matrix_world)
        if (tp.matrix_world.inverted() @ o.matrix_world).determinant() < 0: me.flip_normals()
        groups.setdefault(tp, []).append(me); dead.append(o)
    for tp, ms in groups.items():
        obs = [bpy.data.objects.new('part', me) for me in ms]; [bpy.context.collection.objects.link(q) for q in obs]
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        obs[0].parent = tp; obs[0].matrix_parent_inverse = Matrix()
    for o in dead:
        if o not in tops: bpy.data.objects.remove(o)
class Ride:
    """Bike, rider and the German Shepherd on the back, moving along a road"""
    def __init__(s, road, lit=1., pup=True, side=1):
        s.road = road; s.root, s.st, s.wf, s.wr = bike(lit); s.r = rider(); s.r.parent = s.root
        for o in bpy.data.objects:
            if o.name.split('.')[0] in ('stand', 'sfoot'): o.hide_render = True
        if pup:       # sits across the back seat, looking the way we ride
            o = dog('gsdside', .74, (.50, -.02*side, .915), 0 if side < 0 else math.pi, .34, flip=side < 0); o.parent = s.root; s.pup = o
        else:         # a canvas roll bag with a bedroll on top, strapped to the rack
            bag, pad, belt = plain('bag', (.050, .056, .036), .9), plain('pad', (.33, .27, .19), .95), plain('belt', (.022, .018, .015), .7)
            for mt, r_, w_, z_ in ((bag, .118, .25, 1.075), (pad, .066, .27, 1.250)):
                pr = [(0, -w_+.012), (r_*.55, -w_+.004), (r_*.86, -w_+.006), (r_*.98, -w_+.030), (r_, -w_*.5), (r_*1.015, 0), (r_, w_*.5), (r_*.98, w_-.030), (r_*.86, w_-.006), (r_*.55, w_-.004), (0, w_-.012)]; b_ = lathe('bag', pr, mt, 48, 'Y'); X = np.array([v.co for v in b_.data.vertices]); X += X*[1, 0, 1]*(.035*fbm(X[:, 1]*14, np.arctan2(X[:, 0], X[:, 2])*2.2, 4, 7))[:, None]; b_.data.vertices.foreach_set('co', X.astype(np.float32).ravel()); b_.location = (.90, 0, z_); b_.parent = s.root
                for y_ in (-.13, .13): th = np.linspace(0, 2*np.pi, 40, endpoint=False); q_ = lathe('belt', [(r_*1.02, y_-.014), (r_*1.05, y_-.013), (r_*1.05, y_+.013), (r_*1.02, y_+.014)], belt, 48, 'Y'); q_.location = (.90, 0, z_); q_.parent = s.root
        fuse([s.root, s.st, s.wf, s.wr, bpy.data.objects['headg']])
        if NIGHT:
            l = bpy.data.lights.new('beam', 'SPOT'); l.energy = 2200; l.color = (1, .90, .74); l.spot_size = math.radians(56); l.spot_blend = .95; l.shadow_soft_size = .05; o = bpy.data.objects.new('beam', l); bpy.context.collection.objects.link(o); o.location = (-.86, 0, 1.03); o.rotation_euler = Vector((-1, 0, -.055)).to_track_quat('-Z', 'Y').to_euler(); o.parent = s.root
    def go(s, q, y=1.35, flat=1.):
        """Put the bike at distance q, y metres to the side of the centre line, leaning into the bend. flat=0 holds it level."""
        d = s.road.dir(q); p = s.road.off(q, y, .045); k = float(np.interp(q, s.road.u, s.road.K)); s.root.location = p; yaw = math.atan2(d[1], d[0])+math.pi; pit = math.asin(d[2])*flat; lean = np.clip(k*9*9/9.8, -.42, .42)
        s.root.rotation_mode = 'XYZ'; s.root.rotation_euler = (Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(pit, 3, 'Y') @ Matrix.Rotation(lean, 3, 'X')).to_euler()
        for w, r in ((s.wf, .377), (s.wr, .345)): w.rotation_mode = 'XYZ'; w.rotation_euler = (0, -q/r, 0)
        s.st.rotation_euler = (0, 0, np.clip(k*.9, -.2, .2)*.5*flat); s.p = p; s.d = d; return p
def stand(land, road, name, h, q, y, look, **k):
    """A dog by the road at distance q, y metres to the left, turned towards the point look"""
    p = road.off(q, y); p[2] = float(land.h(np.array([p[0]]), np.array([p[1]]))[0])-.01; f = np.array(look, float)-p; return dog(name, h, p, math.atan2(f[0], -f[1]), **k)
def beside(land, road, n, along, y0, y1, g, bias=1., gap=0., sides=(-1, 1), sink=.1, minr=0.):
    """Points on the ground beside the road, thinning outwards, never closer together than gap"""
    q = g.uniform(*along, n); y = (y0+(y1-y0)*g.random(n)**bias)*g.choice(sides, n); C = np.stack([np.interp(q, road.u, road.P[:, i]) for i in range(2)], 1); T = np.stack([np.interp(q, road.u, road.T[:, i]) for i in range(2)], 1); T /= np.linalg.norm(T, axis=1)[:, None]; Q = C+np.stack([-T[:, 1], T[:, 0]], 1)*y[:, None]; k = road.near(Q[:, 0], Q[:, 1])[0] > y0*.95; Q = Q[k]
    if gap:
        keep = []; cell = {}
        for p in Q:
            c = (int(p[0]//gap), int(p[1]//gap))
            if all(np.hypot(*(p-r)) > gap for i in (-1, 0, 1) for j in (-1, 0, 1) for r in cell.get((c[0]+i, c[1]+j), ())): cell.setdefault(c, []).append(p); keep.append(p)
        Q = np.array(keep)
    return np.c_[Q, land.h(Q[:, 0], Q[:, 1])-sink]
def eye(): cam = Cam([(0, (0, 0, 0), (0, 0, 0), 35, None, 8), (1, (0, 0, 0), (0, 0, 0), 35, None, 8)]); return cam.o, cam.c
def shoot(c, d, pos, at, lens, focus, f=5.6):
    if TALL: at = np.array([*(np.array(focus, float)*.62+np.array(at, float)*.38)[:2], at[2]+.35])
    c.location = pos; aim(c, at); d.lens = lens; d.dof.focus_distance = float(np.linalg.norm(np.array(focus)-pos)); d.dof.aperture_fstop = f
def night(el=34, az=215, k=.4, rot=60, sky=.05, fill=.018, name='qwantani_night_puresky'):
    """Moonlight from one side, a deep blue sky with its real stars, and just enough fill to see into the shadows"""
    def deep(m, c):
        q = m.t.nodes.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY'; m.t.links.new(m.n('Gamma', Color=c, Gamma=2.1).outputs[0], q.inputs[0]); q.inputs[1].default_value = (.42, .62, 1.); w = m.t.nodes.new('ShaderNodeVectorMath'); w.operation = 'SCALE'; m.t.links.new(q.outputs[0], w.inputs[0]); m.t.links.new(m.math('ADD', fill, m.math('MULTIPLY', m.n('LightPath').outputs['Is Camera Ray'], sky-fill)), w.inputs['Scale']); return w.outputs[0]
    hdri(name, None, 1., rot, extra=deep); sun(sundir(el, az), k, (.52, .70, 1.), .7)
def green(v=1.):
    """The plants of the wet hills: tufts, flowers, ferns, shrubs and broadleaf trees"""
    A = asset; G = dict(grass=[A('grass_medium_01', f'grass_medium_01_{k}_LOD1', (.0, 1.2, 1.5*v), 2.1) for k in ('large_a', 'large_b', 'mid_a', 'mid_b', 'tall_a', 'tall_b')]+[A('grass_medium_02', f'grass_medium_02_{k}', (.03, 1.25, 1.5*v), 1.35) for k in 'abcd'], bloom=[A('celandine_01', f'celandine_01_{k}_LOD1', None, 1.6) for k in 'abcd'], fern=[A('fern_02', f'fern_02_{k}', None, 1.1) for k in 'abcd'], shrub=[A('shrub_02', f'shrub_02_{k}_LOD1', (.02, 1.15, 1.3*v)) for k in 'abc']+[A('searsia_lucida', f'searsia_lucida_{k}_LOD1', (.02, 1.15, 1.3*v)) for k in 'abcd'], rock=[A('rock_moss_set_01', f'rock_moss_set_01_rock0{i}') for i in range(1, 7)])
    G['tree'] = [A('jacaranda_tree', 'jacaranda_tree_LOD1', (.03, 1.2, 1.25*v)), A('island_tree_01', 'island_tree_01_LOD1', (.03, 1.2, 1.3*v), 2.3), A('island_tree_02', 'island_tree_02_LOD1', (.03, 1.2, 1.3*v), 2.6), A('tree_small_02', 'tree_small_02_LOD1', (.02, 1.2, 1.25*v), 2.4), A('searsia_burchellii', 'searsia_burchellii_large_LOD2', (.03, 1.2, 1.35*v), 2.2)]; return G
def palms(kind='areca', n=3, seed=1):
    """Palms built leaf by leaf: slender arecas and leaning coconut palms"""
    out = []; bk = M('palmbark'); v = bk.obj(); z = bk.n('SeparateXYZ', Vector=v).outputs[2]; ring = bk.ramp(bk.math('FRACT', bk.math('MULTIPLY', z, 5.)), .0, .22); nn = bk.noise(3, 6, .6, v); p = bk.n('BsdfPrincipled', Roughness=.9, Normal=bk.bump(ring, .02)); bk.set(p, 'Base Color', bk.mix(ring, (.05, .045, .032), bk.mix(nn, (.13, .12, .09), (.24, .22, .17)))); bk.surf(air(bk, p.outputs[0], *AIR) if AIR else p.outputs[0])
    lf = M('palmleaf'); nn = lf.noise(1.3, 4, .6, lf.obj()); c = lf.mix(nn, (.030, .075, .010), (.075, .130, .018)); p = lf.n('BsdfPrincipled', Roughness=.38, Specular_IOR_Level=.5); lf.set(p, 'Base Color', c); sh = lf.n('MixShader', Fac=.38, Shader=p.outputs[0], Shader_001=lf.n('BsdfTranslucent', Color=lf.mix(nn, (.09, .20, .02), (.17, .30, .03))).outputs[0]).outputs[0]; lf.surf(air(lf, sh, *AIR) if AIR else sh)
    for k in range(n):
        g = np.random.default_rng(seed*31+k); H = g.uniform(6.5, 9.5) if kind == 'areca' else g.uniform(8, 13); R = .085 if kind == 'areca' else .15; bend = g.uniform(.1, .5) if kind == 'areca' else g.uniform(1., 3.); t = np.linspace(0, 1, 30); a0 = g.uniform(0, 6.28); C = np.c_[np.cos(a0)*bend*t**1.7, np.sin(a0)*bend*t**1.7, H*t]
        K = [tube('trunk', C, R*(1.25-.45*t+.5*np.exp(-t*14)), bk.m, 12)]
        if kind == 'areca': K.append(tube('shaft', np.array([C[-1]-[0, 0, .15], C[-1]+[0, 0, .3], C[-1]+[0, 0, .75]]), np.array([.10, .105, .06]), lf.m, 12)); top = C[-1]+[0, 0, .6]
        else: top = C[-1]
        V, F = [], []; nf = 11 if kind == 'areca' else 22
        for i in range(nf):
            az = i*2.4+g.normal(0, .15); el = g.uniform(.35, 1.25) if kind == 'areca' else 1.25-1.75*(i/nf)+g.normal(0, .08); L = g.uniform(1.7, 2.3) if kind == 'areca' else g.uniform(3., 4.); s = np.linspace(0, 1, 34); drop = (1.1 if kind == 'areca' else 1.25)*s**1.6; an = el-drop; hx = np.cumsum(np.cos(an))*L/34; hz = np.cumsum(np.sin(an))*L/34; d = np.array([np.cos(az), np.sin(az), 0]); sd = np.array([-d[1], d[0], 0]); X = top+hx[:, None]*d+hz[:, None]*np.array([0, 0, 1.]); K.append(tube('rib', X, .016*(1-.8*s), lf.m, 5))
            for j in range(3, 34):
                ll = (.62 if kind == 'areca' else .95)*np.sin(np.pi*min(1, .12+.80*s[j]))**.6; w = .050 if kind == 'areca' else .046
                for q in (-1, 1): tan = np.array([np.cos(az)*np.cos(an[j]), np.sin(az)*np.cos(an[j]), np.sin(an[j])]); o1 = X[j]+(sd*q*.80+tan*.55+[0, 0, .15])*ll*.5; o2 = X[j]+(sd*q*.86+tan*.62+[0, 0, -.42+g.normal(0, .08)])*ll; b = len(V); V += [X[j]-tan*w*.4, X[j]+tan*w*.4, o1+tan*w, o1-tan*w, o2]; F += [(b, b+1, b+2, b+3), (b+3, b+2, b+4)]
        K.append(mesh('fronds', V, F, lf.m)); base = K[0]
        with bpy.context.temp_override(active_object=base, object=base, selected_objects=K, selected_editable_objects=K): bpy.ops.object.join()
        bpy.context.collection.objects.unlink(base); out.append(base)
    return out
def chase(road, q, back, side, up, land=None, clear=.8):
    """A camera position given in the rider's own terms: metres behind, metres to the left, metres up"""
    d = road.dir(q); d[2] = 0; d /= np.linalg.norm(d); p = road.at(q)-d*back+np.array([-d[1], d[0], 0])*side+np.array([0, 0, up]); return land.over(p, clear) if land else p
def finish(exp=0., look='AgX - Medium High Contrast', blur=.35, lamps=()):
    for m in bpy.data.materials: m.cycles.emission_sampling = 'AUTO' if m.name.split('.')[0] in lamps else 'NONE'      # haze is not a light source
    sc = bpy.context.scene; sc.view_settings.look = look; sc.view_settings.exposure = exp; sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 6; sc.cycles.sample_clamp_direct = 0; sc.cycles.sample_clamp_indirect = 6
