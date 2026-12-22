import bpy, math, os, sys
from mathutils import Vector as V, Matrix
HOME=os.path.expanduser('~/lokesh-portfolio/')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
C=dict(brown=(.42,.17,.05),dark=(.055,.045,.04),metal=(.20,.18,.165),light=(.62,.57,.50),rubber=(.035,.03,.03),cream=(.80,.72,.60),trouser=(.115,.09,.07),skin=(.44,.235,.13),shoe=(.72,.64,.54),helmet=(.33,.12,.04),tan=(.50,.27,.10),black=(.03,.024,.02),red=(.62,.07,.02),orange=(.95,.25,.03),glass=(.55,.66,.68),hair=(.022,.016,.014),wood=(.25,.13,.06),lamp=(1,.85,.55))
def link(o): sc.collection.objects.link(o); return o
def sel(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active=o[0]
def paint(o,col):
    me=o.data
    a=me.color_attributes.get('Col') or me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices):
        c=col(o.matrix_world@v.co) if callable(col) else C[col]
        a.data[i].color=(*c,1)
    return o
def tube(pts,r,col,res=10,smooth=True):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=max(0,res//4-1); cu.use_fill_caps=True
    pts=[V(p) for p in pts]
    if smooth and len(pts)>2:
        s=cu.splines.new('NURBS'); s.order_u=3; s.use_endpoint_u=True; s.resolution_u=5
    else: s=cu.splines.new('POLY')
    s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=r[i] if isinstance(r,(list,tuple)) else r
    o=link(bpy.data.objects.new('t',cu)); sel(o); bpy.ops.object.convert(target='MESH'); return paint(bpy.context.object,col)
def box(c,s,col,rot=(0,0,0),b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False)
    if b: m=o.modifiers.new('b','BEVEL'); m.width=b; m.segments=2; bpy.ops.object.modifier_apply(modifier='b')
    return paint(o,col)
def cyl(a,b,r,col,r2=None,n=20,bev=0):
    a,b=V(a),V(b); d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler()); o=bpy.context.object
    if bev: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; m.limit_method='ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    return paint(o,col)
def ball(c,s,col,rot=(0,0,0),sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=c,rotation=rot); o=bpy.context.object; o.scale=(s,s,s) if not isinstance(s,(tuple,list)) else s; return paint(o,col)
def slab(pts,w,col,b=.03,sub=1,taper=None):
    me=bpy.data.meshes.new('s'); n=len(pts); vs=[(x,-w/2,z) for x,z in pts]+[(x,w/2,z) for x,z in pts]
    me.from_pydata(vs,[],[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]); me.update()
    o=link(bpy.data.objects.new('s',me)); sel(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    m=o.modifiers.new('b','BEVEL'); m.width=b; m.segments=3; bpy.ops.object.modifier_apply(modifier='b')
    if taper:
        for v in o.data.vertices: v.co.y*=taper(v.co.x,v.co.z)
    return paint(o,col)
def capsule(a,b,r1,r2,col):
    k=[ball(a,r1,col),ball(b,r2,col),cyl(a,b,r1,col,r2)]; return k
def blend(objs,name,col,vox=.012,smooth=6,ratio=.25):
    """Melts simple shapes into one organic form."""
    for o in objs: sel(o); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    sel(*objs); bpy.ops.object.join(); o=bpy.context.object; o.name=name
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; bpy.ops.object.modifier_apply(modifier='r')
    m=o.modifiers.new('s','SMOOTH'); m.factor=.6; m.iterations=smooth; bpy.ops.object.modifier_apply(modifier='s')
    m=o.modifiers.new('d','DECIMATE'); m.ratio=ratio; bpy.ops.object.modifier_apply(modifier='d')
    if o.data.color_attributes.get('Col'): o.data.color_attributes.remove(o.data.color_attributes['Col'])
    return paint(o,col)
def flat(a): return [x for y in a for x in (y if isinstance(y,list) else [y])]
def group(objs,name,pivot=(0,0,0),angle=35):
    objs=flat(objs)
    for o in objs: sel(o); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    sel(*objs)
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.object; o.name=name; o.data.name=name
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle)) if hasattr(bpy.ops.object,'shade_smooth_by_angle') else bpy.ops.object.shade_smooth()
    o.data.transform(Matrix.Translation(-V(pivot))); o.location=pivot
    return o
