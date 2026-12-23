"""Shot 5: the high pass in winter. Ploughed walls of snow, white peaks, a husky who lives here."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wild import *; import wild, land as L_
sc = reset(); g = np.random.default_rng(14); HZ = (.48, .62, .86) if not NIGHT else (.012, .020, .044); HA = (HZ, 300, 9000, .85); wild.AIR = HA
road = Road([(-150, 34, -7), (-95, 24, -4), (-45, 6, -1.5), (0, 0, 0), (42, 6, 1.4), (90, 22, 3), (150, 20, 6)])
def hills(X, Y):
    d = np.hypot(X, Y); wx, wy = fbm(X/260, Y/260, 4, 31)*60, fbm(X/260+7, Y/260+3, 4, 32)*60; U, V = X+wx, Y+wy; H = 2.6*fbm(X/30, Y/30, 4, 6, .42)+1.8+(ridged(U/620+5.3, V/620+2.1, 8, 91, .50, 1.4)-.9)*170*smooth(260, 1500, d)
    pk = lambda cx, cy, h, r: h*np.clip(1-np.hypot((U-cx)/r, (V-cy)/r)*(1+.2*np.sin(np.arctan2(V-cy, U-cx)*6+cy)), 0, None)**1.12
    return H+pk(-1500, 520, 470, 800)+pk(-1700, -400, 560, 860)+pk(-1000, -760, 230, 480)+pk(-2300, 100, 820, 950)+pk(-900, 900, 460, 620)
road_w = 2.9; land = Land(hills, road, .1, 2.6)
base_h = land.h
def walled(X, Y):                                    # snow cut back by the plough: a clean wall, then the open slope
    X, Y = np.asarray(X, float), np.asarray(Y, float); H = base_h(X, Y); d, sg, z, u = road.near(X, Y); wall = 1.25+.75*fbm(u/13+sg*9, u*0, 3, 44)+.16*fbm(X*1.1, Y*1.1, 4, 45); k = smooth(3.05, 3.75, d+.22*fbm(X*.9, Y*.9, 3, 46)); return np.where(d < 40, H+(np.maximum(wall, .5)+np.clip(z-H, -.4, 1.2)*smooth(14, 4, d))*k*smooth(34, 7, d), H)
land.h = walled
m = M('snow'); v = m.obj(); nz = m.n('NewGeometry').outputs['Normal']; q = m.n('SeparateXYZ', Vector=nz).outputs[2]; near = m.ramp(m.n('CameraData').outputs['View Distance'], 25, 130); mid = m.noise(.03, 9, .66, v); a, ha = layer(m, 'snow_03', 2.8, box=True); b, hb = layer(m, 'snow_field_aerial', 30.); r, hr = layer(m, 'aerial_rocks_04', 60., box=True)
sc1 = m.mix(near, hsv(m, a, 0, .35, 1.25), hsv(m, b, 0, .3, 1.15)); k = m.math('MULTIPLY', m.ramp(m.math('ADD', q, m.math('MULTIPLY', m.math('SUBTRACT', mid, .5), .55)), .66, .54), near); c = m.mix(k, m.mix(.55, sc1, (.80, .83, .88)), dye(m, r, (.045, .042, .042), (.135, .118, .105), mid, .28)); h = m.math('ADD', m.math('MULTIPLY', ha, .07), m.math('MULTIPLY', near, m.math('ADD', m.math('MULTIPLY', hb, .5), m.math('MULTIPLY', m.math('MULTIPLY', hr, k), 2.5))))
p = m.n('BsdfPrincipled', Roughness=.62, Specular_IOR_Level=.4, Normal=m.bump(h, 1.)); m.set(p, 'Base Color', c); m.set(p, 'Subsurface Weight', .18); m.set(p, 'Subsurface Radius', (.10, .17, .28)); m.set(p, 'Subsurface Scale', .3); m.surf(air(m, p.outputs[0], *HA)); GM = m.m
land.patch((0, 5), 210, 1900, GM); land.patch((-800, 60), 4200, 2000, GM, sink=(0, 5, 200)); road.mesh(asphalt(line=False, val=.5, dust=(.62, .66, .72), wet=.6, snow=.13, haze=HA), lift=.02)
F = [asset('fir_tree_01', f'fir_tree_01_{k}_LOD1', (.0, .8, 1.1)) for k in 'abc']+[asset('fir_sapling_medium', f'fir_sapling_medium_{k}_LOD1', (.0, .8, 1.1)) for k in 'abc']
def frost(o):                                        # snow lying on whatever faces the sky
    for sl in o.material_slots:
        t = sl.material.node_tree; out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output); src = out.inputs['Surface'].links[0].from_socket; N, L = t.nodes.new, t.links.new
        for pr in [n for n in t.nodes if n.type == 'BSDF_PRINCIPLED']:
            ge = N('ShaderNodeNewGeometry'); s = N('ShaderNodeSeparateXYZ'); L(ge.outputs['Normal'], s.inputs[0]); ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L(s.outputs[2], ab.inputs[0]); nn = N('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value = 2.2; nn.inputs['Detail'].default_value = 5; tc = N('ShaderNodeTexCoord'); L(tc.outputs['Object'], nn.inputs['Vector']); ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L(nn.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 1.1; L(ab.outputs[0], ad.inputs[2]); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = .85; mr.inputs[2].default_value = 1.15; L(ad.outputs[0], mr.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; i = pr.inputs['Base Color']; L(mr.outputs[0], mx.inputs[0])
            if i.links: L(i.links[0].from_socket, mx.inputs[6])
            mx.inputs[7].default_value = (.82, .85, .90, 1); L(mx.outputs[2], i)
        for tr in [n for n in t.nodes if n.type == 'BSDF_TRANSLUCENT']: tr.inputs[0].links and t.links.remove(tr.inputs[0].links[0]); tr.inputs[0].default_value = (.20, .25, .20, 1)
[frost(o) for o in F]
X, Y = g.uniform(-420, 120, 16000), g.uniform(-330, 330, 16000); d = road.near(X, Y)[0]; k = (d > 11) & (fbm(X/70, Y/70, 4, 55) > .06) & (g.random(16000) < .42); P = np.c_[X, Y, land.h(X, Y)-.3][k]; P = P[P[:, 2] < 120]; scatter('firs', P, F, g.uniform(.55, 1.1, len(P)), seed=2, tilt=.03)
RK = [asset('namaqualand_boulder_05', 'namaqualand_boulder_05_LOD1'), asset('namaqualand_boulder_03', 'namaqualand_boulder_03_LOD1')]; tick('planted')
rd = Ride(road, .6 if not NIGHT else 2., pup=False); S0, S1 = 172, 146                # looking down the pass
RV = Road([tuple(p) for p in road.P[::-1][::200]]); 
import types; rd.road = RV; S0, S1 = RV.L-172, RV.L-146
stand(land, RV, 'husky', 1.04, S0+13, -2.45, RV.off(S0+4, -1.4)); stand(land, RV, 'husky2', .98, S0+29, -2.5, RV.off(S0+18, -1.6))
for y in (3.55, -3.55):                              # striped snow poles
    for i in range(9): q_ = S0-6+i*9; p = RV.off(q_, y); p[2] += 1.; [lathe('sp', [(0, z0), (.035, z0), (.035, z0+.5), (0, z0+.5)], plain('sp', cc, .5), 14).__setattr__('location', p) for z0, cc in ((0, (.55, .06, .03)), (.5, (.8, .8, .8)), (1., (.55, .06, .03)), (1.5, (.8, .8, .8)))]
if NIGHT: night(34, 122, .6, 120, sky=.06, fill=.025)
else: hdri('kloofendal_43d_clear_puresky', float(opt('sun', 40)), .5)
c, cd = eye()
def fr(t):
    q = lerp(S0, S1, t); p = rd.go(q, 1.15); a = smooth(0, 1, t); pos = chase(RV, q, lerp(6.4, 5.4, a), lerp(-1.4, -1.9, a), lerp(3., 2.3, a), None); shoot(c, cd, pos, RV.off(q+7, lerp(.4, .2, a), 2.6 if not TALL else 2.3), 25 if not TALL else 24, p, 8)
finish(float(opt('exp', .1)) if not NIGHT else 1.3); tick('ready'); render('snow', 48, fr)
