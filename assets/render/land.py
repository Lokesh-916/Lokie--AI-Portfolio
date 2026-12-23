"""Snow, rock, mountains and prayer flags shared by the outdoor scenes."""
from lib import *
def hazed(m, bsdf, haze, d0, d1, top=1.):
    """Aerial perspective without a volume: far things drift towards the colour of the air."""
    if not haze: return bsdf
    z = m.n('CameraData').outputs['View Distance']; f = m.ramp(z, d0, d1, 0, top)
    return m.n('MixShader', Fac=f, Shader=bsdf, Shader_001=m.n('Emission', Color=haze, Strength=1.).outputs[0]).outputs[0]
def snowrock(name, haze=None, d0=60, d1=600, scale=1., line=.62, soft=.10, rock=(.085, .078, .072), snow=(.82, .85, .90), top=.8, sparkle=True, crack=.12):
    m = M(name); v = m.obj(); g = m.n('NewGeometry')
    big = m.noise(.35*scale, 8, .6, v); mid = m.noise(2.2*scale, 10, .68, v); fine = m.noise(16*scale, 8, .7, v)
    cr = m.n('TexVoronoi', Vector=v, Scale=1.7*scale, feature='DISTANCE_TO_EDGE').outputs[0]
    h = m.math('ADD', m.math('MULTIPLY', mid, 1.), m.math('ADD', m.math('MULTIPLY', fine, .22), m.math('MULTIPLY', m.ramp(cr, 0, .05), crack)))
    rn = m.bump(h, .16/scale)
    up = m.n('SeparateXYZ', Vector=g.outputs['Normal']).outputs[2]; up2 = m.n('SeparateXYZ', Vector=rn).outputs[2]
    k = m.ramp(m.math('ADD', m.math('MULTIPLY', m.math('ADD', up, up2), .5), m.math('MULTIPLY', m.math('SUBTRACT', big, .5), .45)), line-soft, line+soft)
    rc = m.mix(m.ramp(mid, .3, .7), rock, tuple(x*2.3 for x in rock)); rc = m.mix(m.ramp(big, .45, .65, 0, .5), rc, (rock[0]*2.2, rock[1]*1.6, rock[2]*1.1))
    R = m.n('BsdfPrincipled', Roughness=.86, Normal=rn); m.set(R, 'Base Color', rc)
    sn = m.bump(m.math('ADD', m.math('MULTIPLY', m.noise(3*scale, 4, .5, v), 1.), m.math('MULTIPLY', m.noise(60*scale, 3, .7, v), .10)), .05/scale)
    S = m.n('BsdfPrincipled', Roughness=.55, Normal=sn); m.set(S, 'Base Color', snow)
    if sparkle: m.set(S, 'Subsurface Weight', .35); m.set(S, 'Subsurface Radius', (.10, .16, .25)); m.set(S, 'Subsurface Scale', .25)
    m.surf(hazed(m, m.n('MixShader', Fac=k, Shader=R.outputs[0], Shader_001=S.outputs[0]).outputs[0], haze, d0, d1, top)); return m.m
def range_(size, height, seed, mat, loc, n=900, peaks=9, spread=.16, hero=None):
    c = f'{HERE}/cache/{seed}-{n}-{peaks}-{spread}-{len(hero or [])}.npy'
    if os.path.exists(c): return terrain('range', size, np.load(c)*height, mat, loc)
    """Named peaks joined by ridges. Rain then cuts the gullies."""
    t = np.linspace(0, 1, n); X, Y = np.meshgrid(t, t); r = np.random.default_rng(seed)
    wx, wy = fbm(X*5, Y*5, 6, seed+50, .55), fbm(X*5+9, Y*5+4, 6, seed+60, .55); U, V = X+.035*wx, Y+.035*wy
    H = np.zeros_like(X); P = [(x+r.normal(0, .02), .5+r.normal(0, spread*.6), r.uniform(.45, .85), r.uniform(1.8, 2.8)) for x in np.linspace(.10, .90, peaks)]
    for px, py, h, s in P+(hero or []):
        dx, dy = U-px, V-py; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); f = r.uniform(0, 6)
        rib = np.abs(np.sin(a*1.5+f))*.55+np.abs(np.sin(a*3.5+f*2+d*9))*.22          # long buttresses running down from each top
        H = np.maximum(H, h-s*d**.86*(.62+rib))
    H = np.clip(H, 0, None)+.13*ridged(X*7, Y*7, 8, seed+3, .52, 1.4)*(.25+np.clip(H, 0, 1))
    H = H*smooth(0, .1, X)*smooth(0, .1, 1-X)*smooth(0, .12, Y)*smooth(0, .12, 1-Y); H /= H.max()
    H = erode(H*.35, 60000, 50, 4, seed)/.35
    os.makedirs(HERE+'/cache', exist_ok=True); np.save(c, H); return terrain('range', size, H*height, mat, loc)