def wheel(name,c,R,r):
    p=[]
    bpy.ops.mesh.primitive_torus_add(major_radius=R-r,minor_radius=r,major_segments=40,minor_segments=10,rotation=(math.pi/2,0,0),location=c); p.append(paint(bpy.context.object,'rubber'))
    bpy.ops.mesh.primitive_torus_add(major_radius=R-r*1.95,minor_radius=.016,major_segments=40,minor_segments=6,rotation=(math.pi/2,0,0),location=c); p.append(paint(bpy.context.object,'light'))
    n=30
    for i in range(n):
        a=i/n*2*math.pi
        for s in(-1,1):
            q=a+(0 if s>0 else math.pi/n); p.append(box((c[0]+math.cos(q)*(R+.004),s*r*.42,c[2]+math.sin(q)*(R+.004)),(.03,r*.62,.026),'rubber',(0,-q+math.pi/2,0),0))
    for i in range(18):
        a=i/18*2*math.pi; q=a+(.35 if i%2 else -.35); s=1 if i%4<2 else -1
        p.append(cyl((c[0]+math.cos(q)*.045,s*.045,c[2]+math.sin(q)*.045),(c[0]+math.cos(a)*(R-r*2),0,c[2]+math.sin(a)*(R-r*2)),.0045,'light',n=5))
    p.append(cyl((c[0],-.07,c[2]),(c[0],.07,c[2]),.05,'metal',n=16)); p.append(cyl((c[0],.075,c[2]),(c[0],.082,c[2]),.13,'light',n=28))
    return group(p,name,c)
RA,FA=(-.72,0,.335),(.80,0,.365)
wheel('wheelR',RA,.335,.07); wheel('wheelF',FA,.365,.055)
# ---- body
tk=lambda x,z:1-.32*max(0,min(1,(x-.25)/.3))-.25*max(0,min(1,(.86-z)/.14))
b=[slab([(-.12,.82),(-.03,.96),(.12,1.07),(.32,1.09),(.47,1.0),(.51,.88),(.38,.76),(.10,.74)],.34,'brown',.06,taper=tk),
 slab([(-.78,.93),(-.76,1.0),(-.42,.95),(-.14,.90),(-.06,.86),(-.08,.80),(-.5,.83)],.25,'dark',.035),
 slab([(-.88,.90),(-.35,.75),(-.18,.77),(-.22,.83),(-.76,.93)],.22,'brown',.02),
 slab([(.52,.83),(.92,.80),(1.08,.745),(1.0,.83),(.80,.90),(.60,.93)],.17,'brown',.025,taper=lambda x,z:1-.45*max(0,(x-.7)/.4)),
 box((.14,0,.47),(.36,.24,.22),'metal',b=.03),box((.02,0,.56),(.18,.22,.16),'dark',b=.03),
 slab([(-.06,.25),(.30,.25),(.47,.44),(.44,.50),(.27,.31),(-.06,.31)],.26,'light',.015)]
for i in range(7): b.append(box((.235+i*.012,0,.60+i*.026),(.17,.20,.011),'metal',(0,-.42,0),.003))
b+=[cyl((.2,0,.58),(.29,0,.79),.07,'dark'),box((.305,0,.80),(.15,.16,.05),'metal',(0,-.42,0))]
for s in(-1,1):
    b+=[cyl((.10,s*.12,.44),(.10,s*.165,.44),.105,'metal',bev=.012),cyl((.10,s*.165,.44),(.10,s*.172,.44),.06,'light',n=18),
     tube([(.45,s*.05,.90),(.43,s*.12,.60),(.36,s*.13,.36),(.05,s*.13,.30),(-.22,s*.12,.36),(-.28,s*.11,.62),(-.25,s*.10,.80)],.017,'dark'),
     tube([(-.20,s*.10,.42),(-.45,s*.105,.38),(-.72,s*.105,.335)],[.026,.03,.022],'metal'),
     tube([(-.24,s*.09,.72),(-.6,s*.09,.84),(-.92,s*.08,.97)],.014,'dark'),
     tube([(.49,s*.10,.98),(.30,s*.19,1.03),(.10,s*.20,.90),(.14,s*.20,.70),(.36,s*.19,.62),(.47,s*.12,.74)],.015,'dark'),
     tube([(-.03,s*.16,.38),(-.03,s*.27,.38)],.014,'metal'),cyl((-.90,s*.09,.90),(-.90,s*.17,.90),.022,'orange',n=10)]
