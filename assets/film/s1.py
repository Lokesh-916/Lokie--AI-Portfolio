import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land import *
from maul import maul
sc = reset(); glow = float(opt('glow', 0))
haze = (.030, .045, .075) if NIGHT else (.60, .72, .88)
near = snowrock('near', scale=1.1, line=.60)
ground(26, 1000, 11, near, 1.0, 1.35, (0, 0, -.60))
far = snowrock('far', haze, 80, 900, scale=.045, line=.56, soft=.10, top=.50, sparkle=False, crack=0)
range_(900, 250, 5, far, (-40, 560, -95), n=1200, hero=[(.30, .47, 1.12, 2.3), (.44, .5, .8, 2.5)]); range_(560, 60, 8, far, (-60, 250, -62), n=700, peaks=7); range_(1700, 380, 21, far, (200, 1250, -120), n=900, peaks=12)
g = maul(glow); g.rotation_euler = (math.radians(3), math.radians(-4), math.radians(-30)); g.location = (0, 0, -.03)
flags((-11, 8.5, 5.2), (7.5, 11.5, 6.6), 1.5, 17, .80, wind=.8)
if NIGHT:
    gradient([(-1, (.004, .006, .012)), (-.02, (.075, .085, .12)), (.10, (.036, .055, .105)), (.35, (.009, .016, .040)), (1, (.003, .005, .014))], 1., lambda m, c: clouds(m, stars(m, c, 1.6), (.030, .036, .052), .48, .72, .85))
    sun((.80, .10, -.52), 2.3, (.62, .76, 1.), 1.5)                         # moon, behind and to the right
    area((-4.2, -3.4, 2.2), (0, 0, .3), 1.6, 210, (1., .74, .50))              # a camp fire out of frame
    area((2.5, -5, 1.0), (0, 0, .2), 4, 60, (.60, .74, 1.)); area((3.4, 3.2, 3.2), (0, 0, .9), 1.4, 420, (.50, .70, 1.))
else:
    gradient([(-1, (.45, .52, .60)), (-.02, (.80, .87, .95)), (.12, (.50, .68, .92)), (.40, (.16, .34, .70)), (1, (.06, .17, .48))], 1., lambda m, c: clouds(m, c, (.96, .97, 1.), .52, .74, .85))
    sun((.80, .16, -.46), 4.8, (1., .88, .72), .8); area((3.4, 3.2, 3.2), (0, 0, .9), 1.4, 160, (.8, .9, 1.))
if glow: area((0, -.5, 6), (0, 0, 0), 1., 320, (.45, .68, 1.) if NIGHT else (1., .74, .36))
# wide -> along the carving -> the rune ring
cam = Cam([(0, (-2.6, -7.4, .90), (-1.55, 0, .86), 42, 7.4, 3.2), (.30, (-1.9, -4.2, .75), (-.65, -.2, .50), 50, 4.3, 3.2), (.60, (-2.15, -1.75, .42), (-.62, -.30, .10), 56, 2.05, 6), (.80, (-1.75, -2.60, .24), (-.44, -.40, .03), 54, 2.55, 7), (1, (-1.50, -2.66, .10), (-.36, -.42, .0), 54, 2.52, 7)],
      [(0, (-2.0, -7.6, 1.15), (0, 0, .42), 42, 7.2, 3.2), (.30, (-1.8, -5.2, .75), (0, 0, .5), 48, 5.0, 3.2), (.60, (-2.3, -2.3, .42), (-.50, -.30, .10), 52, 2.6, 6), (.80, (-1.7, -2.8, .22), (-.28, -.42, .02), 50, 2.7, 7), (1, (-1.4, -2.7, .08), (-.24, -.42, .0), 50, 2.5, 7)])
def cutout():
    # The hammer alone, white on black, so the site can slide lettering behind it
    keep = {g, *g.children_recursive}; m = bpy.data.materials.new('white'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    for o in bpy.data.objects:
        if o.type != 'CAMERA' and o not in keep: o.hide_render = True
    bpy.context.view_layer.material_override = m; flat((0, 0, 0), 0); bpy.context.scene.view_settings.view_transform = 'Standard'
if __name__ == '__main__':
    if opt('mask'): cutout()
    render('cut' if opt('mask') else 'charged' if glow else 'hammer', 72, cam.at, dict(top=lambda: g.matrix_world@Vector((0, 0, 1.5)), head=lambda: g.matrix_world@Vector((0, 0, 0))))
