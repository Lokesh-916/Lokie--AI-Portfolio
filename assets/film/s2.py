import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from armour import *
sc = reset(); S = Armour(1. if NIGHT else 1.5)
if NIGHT:
    flat((.0055, .0065, .009), 1)
    area((-3.6, -2.6, 2.6), (0, 0, .1), 1.6, 330, (1, .93, .86), 4); area((3.6, 1.0, 1.2), (0, 0, 0), .7, 520, (.62, .78, 1), 4); area((-3.2, 2.2, .6), (0, 0, 0), .7, 420, (.70, .82, 1), 4); area((.6, -5.4, .2), (0, 0, 0), 4, 46); area((0, .6, 4.2), (0, 0, 0), 1.2, 170, (.9, .95, 1))
else:
    studio((.93, .90, .86), .86, 2.6)
    area((-4, -3.4, 3.2), (0, 0, .1), 2.6, 480, (1, .97, .93), 4); area((4, .5, 1.4), (0, 0, 0), 1.2, 420, (.92, .96, 1), 4); area((0, .8, 4.4), (0, 0, 0), 2, 260)
    for x in (-2.6, 2.9): o = mesh('flag', [(x-.7, -5.6, -3), (x+.7, -5.6, -3), (x+.7, -5.6, 3), (x-.7, -5.6, 3)], [(0, 1, 2, 3)], plain('black', (.01, .01, .01), .9)); o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False
cam = Cam([(0, (-.42, -3.7, .30), (-.36, 0, .33), 78, None, 9), (.22, (-1.5, -4.6, .25), (-.50, 0, .02), 60, None, 9), (.55, (-3.0, -8.0, .35), (-.95, 0, .36), 44, 8.2, 9), (.75, (-1.2, -8.6, .55), (-.95, 0, .36), 44, 8.2, 9), (1, (1.6, -5.8, .30), (-.78, 0, -.06), 56, 5.8, 9)],
      [(0, (-.3, -4.7, .30), (0, 0, .18), 70, None, 9), (.22, (-1.4, -5.8, .25), (0, 0, -.02), 60, None, 9), (.55, (-1.2, -9.6, .35), (0, 0, .22), 50, 9.2, 9), (.75, (1.8, -9.4, .55), (0, 0, .22), 50, 9.2, 9), (1, (2.4, -7.2, .35), (0, 0, .15), 56, 7.4, 9)])
def fr(t):
    cam.at(t); S.explode(float(smooth(.10, .56, t)*(1-smooth(.74, .97, t))))
    S.root.rotation_euler = (0, 0, math.radians(lerp(-5, 9, t))); S.head.rotation_euler = (math.radians(lerp(5, -1, smooth(0, .2, t))), 0, math.radians(lerp(-7, 4, t)))
part = lambda k, i=0: (lambda: [p[1] for p in S.parts if p[0] == k][i].matrix_world.translation)
if __name__ == '__main__': render('suit', 96, fr, dict(face=part('face'), core=lambda: S.root.matrix_world@Vector((0, -.62, -.70)), pad=part('pad1', 0), crest=part('crest'), ear=part('ear2', 0), rib=part('rib', 1)))