b+=[tube([(.33,-.05,.62),(.44,-.12,.50),(.36,-.16,.33),(.0,-.17,.33),(-.26,-.17,.42)],.022,'light'),cyl((-.28,-.17,.43),(-.88,-.18,.63),.058,'metal',.048,bev=.012),cyl((-.86,-.18,.624),(-.90,-.18,.637),.034,'dark'),
 cyl((-.30,.02,.44),(-.36,.02,.76),.034,'light',n=12),tube([(-.70,.06,1.0),(-1.0,.09,1.02),(-1.0,-.09,1.02),(-.70,-.06,1.0)],.012,'dark',smooth=False),
 slab([(-.90,.92),(-.98,.90),(-1.06,.70),(-1.03,.69),(-.95,.86)],.12,'dark',.01),box((-1.035,0,.76),(.012,.2,.12),'cream',(0,-.35,0),.002),box((-.97,0,.93),(.03,.12,.035),'red')]
group(b,'bike')
# ---- steering parts turn together
h=[]
for s in(-1,1):
    h+=[cyl((.42,s*.10,1.03),(.65,s*.10,.61),.026,'light',n=14),cyl((.62,s*.10,.67),(.80,s*.10,.365),.033,'dark',n=14),
     tube([(.37,0,1.10),(.36,s*.12,1.13),(.30,s*.28,1.18),(.25,s*.40,1.17)],.013,'dark'),cyl((.275,s*.34,1.175),(.24,s*.46,1.165),.021,'rubber',n=12),
     tube([(.27,s*.44,1.17),(.37,s*.43,1.18),(.40,s*.30,1.15)],.022,'dark'),
     tube([(.33,s*.24,1.16),(.34,s*.27,1.28),(.33,s*.30,1.36)],.008,'dark',6),cyl((.335,s*.30,1.39),(.318,s*.30,1.387),.062,'dark',n=20,bev=.004),cyl((.318,s*.30,1.387),(.314,s*.30,1.386),.052,'glass',n=20),
     cyl((.56,s*.12,.93),(.56,s*.21,.93),.02,'orange',n=10),box((.80,s*.115,.40),(.06,.02,.16),'metal',(0,-.5,0))]
h+=[box((.43,0,1.02),(.10,.26,.035),'metal',(0,-.5,0)),cyl((.55,0,.97),(.68,0,.955),.085,'dark',.105,n=24,bev=.01),cyl((.68,0,.955),(.695,0,.954),.092,'lamp',n=24),cyl((.44,0,1.14),(.41,0,1.17),.045,'dark',n=18)]
me=bpy.data.meshes.new('ws'); vs=[];fs=[]
for i in range(7):
    t=i/6
    for j in range(9):
        u=j/8*2-1; w=.17*(1-.35*t*t); vs.append((.67-.20*t-.07*u*u,u*w,1.03+.36*t))
for i in range(6):
    for j in range(8): a=i*9+j; fs.append((a,a+1,a+10,a+9))
me.from_pydata(vs,[],fs); ws=link(bpy.data.objects.new('ws',me)); sel(ws); m=ws.modifiers.new('s','SOLIDIFY'); m.thickness=.008; bpy.ops.object.modifier_apply(modifier='s'); h.append(paint(ws,'glass'))
me=bpy.data.meshes.new('fd'); vs=[];fs=[]
for i in range(13):
    a=math.radians(25+i*10)
    for j in range(5): u=j/4*2-1; r=.415-.03*u*u; vs.append((.80+math.cos(a)*r,u*.075,.365+math.sin(a)*r))
for i in range(12):
    for j in range(4): a=i*5+j; fs.append((a,a+1,a+6,a+5))
