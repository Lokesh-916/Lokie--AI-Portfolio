"""The shield: a scalloped dhal of our own, in polished steel and teal enamel. Its rings are the internships."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from maul import emblem
sc = reset()
dish = lambda q: .235*(1-q*q)                                 # height of the dome at radius q
def painted(name, col, deep):
    m = M(name); v = m.obj(); sp = m.n('SeparateXYZ', Vector=v); x, y = sp.outputs[0], sp.outputs[1]; rad = m.math('SQRT', m.math('ADD', m.math('MULTIPLY', x, x), m.math('MULTIPLY', y, y)))
    spin = m.n('CombineXYZ', X=m.math('MULTIPLY', rad, 260.), Y=m.math('MULTIPLY', m.math('ARCTAN2', y, x), 1.2)).outputs[0]; br = m.n('TexNoise', Vector=spin, Scale=1., Detail=3).outputs[0]   # turned on a lathe
    n = m.noise(3.5, 8, .62, v)
    def scr(rot, sc, lo): w = m.n('Mapping', vector_type='POINT', Vector=v, Rotation=(0, 0, rot), Scale=sc).outputs[0]; return m.ramp(m.n('TexNoise', Vector=w, Scale=1., Detail=2, Distortion=.6).outputs[0], lo, lo+.025)
    s1, s2, s3 = scr(.35, (2.2, 95, 3), .715), scr(1.9, (1.6, 80, 3), .72), scr(2.65, (3, 120, 3), .72)
    sc_ = m.math('MAXIMUM', m.math('MAXIMUM', m.ramp(s1, .66, .69), m.ramp(s2, .67, .70)), m.ramp(s3, .67, .70)); e = m.math('MULTIPLY', m.edge(.014), m.ramp(m.noise(14, 6, .7, v), .36, .56)); chip = m.ramp(m.noise(9, 10, .72, v), .665, .69)
    bare = m.math('MAXIMUM', m.math('MAXIMUM', e, chip), m.math('MULTIPLY', sc_, .75)); c = m.mix(m.ramp(n, .3, .72), col, deep); c = m.mix(bare, c, (.60, .60, .61))
    t = m.n('Tangent', direction_type='RADIAL', axis='Z').outputs[0]
    m.bsdf(Base_Color=c, Metallic=.95, Roughness=m.math('ADD', m.ramp(n, .3, .7, .24, .40), m.math('MULTIPLY', br, .08)), Anisotropic=.72, Tangent=t, Coat_Weight=.22, Coat_Roughness=.12, Normal=m.bump(m.math('ADD', m.math('MULTIPLY', br, .22), m.math('MULTIPLY', bare, -.6)), .0016)); return m.m
steel, trim, teal = painted('steel', (.66, .68, .70), (.40, .42, .45)), painted('trim', (.80, .81, .83), (.52, .53, .56)), painted('teal', (.010, .150, .150), (.004, .065, .072))
dark = metal('dark', (.05, .052, .058), .4, .008, .3)
RX = [(.795, 1.0, steel), (.605, .789, teal), (.415, .599, steel), (0, .409, teal)]; rings = []
for i, (a, b, mt) in enumerate(RX):
    q = np.linspace(a, b, 40); top = [(x, dish(x)) for x in q]
    if i == 0: top = top[:-3]+[(.985, dish(.985)+.004), (1.0, dish(1)+.004), (1.012, dish(1)-.012)]
    inner = [(a, dish(a)-.030)] if a else []; prof = inner+top+[(b if i else 1.0, dish(b)-.030)]+[(x, dish(x)-.030) for x in q[::-1]]
    o = lathe('ring', bevelprof(prof, .0045, 3), mt, 360); rings.append(o)
def warp(o, f):
    v = np.empty(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); r_, a_ = np.hypot(v[:, 0], v[:, 1]), np.arctan2(v[:, 1], v[:, 0]); r2, z2 = f(r_, a_, v[:, 2])
    o.data.vertices.foreach_set('co', np.stack([r2*np.cos(a_), r2*np.sin(a_), z2], 1).ravel()); o.data.update()
# a petalled rim, and hammered flutes at the outer edge of the enamel
warp(rings[0], lambda r, a, z: (r+np.clip((r-.93)/.07, 0, 1.2)*(.055*np.abs(np.cos(8*a))**.7-.012), z))
warp(rings[2], lambda r, a, z: (r, z+.006*np.cos(48*a)*np.clip((r-.555)/.02, 0, 1)*(z > dish(r)-.02)))
q = np.linspace(0, 2*np.pi, 721)[:-1]; ed = 1.012+(.055*np.abs(np.cos(8*q))**.7-.012)*1.17
bits = [tube('rim', np.stack([ed*np.cos(q), ed*np.sin(q), 0*q+dish(1)-.006], 1), .016, trim, 14, True)]; bits[0].parent = rings[0]
for i, r_ in ((0, .806), (1, .778), (1, .616), (2, .427), (3, .398)): o = tube('trim', np.stack([r_*np.cos(q), r_*np.sin(q), 0*q+dish(r_)+.003], 1), .0085, trim, 12, True); o.parent = rings[i]
for g in np.radians((25, 155, 205, 335)):                       # four steel bosses, as on an Indian dhal
    r_ = .697; o = lathe('boss', bevelprof([(0, .062), (.022, .056), (.040, .034), (.048, .012), (.066, .010), (.070, -.004), (0, -.004)], .004), trim, 64); o.location = (r_*math.cos(g), r_*math.sin(g), dish(r_)); o.parent = rings[1]
    for k in range(10): p = lathe('bead', [(.0075*math.cos(x), .0075*math.sin(x)) for x in np.linspace(math.pi/2, 0, 6)], trim, 12); x = k*math.pi/5; p.location = (r_*math.cos(g)+.057*math.cos(x), r_*math.sin(g)+.057*math.sin(x), dish(r_)+.010); p.parent = rings[1]
# the peak and the road, raised in steel on the centre
S = .86; Hm = emblem(runes=False); k = .355/.43; r_ = np.linspace(.002, .43, 420); A, R = np.meshgrid(np.linspace(0, 2*np.pi, 1500, endpoint=False), r_); u, w = .5+R*np.cos(A)/S, .5+R*np.sin(A)/S
hh = Hm[(w*(Hm.shape[0]-1)).astype(int), (u*(Hm.shape[1]-1)).astype(int)]; im = fimage('peak', Hm); m = M('peak'); t = m.n('SeparateColor', Color=m.n('TexImage', image=im, interpolation='Cubic').outputs[0]).outputs[0]; nn = m.noise(8, 7, .6, m.obj())
m.bsdf(Base_Color=m.mix(m.ramp(t, .1, .6), (.045, .047, .052), (.84, .85, .87)), Metallic=.96, Roughness=m.math('ADD', m.ramp(t, .1, .7, .42, .22), m.ramp(nn, .4, .7, 0., .12)), Normal=m.bump(nn, .0015))
star = mesh('peak', np.stack([R*k*np.cos(A), R*k*np.sin(A), dish(R*k)+.004+.016*hh], -1).reshape(-1, 3), gridfaces(1500, 420, cu=True), m.m, uv=np.stack([u, w], -1).reshape(-1, 2))
# gold power held between the rings
pw = emit('power', (1., .46, .08), 22 if NIGHT else 8)
for i, r_ in ((0, .797), (1, .607), (2, .417)): o = tube('power', np.stack([r_*np.cos(q), r_*np.sin(q), 0*q+dish(r_)-.004], 1), .0065, pw, 8, True); o.parent = rings[i]
hub = lathe('hub', bevelprof([(0, -.02), (.30, -.02), (.34, -.06), (.34, -.10), (.26, -.13), (0, -.13)], .01), dark, 96)
# names struck into the metal
font = bpy.data.fonts.load(HERE+'/tex/letters.ttf')
ink = inkd = plain('ink', (.92, .70, .34), .28, 1., Emission_Color=(1., .62, .22), Emission_Strength=.55 if NIGHT else .0)
dk = ink if NIGHT else plain('dk', (.012, .016, .020), .5, .5)
def engrave(ring, text, rad_, size, mat, a0=90., low=False):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = text; cu.font = font; cu.size = size; cu.space_character = 1.12; cu.extrude = .0035; cu.bevel_depth = .0012; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 6
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .02], cuts=2); b.to_mesh(me)
    v = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); rr = rad_+(-v[:, 1] if low else v[:, 1]); a = math.radians(a0)+(v[:, 0] if low else -v[:, 0])/rad_
    me.vertices.foreach_set('co', np.stack([rr*np.cos(a), rr*np.sin(a), dish(rr)+v[:, 2]+.001], 1).ravel()); me.update(); me.materials.append(mat); t = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(t); t.parent = ring
engrave(rings[0], 'FORAGE AI', .895, .085, dk); engrave(rings[0], 'JUN 2026 TO JUN 2027', .895, .062, dk, 270, True)
engrave(rings[1], 'INFOSYS SPRINGBOARD', .697, .070, inkd, 90); engrave(rings[1], 'NOV 2025 TO JAN 2026', .697, .054, inkd, 270, True)
engrave(rings[2], 'SAMSUNG INNOVATION CAMPUS', .507, .055, dk, 90); engrave(rings[2], 'DEC 2024 TO MAR 2025', .507, .046, dk, 270, True)
star.parent = rings[3]; root = parent(rings+[hub], 'shield'); root.scale = (1.25,)*3
if NIGHT:
    flat((.0055, .0065, .009), 1); area((-3.5, -3, 3.4), (0, 0, 0), 1.0, 300, (1, .94, .88), 4); area((3.6, -.6, 1.8), (0, 0, 0), .7, 330, (.62, .78, 1), 4); area((0, 3, 2.6), (0, 0, 0), 3, 160, (.8, .9, 1), .6); area((.5, -5, -1.5), (0, 0, 0), 3, 26); area((-2, 2.5, -2), (0, 0, 0), 1, 160, (.5, .7, 1))
else:
    studio((.93, .90, .86), .84, 2.6); area((-3.5, -3, 3.4), (0, 0, 0), 1.4, 330, (1, .97, .93), 4); area((3.6, -.6, 1.8), (0, 0, 0), 1.2, 260, (.92, .96, 1), 4)
    for x in (-2.6, 2.4): o = mesh('flag', [(x-.5, -5.2, -3), (x+.5, -5.2, -3), (x+.5, -5.2, 3), (x-.5, -5.2, 3)], [(0, 1, 2, 3)], plain('black', (.01, .01, .01), .9)); o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False
cam = Cam([(0, (0, -8.6, 0), (0, 0, 0), 60, None, 9), (1, (0, -8.6, 0), (0, 0, 0), 60, None, 9)], [(0, (0, -9.0, 0), (0, 0, 0), 56, None, 9), (1, (0, -9.0, 0), (0, 0, 0), 56, None, 9)])
OFF = 0 if opt('tall') else 1.05
def fr(t):
    """It arrives spinning, stops, then opens like a gyroscope."""
    cam.at(t); fly = 1-smooth(0, .30, t); op = smooth(.34, .66, t)*(1-smooth(.86, 1, t)*.0); k = float(op)
    root.location = (lerp(OFF, -3.4, fly**1.3), lerp(0, -4.6, fly**1.6), lerp(0, 1.1, fly)); 
    root.rotation_euler = Euler((math.radians(90-lerp(0, 62, fly)-22*k), math.radians(lerp(0, 26, fly)), math.radians(lerp(0, -30, fly)+lerp(-10, -34, smooth(.3, 1, t)))))
    sp = 900*(1-(1-fly)**1)*1.0
    for i, (o, z, s) in enumerate(zip(rings, (-.50, -.16, .20, .58), (.42, -.50, .62, -.2))):
        o.location = (0, 0, z*k); a = smooth(.36, 1, t); o.rotation_euler = (math.radians([13, -9, 7, 0][i]*k), math.radians([-8, 11, -6, 0][i]*k), math.radians(sp+s*(-60*(1-a))*k*0+s*55*(a-.55)*k))
    hub.location = (0, 0, -.62*k); hub.rotation_euler = (0, 0, math.radians(sp))
P = lambda i, rr, a: (lambda: rings[i].matrix_world@Vector((rr*math.cos(a), rr*math.sin(a), dish(rr))))
if __name__ == '__main__': render('shield', 72, fr, {})