def ground(size, n, seed, mat, rough=1., flat_r=1.6, loc=(0, 0, 0), fall=.05):
    """Broken rock around a level spot in the middle, falling away behind it"""
    t = np.linspace(-size/2, size/2, n); X, Y = np.meshgrid(t, t); r = np.hypot(X, Y*.9)
    a = ridged(X*.10+3, Y*.10+8, 6, seed, .42, 1.6)-1.15; b = fbm(X*.55, Y*.55, 8, seed+9, .50)
    st = fbm(X*.28+.35*b, Y*.28, 3, seed+20)*1.6; st = np.floor(st*2.5)/2.5+smooth(.6, 1, st*2.5-np.floor(st*2.5))/2.5
    drift = fbm(X*.22+5, Y*.5, 3, seed+31)*.35
    H = rough*np.maximum(a*.75+b*.22+st*.42, drift-.18); w = smooth(flat_r, flat_r*3, r); H = H*(.05+.95*w)-fall*np.clip(r-flat_r, 0, None)**1.25*.5
    return terrain('ground', size, H, mat, loc), H
def flags(P0, P1, sag, n, size=.5, seed=2, wind=.25):
    """Prayer flags in their proper order: blue, white, red, green, yellow"""
    cols = [(.045, .12, .36), (.72, .70, .66), (.50, .035, .03), (.03, .22, .09), (.72, .42, .04)]; mats = []
    for i, c in enumerate(cols):
        m = M('flag'); v = m.obj(); f = m.noise(9, 5, .6); w = m.n('TexWave', Vector=v, Scale=14, Distortion=6, Detail=3).outputs[0]
        col = m.mix(m.ramp(f, .35, .75, 0, .45), c, tuple(x*.5+.12 for x in c)); col = m.mix(m.ramp(w, .72, .8, 0, .35), col, tuple(x*.25 for x in c))
        d = m.n('BsdfDiffuse', Color=col).outputs[0]; q = m.n('BsdfTranslucent', Color=col).outputs[0]
        m.surf(m.n('MixShader', Fac=.4, Shader=d, Shader_001=q).outputs[0]); mats.append(m.m)
    P0, P1 = np.array(P0, float), np.array(P1, float); r = np.random.default_rng(seed)
    s = np.linspace(0, 1, 200); line = P0+(P1-P0)*s[:, None]; line[:, 2] -= sag*4*s*(1-s); tube('cord', line, .008, plain('cord', (.3, .27, .22), .9), 6)
    d = (P1-P0)/np.linalg.norm(P1-P0); side = np.array([-d[1], d[0], 0]); out = []
    for i in range(n):
        a, b = (i+.08)/n, (i+.92)/n; k = 22; u, v = np.meshgrid(np.linspace(0, 1, k), np.linspace(0, 1, k)); q = a+(b-a)*u
        p = P0+(P1-P0)*q[..., None]; p[..., 2] -= sag*4*q*(1-q); ph = r.uniform(0, 6)
        sw = wind*size*(v**1.2)*(1.0+.35*np.sin(u*5+v*4+ph))+.10*size*np.sin(v*7+u*3+ph)*v
        p = p+side*sw[..., None]; p[..., 2] -= size*v*(1-.12*wind*v)+.05*size*np.sin(u*6+ph)*v
        out.append(mesh('flag', p.reshape(-1, 3), gridfaces(k, k), mats[i % 5]))
    return out
def stars(m, c, k=1.):
    v = m.n('TexCoord').outputs['Generated']; vo = m.n('TexVoronoi', Vector=v, Scale=260); d = vo.outputs['Distance']; b = m.n('SeparateColor', Color=vo.outputs['Color']).outputs[0]
    s = m.math('MULTIPLY', m.ramp(d, .10, .02), m.math('MULTIPLY', m.math('POWER', b, 9.), 6*k)); z = m.n('SeparateXYZ', Vector=v).outputs[2]
    a = m.n('CombineColor', Red=s, Green=s, Blue=s).outputs[0]; nd = m.t.nodes.new('ShaderNodeMix'); nd.data_type = 'RGBA'; nd.blend_type = 'ADD'
    m.t.links.new(m.ramp(z, .0, .25), nd.inputs[0]); m.t.links.new(c, nd.inputs[6]); m.t.links.new(a, nd.inputs[7]); return nd.outputs[2]
def clouds(m, c, col, lo=.5, hi=.75, amt=.8, sc=2.2, seed=0.):
    v = m.n('Mapping', vector_type='POINT', Vector=m.n('TexCoord').outputs['Generated'], Scale=(1, 1, 3.4), Location=(seed, 0, 0)).outputs[0]
    n = m.noise(sc, 9, .58, v, dist=.6); return m.mix(m.ramp(n, lo, hi, 0, amt), c, col)