me.from_pydata(vs,[],fs); fd=link(bpy.data.objects.new('fd',me)); sel(fd); m=fd.modifiers.new('s','SOLIDIFY'); m.thickness=.01; bpy.ops.object.modifier_apply(modifier='s'); h.append(paint(fd,'dark'))
group(h,'steer',(.43,0,1.02))
# ---- rider on the bike
def head(c,name,helmet,tilt=0):
    x,y,z=c; p=[]
    face=blend([ball((x,y,z),(.088,.075,.105),'skin'),ball((x+.045,y,z-.055),(.05,.048,.055),'skin'),ball((x+.092,y,z-.005),(.018,.014,.024),'skin'),cyl((x-.02,y,z-.17),(x-.01,y,z-.06),.05,'skin')],'face',lambda v:C['hair'] if (v.z<z-.052 and v.x>x+.045 and abs(v.y-y)<.045 and not(v.z>z-.062 and v.x>x+.09 and abs(v.y-y)<.02 and False)) and (v.z>z-.064 or v.z<z-.092) else C['skin'],.007,4,.35); p.append(face)
    for s in(-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.027,minor_radius=.0042,major_segments=20,minor_segments=6,location=(x+.092,y+s*.033,z+.018),rotation=(0,math.pi/2,s*.12)); p.append(paint(bpy.context.object,'hair'))
        p+=[tube([(x+.088,y+s*.058,z+.022),(x+.02,y+s*.082,z+.02)],.004,'hair',6),ball((x+.085,y+s*.033,z+.018),(.007,.012,.008),'hair',sub=2),tube([(x+.09,y+s*.014,z+.054),(x+.082,y+s*.05,z+.054)],.0055,'hair',6),ball((x-.005,y+s*.076,z),(.016,.01,.024),'skin',sub=2)]
    p.append(tube([(x+.097,y-.01,z+.02),(x+.097,y+.01,z+.02)],.004,'hair',6))
    if helmet:
        s=ball((x-.02,y,z+.03),(.142,.128,.14),'helmet',sub=4); sel(s); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x+.13,y,z-.035)); k=bpy.context.object; k.scale=(.2,.156,.175)
        m=s.modifiers.new('b','BOOLEAN'); m.object=k; m.operation='DIFFERENCE'; sel(s); bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(k); 
        for v in s.data.vertices: v.co.z=max(v.co.z,z-.10)
        p+=[paint(s,'helmet'),tube([(x+.105,y-.08,z+.062),(x+.125,y,z+.068),(x+.105,y+.08,z+.062)],.012,'dark'),tube([(x-.158,y,z+.0),(x-.12,y,z+.13),(x-.02,y,z+.172),(x+.08,y,z+.145)],.008,'cream')]
    else:
        import random; random.seed(4); q=[ball((x-.018,y,z+.045),(.095,.088,.085),'hair')]
        for i in range(190):
            a=random.uniform(0,2*math.pi); e=random.uniform(-.25,1.5); d=V((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))
            if d.x>.35 and d.z<.55: continue
            if d.z<-.05 and d.x>-.1: continue
            q.append(ball((x-.015+d.x*.105,y+d.y*.098,z+.05+d.z*.10),random.uniform(.017,.03),'hair',sub=1))
        p.append(blend(q,'hair','hair',.007,1,.4))
    return p
def person(hip,sh,arms,legs,hc,name,helmet,extra=[]):
    hx,_,hz=hip; sx,_,sz=sh
    torso=[ball((hx,0,hz+.04),(.13,.155,.12),'cream'),ball(((hx+sx)/2-.02,0,(hz+sz)/2),(.125,.16,.17),'cream'),ball((sx-.01,0,sz-.07),(.12,.185,.13),'cream'),cyl((sx,0,sz-.02),(sx+.02,0,sz+.045),.062,'cream')]
    sleeves=[];skin=[]
    for (s,e,w) in arms:
        m=V(e).lerp(V(w),.42); sleeves+=capsule(s,e,.062,.052,'cream')+capsule(e,m,.052,.046,'cream'); skin+=capsule(m,w,.036,.03,'skin')+[ball(w,(.045,.036,.04),'skin')]
    tr=[ball((hx,0,hz-.02),(.14,.16,.11),'trouser')];sh_=[]
    for (hp,k,a,t) in legs:
        tr+=capsule(hp,k,.088,.07,'trouser')+capsule(k,a,.07,.052,'trouser'); d=(V(t)-V(a)); mid=V(a).lerp(V(t),.5)
        sh_+=[ball(V(a)+V((0,0,-.045)),(.055,.046,.055),'shoe'),ball(mid+V((0,0,-.055)),(.10,.044,.038),'shoe',(0,-math.atan2(d.z,d.x),0)),ball(V(t)+V((0,0,-.05)),(.05,.045,.033),'shoe')]
    p=[blend(torso+sleeves,'shirt','cream',.013,5,.22),blend(skin,'hands','skin',.009,3,.3),blend(tr,'trousers','trouser',.013,5,.22),blend(sh_,'shoes','shoe',.01,3,.3)]+head(hc,'head',helmet)+extra
    return group(p,name,angle=60)
person((-.24,0,1.02),(-.08,0,1.50),[((-.06,s*.19,1.44),(.03,s*.32,1.22),(.26,s*.40,1.19)) for s in(-1,1)],[((-.2,s*.10,.98),(.17,s*.225,.88),(-.02,s*.21,.47),(.13,s*.215,.45)) for s in(-1,1)],(.01,0,1.675),'rider',True,
 [box((-.30,0,1.33),(.15,.27,.36),'brown',(0,.30,0),.05),box((-.375,0,1.27),(.05,.2,.16),'dark',(0,.30,0),.02)])
