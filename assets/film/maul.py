"""The summit hammer: a smith's hammer of our own. Round flared faces, a faceted waist, an ash handle, brass inlay and a mountain-road emblem."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from engrave import Plate, runering, ringp

POWER = (.10, .42, 1.) if NIGHT else (1., .46, .07)
def iron(glow=0.):
    """Black forged iron: hammer marks, scale, bright worn edges"""
    m = M('forged'); v = m.obj()
    d = m.n('TexVoronoi', Vector=v, Scale=9, feature='SMOOTH_F1').outputs[0]; n = m.noise(6, 8, .62, v); f = m.noise(70, 5, .7, v); e = m.edge(.016)
    c = m.mix(m.ramp(n, .35, .7), (.085, .088, .095), (.040, .040, .044)); c = m.mix(e, c, (.52, .50, .47))
    h = m.math('ADD', m.math('MULTIPLY', d, 1.6), m.math('MULTIPLY', f, .10))
    m.bsdf(Base_Color=c, Metallic=.95, Roughness=m.ramp(n, .3, .7, .30, .52), Normal=m.bump(h, .010))
    if glow:                                                    # blue storm power at night, gold by day, running through cracks in the iron
        q = m.n('TexNoise', Vector=v, Scale=5., Detail=6.); k = m.n('VectorMath', operation='SCALE', Scale=.18); m.t.links.new(q.outputs[1], k.inputs[0]); w = m.n('VectorMath', operation='ADD'); m.t.links.new(v, w.inputs[0]); m.t.links.new(k.outputs[0], w.inputs[1])
        d = m.n('TexVoronoi', Vector=w.outputs[0], Scale=2.6, feature='DISTANCE_TO_EDGE').outputs[0]; g = m.ramp(m.noise(1.9, 3, .5, v), .40, .56)
        x = m.math('ADD', m.math('MULTIPLY', m.ramp(d, .020, .004), g), m.math('MULTIPLY', m.ramp(d, .09, .0), m.math('MULTIPLY', g, .10)))
        m.set(m.p, 'Emission Color', m.mix(x, (0, 0, 0), POWER)); m.set(m.p, 'Emission Strength', glow*2.2)
    return m.m

def ash():
    m = M('ash'); v = m.obj()
    g = m.noise(5, 6, .6, v, (9, 9, .55), 1.2); p = m.noise(40, 4, .7, v, (6, 6, .25)); n = m.noise(2.5, 5, .6, v)
    c = m.mix(m.ramp(g, .35, .65), (.36, .20, .095), (.17, .080, .034)); c = m.mix(m.ramp(n, .45, .8, 0., .55), c, (.075, .036, .018))
    return m.bsdf(Base_Color=c, Roughness=m.ramp(n, .3, .7, .32, .55), Coat_Weight=.25, Coat_Roughness=.3, Normal=m.bump(m.math('ADD', p, g), .003)).m

def emblem(ppu=1100, S=.86, runes=True):
    """Three peaks, a road that winds up to them and a ring of runes"""
    p = Plate(S, S, ppu); c = S/2
    for r, w in ((.405, .010), (.300, .007)):
        x, y, *_ = ringp(c, c, r); p.line(list(zip(x[::4], y[::4])), w)
    if runes: runering(p, c, c, .352, .070, 'I TAKE IT APART UNTIL I KNOW WHY IT WORKS ', .0070)
    p.line([(c-.255, c-.03), (c-.150, c+.095), (c-.105, c+.045), (c+.015, c+.215), (c+.115, c+.070), (c+.160, c+.120), (c+.255, c-.03)], .0125)
    p.line([(c-.045, c+.130), (c-.012, c+.095), (c+.018, c+.125), (c+.060, c+.090)], .0075)
    t = np.linspace(0, 1, 90); z = c-.265+t*.27; amp = .125*(1-t)**.8+.012; mid = c+amp*np.sin(t*9.2+.4); wd = .040*(1-t)+.010
    for s in (-1, 1): p.line(list(zip(mid+s*wd, z)), .0070)
    return p.H

def maul(glow=0.):
    fe, wood = iron(glow), ash(); br = metal('brass', (.62, .40, .13), .26, .012, .5, (.95, .74, .38)); objs = []
    # waist: an eight-sided block, narrow in the middle
    xs = np.array([-.52, -.44, -.30, .30, .44, .52]); rs = np.array([.40, .43, .50, .50, .43, .40]); V = []
    for x, r in zip(xs, rs): V += [(x, r*math.cos(a), r*math.sin(a)) for a in np.radians(np.arange(8)*45+22.5)]
    F = [(i*8+j, i*8+(j+1) % 8, (i+1)*8+(j+1) % 8, (i+1)*8+j) for i in range(5) for j in range(8)]+[tuple(range(7, -1, -1)), tuple(range(40, 48))]
    o = mesh('waist', V, F, fe, False); bevel(o, .022, 4, 12); objs.append(o)
    # necks swell into round, slightly domed striking faces
    for s in (-1, 1):
        pr = bevelprof([(.34, .46), (.345, .56), (.41, .68), (.52, .76), (.545, .80), (.545, .98), (.50, 1.03), (.30, 1.052), (0, 1.058)], .016)
        o = lathe('face', [(r, z) for r, z in pr], fe, 160); o.rotation_euler = (0, s*math.pi/2, 0); objs.append(o)
        for z, r in ((.53, .352), (.83, .552), (.93, .552)):
            a = np.linspace(0, 2*np.pi, 160, endpoint=False); objs.append(tube('inlay', np.stack([s*z+0*a, r*np.cos(a), r*np.sin(a)], 1), .015, br, 12, True, (1, 0, 0)))
    # carved brass medallions, front and back
    H = emblem(); im = fimage('emblem', H); m = M('medal'); v = m.obj(); k = m.n('SeparateColor', Color=m.n('TexImage', image=im, interpolation='Cubic').outputs[0]).outputs[0]; n = m.noise(8, 7, .6, v)
    c = m.mix(m.ramp(k, .10, .60), (.030, .024, .018), (.66, .44, .15)); c = m.mix(m.ramp(k, .80, .98, 0., .6), c, (.98, .80, .46))
    m.bsdf(Base_Color=c, Metallic=.96, Roughness=m.math('ADD', m.ramp(k, .1, .7, .55, .24), m.ramp(n, .4, .7, 0., .12)), Normal=m.bump(n, .0015))
    if glow: m.set(m.p, 'Emission Color', m.mix(m.ramp(k, .3, .8), (0, 0, 0), POWER)); m.set(m.p, 'Emission Strength', glow*1.4)
    S, R0 = .86, .43
    for s in (-1, 1):
        nr, na = (420, 1500) if s < 0 else (90, 260); r = np.linspace(.002, R0, nr); a = np.linspace(0, 2*np.pi, na, endpoint=False); A, R = np.meshgrid(a, r); u, w = .5+R*np.cos(A)/S, .5+R*np.sin(A)/S
        z = H[(w*(H.shape[0]-1)).astype(int), (u*(H.shape[1]-1)).astype(int)]*.017; z[-1] = -.03
        P = np.stack([-s*R*np.cos(A)*.98, s*(.478+z), R*np.sin(A)*.98], -1)
        objs.append(mesh('medal', P.reshape(-1, 3), gridfaces(na, nr, cu=True), m.m, uv=np.stack([u, w], -1).reshape(-1, 2)))
        q = np.linspace(0, 2*np.pi, 160, endpoint=False); objs.append(tube('rim', np.stack([.43*np.cos(q), 0*q+s*.480, .43*np.sin(q)], 1), .022, br, 14, True, (0, 1, 0)))
    # curved ash handle, oval in section, swelling at the end
    t = np.linspace(0, 1, 220); zc = .36+t*1.62; rad = .118-.020*np.sin(np.pi*np.clip(t*1.15, 0, 1))+.034*smooth(.84, .97, t)-.05*smooth(.975, 1., t)**2; bx = .055*np.sin(t*np.pi*1.25)
    a = np.linspace(0, 2*np.pi, 96, endpoint=False); A, T = np.meshgrid(a, np.arange(220)); R = rad[T]*(1+.03*np.cos(8*A)*(1-smooth(.75, .9, t[T])))
    objs.append(mesh('handle', np.stack([bx[T]+R*1.12*np.cos(A), R*.88*np.sin(A), zc[T]], -1).reshape(-1, 3), gridfaces(96, 220, cu=True)+[tuple(219*96+i for i in range(96))] if isinstance(gridfaces(3, 3), list) else gridfaces(96, 220, cu=True), wood))
    objs.append(lathe('ferrule', bevelprof([(.0, .44), (.185, .44), (.185, .50), (.160, .53), (.150, .66), (.160, .68), (.150, .71), (.09, .71)], .008), br, 96))
    # climbing cord whipped round the grip, with a loose tail
    red = M('cord'); v = red.obj(); w = red.noise(90, 3, .6, v, (1, 1, 2.)); red.bsdf(Base_Color=red.mix(red.ramp(w, .4, .6), (.42, .030, .022), (.20, .012, .010)), Roughness=.8, Normal=red.bump(w, .004))
    n = 17; q = np.linspace(0, n*2*np.pi, n*48); zz = 1.18+q/(2*np.pi)*.031; j = np.interp(zz, zc, np.arange(220)).astype(int)
    P = np.stack([bx[j]+(rad[j]*1.12+.012)*np.cos(q), (rad[j]*.88+.012)*np.sin(q), zz], 1); tail = spline([tuple(P[-1]), (P[-1][0]+.10, -.05, zz[-1]-.02), (.24, -.12, 1.50), (.27, -.13, 1.22), (.23, -.12, 1.02)], 70)
    objs.append(tube('cord', np.concatenate([P, tail[1:]]), .0165, red.m, 12))
    return parent(objs, 'maul')

if __name__ == '__main__':
    sc = reset(); g = maul(float(opt('glow', 0))); g.rotation_euler = (0, 0, math.radians(-28))
    flat((.02, .025, .035), 1); area((-3, -3, 3), (0, 0, .3), 2, 330, (1, .90, .78)); area((3.5, 1.5, 2), (0, 0, .5), 1.2, 300, (.55, .7, 1)); area((0, -4, .4), (0, 0, 0), 3, 50)
    mesh('fl', [(-9, -9, -.56), (9, -9, -.56), (9, 9, -.56), (-9, 9, -.56)], [(0, 1, 2, 3)], plain('f', (.03, .03, .035), .35))
    cam = Cam([(0, (-.6, -5.6, 1.5), (0, 0, .62), 46, None, 8), (1, (-.9, -2.1, .35), (-.2, -.45, 0), 50, 1.7, 5.6)])
    render('maul', 2, cam.at)
