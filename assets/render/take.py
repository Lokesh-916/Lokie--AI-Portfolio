"""One continuous shot through six lands. Everything is measured in metres along a single ride, so every land agrees on
where the bike is and where the camera is, and take.py's partner join.py can lay one land over the next around the bike."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wild import *
import json
STEP, COUNT = .85, 281                                     # metres between rendered frames; the gaps are filled in later
NAMES = ('ghats', 'forest', 'falls', 'ladakh', 'snow', 'camp'); SEAM = (40., 78., 110., 162., 198.); REACH = 11.; SIDE = 1.2; STOP = (206., 32.)
def ridden(u): x = np.clip(u-STOP[0], 0, STOP[1]); return min(u, STOP[0])+x-x*x/(2*STOP[1])      # the bike slows down into the camp
#        u    angle dist  up   aim: ahead left up  lens   (angle 0 is behind the bike, 90 its left side, 180 in front, 270 its right)
KEYS = [(-30, 26, 8.6, 2.5, 7.0, 0., 2.2, 26), (4, 26, 8.6, 2.5, 7.0, 0., 2.2, 26), (24, 29, 7.4, 2.0, 5.6, 0., 2.0, 26), (38, 42, 6.4, 1.6, 4.0, 0., 1.7, 26), (49, 88, 4.9, 1.35, 1.0, 0., 1.35, 26),
        (59, 148, 5.0, 1.25, 0., -.5, 1.5, 26), (69, 184, 4.9, 1.35, 0., -.6, 1.6, 26), (78, 214, 5.2, 1.3, 0., -.2, 1.6, 25), (86, 252, 7.8, 1.1, 0., .8, 2.6, 24), (95, 270, 9.4, 1.0, 0., 1., 3.3, 23), (104, 291, 8.6, 1.2, 1.6, .6, 2.7, 24),
        (112, 330, 7.0, 1.5, 5.0, .8, 2.2, 25), (120, 366, 6.6, 1.7, 7.0, 1.3, 2.7, 25), (130, 376, 6.8, 1.7, 7.0, 1.4, 2.8, 25), (152, 376, 6.0, 1.5, 7.0, .9, 2.8, 25), (162, 366, 5.6, 1.25, 7.0, 0., 2.4, 25), (172, 346, 5.4, 1.1, 6.0, -.6, 2.0, 25),
        (182, 341, 7.0, 2.7, 7.0, -.8, 2.2, 25), (190, 350, 8.6, 4.4, 8.0, -.4, 1.6, 25), (199, 362, 8.8, 4.1, 9.0, .2, 1.5, 25), (211, 373, 8.4, 2.6, 8.0, 2.0, 2.0, 25), (224, 381, 7.8, 1.7, 6.3, 3.5, 2.4, 25), (270, 384, 5.6, 1.4, 6.3, 3.5, 2.4, 27)]
_K = np.array(KEYS, float); _u = np.arange(-30, 270, .25); _g = np.exp(-(np.arange(-80, 81)*.25/4.)**2/2); _g /= _g.sum(); PATH = np.stack([np.convolve(np.pad(np.interp(_u, _K[:, 0], _K[:, i]), 80, 'edge'), _g, 'valid') for i in range(1, 8)], 1)
def lensing(u): return [float(np.interp(u, _u, PATH[:, i])) for i in range(7)]
def frame_of(road, q): d = road.dir(q); d[2] = 0; d /= np.linalg.norm(d); return d, np.array([-d[1], d[0], 0.])
def viewpoint(road, u, off, y=SIDE):
    """Bike position, camera position and what it looks at, for one moment of the ride"""
    az, r, up, f, l, z, lens = lensing(u); q = ridden(u)+off; d, lf = frame_of(road, q); p = road.off(q, y, .045); a = math.radians(az); return p, p-d*r*math.cos(a)+lf*r*math.sin(a)+[0, 0, up], p+d*f+lf*l+[0, 0, z], lens, d, lf
def gaze(u):
    """The rider looks a little towards the camera as it swings round, across at the waterfall as it passes, and slightly up at the peaks in Ladakh"""
    a = math.radians(lensing(u)[0]); fall = float(smooth(79, 89, u)*smooth(110, 101, u)); peak = float(smooth(112, 122, u)*smooth(170, 158, u)); cam = 40*math.sin(a)*max(0., .5-.5*math.cos(a))**.35*float(smooth(80, 71, u)+smooth(108, 116, u))
    return (0, math.radians(1.5*math.sin(u*.21)+7*fall+9*peak), math.radians(cam+50*fall+2.5*math.sin(u*.13)))
def follow(s, pos, p):
    """A soft light that stays between the camera and the rider and touches nothing else, so the face never drops into black"""
    if not hasattr(s, 'key'):
        l = bpy.data.lights.new('key', 'AREA'); l.shape = 'DISK'; l.size = 1.6; l.energy = 7 if NIGHT else 30; l.color = (.86, .92, 1.) if NIGHT else (1., .95, .87); s.key = o = bpy.data.objects.new('key', l); bpy.context.collection.objects.link(o); o.visible_glossy = False
        c = bpy.data.collections.new('lit'); up = lambda q: q is not None and (q == s.rd.root or up(q.parent)); [c.objects.link(q) for q in bpy.data.objects if q.type in ('MESH', 'CURVES') and up(q)]; o.light_linking.receiver_collection = c
    d = np.array(pos)-p; d[2] = 0; d /= np.linalg.norm(d); s.key.location = p+d*2.3+[0, 0, 2.7]; aim(s.key, p+[0, 0, 1.45])
class Take:
    def __init__(s, name, road, off, land, exp_clear=.55):
        s.i = NAMES.index(name); s.name, s.road, s.off, s.land = name, road, off, land; s.a = SEAM[s.i-1]-REACH if s.i else -99; s.b = SEAM[s.i]+REACH if s.i < 5 else 999
        s.frames = [i for i in range(COUNT) if s.a <= i*STEP <= s.b]; s.path = np.array([viewpoint(road, i*STEP, off)[1] for i in s.frames]); s.bike = np.array([viewpoint(road, i*STEP, off)[0] for i in s.frames]); s.clear = exp_clear
    def open(s, P, r=1.6, sight=0.):
        """Which plants stay: none where the camera flies, and with sight > 0 none that would hide the bike"""
        P = np.asarray(P); T = np.concatenate([s.path+(s.bike-s.path)*t for t in (np.linspace(0, .85, 6) if sight else (0,))]); R = np.repeat(np.linspace(r, max(sight, .1), 6) if sight else [r], len(s.path)); k = np.ones(len(P), bool)
        for a in range(0, len(P), 4000): k[a:a+4000] = (((P[a:a+4000, None, :2]-T[None, :, :2])**2).sum(-1) > R[None]**2).all(1)
        return k
    def shoot(s, rd, c, cd, f=6.5, extra=None):
        s.rd, s.c, s.cd, s.f, s.extra = rd, c, cd, f, extra
    def pose(s, i):
        u = i*STEP; g = ridden(u); near = min([abs(g-x) for x in SEAM]); p, pos, at, lens, d, lf = viewpoint(s.road, u, s.off); s.rd.go(g+s.off, SIDE, float(smooth(5, 16, near))); s.rd.root.location = p; bpy.data.objects['headg'].rotation_euler = gaze(u); follow(s, pos, p)
        if s.land is not None: h = float(s.land.h(np.array([pos[0]]), np.array([pos[1]]))[0]); k = h+s.clear-pos[2]; pos[2] += .5*(k+math.sqrt(k*k+.02)) if k > -.6 else 0.
        if s.extra: s.extra(u)
        if TALL: at = np.array([*(p*.72+at*.28)[:2], p[2]+(at[2]-p[2])*.75+.55]); lens *= .92
        shoot_raw(s.c, s.cd, pos, at, lens, p+[0, 0, .8], s.f); return g, p, d, lf, u
    def run(s):
        sc = bpy.context.scene; w, h = map(int, opt('size', '960x540').split('x')); r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
        tag = f'{s.name}{"" if NIGHT else "-day"}{"-tall" if TALL else ""}'; out = opt('out', HERE+'/prev'); os.makedirs(out, exist_ok=True)
        if opt('anchors'): return s.tracks(out, tag)
        vl = sc.view_layers[0]; vl.use_pass_position = True; r.image_settings.color_mode = 'RGB'; fs = opt('f'); F = [int(x) for x in fs.split(',')] if fs else [i for i in s.frames if i % 2 == 0]+([i for i in s.frames if i % 2] if not opt('half') else [])
        a, b = map(int, opt('part', '0/1').split('/'))
        for i in F[a::b]:
            p_ = f'{out}/{tag}-{i:03d}.webp'
            if i not in s.frames or (os.path.exists(p_) and opt('skip')): continue
            t0 = time.time(); g, p, d, lf, u = s.pose(i); bpy.ops.render.render(); R = bpy.data.images['Render Result']; im = r.image_settings
            if any(abs(g-x) <= REACH+.5 for x in SEAM): im.media_type = 'MULTI_LAYER_IMAGE'; im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '32'; e = p_[:-5]+'.exr'; R.save_render(e, scene=sc); where(e, p_[:-5]+'.npz', s.c, s.cd, w, h, g, p, d, lf); os.remove(e)
            im.media_type = 'IMAGE'; im.file_format = 'WEBP'; im.color_mode = 'RGB'; im.quality = int(opt('q', 92)); R.save_render(p_+'.part.webp', scene=sc); os.replace(p_+'.part.webp', p_); print('DONE', p_, round(time.time()-t0, 1), flush=True)
    def tracks(s, out, tag):
        from bpy_extras.object_utils import world_to_camera_view as w2c
        sc = bpy.context.scene; J = {k: {} for k in lib.DOGS}
        for i in s.frames:
            g, p, d, lf, u = s.pose(i); bpy.context.view_layer.update()
            for k, (o, hh) in lib.DOGS.items():
                a, b = (w2c(sc, sc.camera, o.matrix_world @ Vector((0, 0, z))) for z in (0, hh)); far = squeeze((np.array(o.location)-p)@d); here = all((g+far > x) if j < s.i else (g+far < x) for j, x in enumerate(SEAM) if j in (s.i-1, s.i))
                if here and a.z > .8 and b.z > .8 and -.1 < a.x < 1.1 and -.1 < 1-b.y < 1.05: J[k][i] = [round((a.x+b.x)/2, 4), round(1-(a.y+b.y)/2, 4), round(b.y-a.y, 4)]
        json.dump(J, open(f'{out}/{tag}.json', 'w')); print('DONE tracks', tag)
def squeeze(x, L=7.): return L*np.tanh(x/L)
def shoot_raw(c, d, pos, at, lens, focus, f): c.location = pos; aim(c, at); d.lens = lens; d.dof.focus_distance = float(np.linalg.norm(np.array(focus)-pos)); d.dof.aperture_fstop = f
def where(exr, out, c, cd, w, h, g, p, d, lf):
    """For every pixel: how far along the ride it is, and how far to the left. The sky counts as very far away."""
    import OpenImageIO as oi; q = oi.ImageInput.open(exr); sp = q.spec(); k = 0
    while True:
        n = list(sp.channelnames); j = [i for i, x in enumerate(n) if 'Position' in x]
        if j: break
        k += 1
        if not q.seek_subimage(k, 0): raise SystemExit(f'rror: no position pass, {n}')
        sp = q.spec()
    A = np.asarray(q.read_image(k, 0, j[0], j[0]+3, 'float')).reshape(h, w, 3); q.close(); bpy.context.view_layer.update(); R = np.array(c.matrix_world.to_3x3()); s_ = cd.sensor_width/max(w, h)/cd.lens if cd.sensor_fit != 'VERTICAL' else cd.sensor_height/h/cd.lens
    X, Y = np.meshgrid(np.arange(w)+.5-w/2, h/2-np.arange(h)-.5); ray = np.stack([X*s_, Y*s_, -np.ones_like(X)], -1)@R.T; ray /= np.linalg.norm(ray, axis=-1, keepdims=True); pos = np.array(c.matrix_world.translation); sky = (np.abs(A).sum(-1) < 1e-6) | ~np.isfinite(A).all(-1); A = np.where(sky[..., None], pos+ray*3000, A)
    D = A-p; np.savez(out, s=(D@d).astype(np.float16), l=(D@lf).astype(np.float16), z=np.linalg.norm(A-pos, axis=-1).astype(np.float16), g=np.float32(g))