# ---- dog
def coat(face,saddle):
    def f(v):
        if face(v): return C['black']
        return C['black'] if saddle(v) else C['tan']
    return f
def ears(c,k=1):
    x,y,z=c; return [cyl((x+s*0,y+s*.052,z),(x-.012,y+s*.066,z+.115*k),.036,'black',.004,n=8) for s in(-1,1)]
H=(-.44,.05,1.60)
d=[ball((-.70,0,1.08),(.15,.125,.13),'tan'),ball((-.63,0,1.20),(.125,.115,.15),'tan'),ball((-.55,0,1.31),(.12,.115,.15),'tan'),cyl((-.55,.0,1.36),(-.47,.04,1.55),.092,'tan',.07),
 ball(H,(.085,.08,.075),'tan'),ball((-.36,.05,1.575),(.075,.043,.042),'tan'),ball((-.30,.05,1.57),(.035,.034,.033),'tan'),ball((-.36,.05,1.535),(.06,.03,.018),'tan')]
for s in(-1,1): d+=capsule((-.50,s*.075,1.24),(-.45,s*.08,1.03),.048,.036,'tan')+[ball((-.42,s*.08,1.0),(.05,.038,.026),'tan')]+capsule((-.70,s*.10,1.08),(-.55,s*.13,1.04),.075,.045,'tan')
d+=capsule((-.82,0,1.05),(-1.0,.06,1.12),.05,.045,'tan')+capsule((-1.0,.06,1.12),(-1.13,.10,1.25),.045,.02,'tan')
dog=blend(d,'dogm',coat(lambda v:v.x>-.375 and v.z>1.53,lambda v:v.x<-.52 and v.z>1.10+(v.x+.8)*.55 and v.z<1.45 or v.x<-.95),.011,5,.3)
g=[]
for s in(-1,1):
    bpy.ops.mesh.primitive_torus_add(major_radius=.03,minor_radius=.009,major_segments=18,minor_segments=6,location=(-.373,.05+s*.034,1.622),rotation=(0,math.pi/2-.25,s*.35)); g.append(paint(bpy.context.object,'dark')); g.append(ball((-.375,.05+s*.034,1.622),(.012,.026,.026),'orange',sub=2))
g.append(tube([(-.38,-.012,1.625),(-.45,-.036,1.625),(-.53,.05,1.63),(-.45,.136,1.625),(-.38,.112,1.625)],.009,'dark'))
group([dog,ball((-.268,.05,1.585),(.014,.018,.013),'black',sub=2),tube([(-.60,0,1.40),(-.50,.10,1.41),(-.42,.03,1.40),(-.48,-.07,1.41),(-.60,0,1.40)],.024,'red')]+g+[ball((-.31,.05,1.527),(.035,.018,.008),'red',(0,.5,0),2)],'dog',angle=60)
group(ears((-.47,.05,1.65)),'dogears',(-.47,.05,1.66),60)
# ---- at the camp: laptop on the knees, dog asleep
P=person((0,0,.52),(.10,0,.98),[((.10,s*.19,.92),(.13,s*.27,.67),(.36,s*.12,.62)) for s in(-1,1)],[((0,s*.10,.48),(.40,s*.15,.53),(.40,s*.17,.09),(.55,s*.18,.07)) for s in(-1,1)],(.20,0,1.145),'sitter',False,
 [box((.38,0,.615),(.24,.33,.014),'metal',(0,-.05,0),.004),box((.515,0,.71),(.014,.33,.21),'metal',(0,.28,0),.004),box((.505,0,.71),(.006,.30,.18),'lamp',(0,.28,0),.001)])
