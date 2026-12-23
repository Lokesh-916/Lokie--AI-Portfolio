"""The table top itself: honed stone, lit from the same window as the things on it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
sc = reset(); m = M('stone'); v = m.obj(); n = m.noise(.35, 10, .62, v, None, .8); f = m.noise(18, 6, .7, v); vn = m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', m.noise(.28, 9, .60, v, None, 2.2), .5)), .012, .0); a, b, c_ = ((.060, .064, .071), (.032, .035, .040), (.15, .155, .16)) if NIGHT else ((.62, .60, .565), (.52, .50, .465), (.42, .40, .37))
c = m.mix(m.ramp(n, .3, .7), a, b); c = m.mix(m.ramp(f, .5, .8, 0, .25), c, tuple(x*.7 for x in a)); c = m.mix(m.math('MULTIPLY', vn, m.ramp(n, .4, .7, .05, .55)), c, c_); m.bsdf(Base_Color=c, Roughness=m.ramp(f, .3, .7, .48, .62), Normal=m.bump(f, .006))
mesh('top', [(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [(0, 1, 2, 3)], m.m, False)
if NIGHT: flat((.45, .52, .62), .28); area((-9, 7.5, 7), (-1.5, 1, 0), 2.6, 1500, (1, .84, .66), 2.6); area((9, -5, 6), (0, 0, 0), 5, 200, (.6, .75, 1.), 5)
else: flat((.92, .96, 1.), .55); area((-13, 11, 11), (-1, 1, 0), 6, 3600, (1, .97, .92), 6)
cam = Cam([(0, (0, -.001, 14), (0, 0, 0), 32, None, 11), (1, (0, -.001, 14), (0, 0, 0), 32, None, 11)]); render('desk', 2, cam.at)
