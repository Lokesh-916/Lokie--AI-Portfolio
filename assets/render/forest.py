"""Shot 2: a road under a closed canopy. We ride ahead of the bike and look back at it, with dogs along the verge."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wild import *; import wild
sc = reset(); g = np.random.default_rng(5); HZ = (.42, .52, .40) if not NIGHT else (.006, .012, .018); HA = (HZ, 45, 900, .55); wild.AIR = HA
road = Road([(-130, 26, 1), (-80, 10, .6), (-38, -4, .2), (0, 0, 0), (36, 9, .1), (78, 2, .6), (130, -22, 1.6)])
land = Land(lambda X, Y: 3.2*fbm(X/34, Y/34, 4, 3, .45)+.5*fbm(X/6, Y/6, 4, 5)+.9, road, .3, 5.)
m = M('floor'); v = m.obj(); a, ha = layer(m, 'forest_floor', 3.2); b, hb = layer(m, 'forrest_ground_01', 4.); c, hc = layer(m, 'leafy_grass', 2.6)
gr = dye(m, c, (.022, .042, .004), (.060, .090, .009), m.noise(.3, 6, .6, v), .22); k = m.ramp(m.noise(.16, 7, .62, v), .40, .60); cc = m.mix(k, m.mix(m.ramp(m.noise(.4, 5, .6, v), .4, .6), hsv(m, a, 0, .9, .8), hsv(m, b, 0, .9, .75)), gr)
p = m.n('BsdfPrincipled', Roughness=.95, Specular_IOR_Level=.2, Normal=m.bump(m.math('ADD', ha, hc), .06)); m.set(p, 'Base Color', cc); m.surf(air(m, p.outputs[0], *HA)); land.patch((0, 0), 260, 1500, m.m)
road.mesh(asphalt(line=False, val=.62, dust=(.060, .050, .030), wet=.7, haze=HA), lift=.02)
G = green(1.); pw = np.array([.16, .16, .14, .12, .05, .05, .05, .05, .05, .05]+[.02]*4+[.03]*4); pw /= pw.sum(); TL = [tile(f'tl{i}', G['grass']+G['bloom']+G['fern'], 130, 2.4, seed=40+i, p=pw) for i in range(6)]
meadow('meadow', land, TL, 2.4, (30, 230), 24, w0=2.85, seed=5, dens=.92)
al = (12, 250); T = beside(land, road, 1500, al, 6.5, 75, g, .8, 4.6); k = g.choice(5, len(T), p=[.30, .27, .27, .10, .06]); scatter('trees', T, G['tree'], g.uniform(.75, 1.25, len(T)), idx=k, seed=2, tilt=.04)
F = [asset('fir_tree_01', f'fir_tree_01_{q}_LOD1', (.0, 1.1, 1.3)) for q in 'ab']; T2 = beside(land, road, 60, al, 16, 70, g, .8, 12); scatter('firs', T2, F, g.uniform(.9, 1.4, len(T2)), seed=3, tilt=.03)
T3 = beside(land, road, 900, al, 4.6, 40, g, 1.4, 1.5); scatter('shrubs', T3, G['shrub'], g.uniform(.6, 1.3, len(T3)), seed=4, tilt=.1); T4 = beside(land, road, 900, al, 3.8, 26, g, 1.3, 1.); scatter('ferns', T4, G['fern'], g.uniform(1., 2.1, len(T4)), seed=6)
T5 = beside(land, road, 110, al, 4.4, 30, g, 1.4, 2.); scatter('rocks', T5, G['rock'], g.uniform(.2, .75, len(T5)), seed=8, tilt=.3); 
for q_, y_ in ((114.5, 3.45), (119.5, -3.35), (125.2, 3.3), (126., 3.75), (131.6, -3.4), (138.6, 3.35)): pass
tick('planted')
rd = Ride(road, 1. if not NIGHT else 2., pup=False); S0, S1 = 112, 140
for n, h, q, y in (('golden', .92, 114.5, 3.45), ('indie', .82, 119.5, -3.35 if not TALL else 3.4), ('beagle', .66, 125.2, 3.3), ('pug2', .54, 126.0, 3.75), ('lab', .90, 131.6 if not TALL else 130., -3.4 if not TALL else 3.45), ('beagle2', .62, 138.6 if not TALL else 133.6, 3.35)): stand(land, road, n, h, q, y, road.off(q+6.5, -.3))
if NIGHT: night(52, 110, 1.0, sky=.09)
else: hdri('kloofendal_43d_clear_puresky', float(opt('sun', 75)), .75)
c, cd = eye()
def fr(t):
    q = lerp(S0, S1, t); p = rd.go(q, 1.25); a = smooth(0, 1, t); pos = chase(road, q, lerp(-7.6, -6.2, a), lerp(-1.6, -.5, a), lerp(1.25, 1.5, a), land); shoot(c, cd, pos, road.off(q, .2, 1.75 if not TALL else 1.6), 27 if not TALL else 25, p)
finish(float(opt('exp', 1.9)) if not NIGHT else 2.4); tick('ready'); render('forest', 56, fr)