L=[ball((-.28,0,.16),(.20,.15,.15),'tan'),ball((-.05,0,.17),(.20,.13,.145),'tan'),ball((.15,0,.17),(.13,.12,.14),'tan'),cyl((.18,0,.19),(.36,.03,.15),.095,'tan',.075),ball((.40,.03,.135),(.095,.08,.07),'tan'),ball((.50,.03,.105),(.075,.042,.04),'tan'),ball((.56,.03,.10),(.035,.034,.032),'tan'),ball((-.34,.10,.12),(.13,.07,.11),'tan')]
for s in(-1,1): L+=capsule((.18,s*.09,.09),(.48,s*.10,.045),.045,.034,'tan')+[ball((.52,s*.10,.035),(.05,.036,.028),'tan')]
L+=capsule((-.36,.14,.05),(-.14,.17,.04),.045,.035,'tan')+capsule((-.45,0,.10),(-.62,.12,.05),.05,.045,'tan')+capsule((-.62,.12,.05),(-.60,.30,.04),.045,.02,'tan')
lie=blend(L,'l',coat(lambda v:v.x>.47 and v.z>.06 and abs(v.y-.03)<.06,lambda v:-.45<v.x<.20 and v.z>.17 or v.x<-.55),.011,5,.3)
e=ears((.36,.03,.19),.85); group([lie,ball((.595,.03,.115),(.014,.018,.013),'black',sub=2),tube([(.23,-.10,.2),(.27,0,.29),(.27,.12,.2),(.26,.02,.09),(.23,-.10,.2)],.022,'red')]+e,'sleeper',angle=60)
# ---- letters
f=bpy.data.fonts.load(HOME+'letters.ttf')
for i,ch in enumerate('LOKESH'):
    cu=bpy.data.curves.new('L','FONT'); cu.body=ch; cu.font=f; cu.size=1; cu.extrude=.11; cu.bevel_depth=.012; cu.bevel_resolution=1; cu.resolution_u=5
    o=link(bpy.data.objects.new('L',cu)); o.rotation_euler=(math.pi/2,0,0); sel(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; sel(o); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); paint(o,'orange'); group([o],f'letter{i}',angle=25); print('LET',ch,[round(x,3) for x in o.dimensions])
# ---- ambient occlusion into alpha
names=[o for o in sc.objects if o.type=='MESH']
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
for x in p.devices: x.use=(x.type=='OPTIX' and '2000' in x.name)
sc.cycles.device='GPU'; sc.cycles.samples=48; sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=.5
riding={'bike','steer','wheelF','wheelR','rider','dog','dogears'}
mat=bpy.data.materials.new('m')
for o in names: o.data.materials.clear(); o.data.materials.append(mat); o['set']='ride' if o.name in riding else o.name
for o in names:
    for q in names: q.hide_render=q['set']!=o['set']
    a=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a; sel(o)
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    c=o.data.color_attributes['Col']; a=o.data.color_attributes['AO']
    for i in range(len(c.data)): k=c.data[i].color; c.data[i].color=(k[0],k[1],k[2],a.data[i].color[0])
    o.data.color_attributes.remove(o.data.color_attributes['AO']); o.data.color_attributes.active_color=o.data.color_attributes['Col']; o.data.color_attributes.render_color_index=0
    print('MESH',o.name,len(o.data.vertices),sum(len(q.vertices)-2 for q in o.data.polygons))
for q in names: q.hide_render=False
bpy.ops.export_scene.gltf(filepath=HOME+'cast.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='NONE',export_animations=False)
print('SIZE',os.path.getsize(HOME+'cast.glb'))
# ---- previews
nt=mat.node_tree; mat.use_nodes=True; nt=mat.node_tree; nt.nodes.clear(); at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='Col'; df=nt.nodes.new('ShaderNodeBsdfDiffuse'); ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(at.outputs[0],df.inputs[0]); nt.links.new(df.outputs[0],ou.inputs[0])
sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.95,.9,.82,1) if 'Background' in sc.world.node_tree.nodes else None
l=link(bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'))); l.data.energy=3; l.rotation_euler=(.7,.3,.4)
cam=link(bpy.data.objects.new('c',bpy.data.cameras.new('c'))); sc.camera=cam; cam.data.lens=60; sc.render.resolution_x=1000; sc.render.resolution_y=760; sc.cycles.samples=32; sc.view_settings.view_transform='Standard'
def shot(n,at,pos,show):
    for q in names: q.hide_render=not show(q.name)
    cam.location=pos; cam.rotation_euler=(V(at)-V(pos)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=HOME+n; bpy.ops.render.render(write_still=True)
r=lambda n:n in riding
shot('p1.png',(0,0,.92),(0,-5.6,1.2),r); shot('p2.png',(0,0,1.0),(3.9,-3.3,1.5),r); shot('p3.png',(-.2,0,1.0),(-3.8,2.8,1.9),r); shot('p4.png',(.2,0,.65),(3.0,-2.3,1.2),lambda n:n=='sitter'); shot('p5.png',(.1,0,.1),(1.7,-1.6,.9),lambda n:n=='sleeper')
