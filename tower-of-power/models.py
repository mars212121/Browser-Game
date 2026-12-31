"""Run blender -b -t 3 -P models.py. Each square in the atlas covers 4 world units."""
import bpy, math
from mathutils import Vector
from math import sin,cos,pi
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.max_bounces=3
scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.resolution_x=384*4
scene.render.resolution_y=384*4
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=b.data.worlds.new("Sky")
scene.world.color=(.44,.53,.75)
mats={}
def material(hexcode):
 if hexcode in mats:return mats[hexcode]
 m=b.data.materials.new(hexcode);m.use_nodes=True
 shader=m.node_tree.nodes['Principled BSDF']
 col=tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 shader.inputs['Base Color'].default_value=col
 shader.inputs['Roughness'].default_value=.31
 if 'M' in hexcode:shader.inputs['Metallic'].default_value=.66
 if 'L' in hexcode:
  shader.inputs['Emission Color'].default_value=col
  shader.inputs['Emission Strength'].default_value=3
 mats[hexcode]=m
 return m
def obj(color,soft=True):
 o=b.context.object;o.parent=root;o.data.materials.append(material(color))
 if soft:
  for f in o.data.polygons:f.use_smooth=True
 return o
def ball(p,d,c,tilt=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=p)
 o=obj(c);o.scale=d;o.rotation_euler.y=tilt
 return o
def bar(p,q,r,c,r2=None,n=16):
 a=Vector(p);z=Vector(q)-a
 b.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2==None else r2,depth=z.length,location=a+z/2)
 o=obj(c,False);o.rotation_euler=z.to_track_quat('Z','Y').to_euler()
 return o
def box(p,d,c,tilt=0,bevel=.028):
 b.ops.mesh.primitive_cube_add(size=1,location=p)
 o=obj(c,False)
 for v in o.data.vertices:
  for i in range(3):v.co[i]*=d[i]
 o.rotation_euler.y=tilt
 if bevel:
  mod=o.modifiers.new("edge","BEVEL");mod.width=bevel;mod.segments=3
 return o
def gem(p,r,c):return box(p,(r,.07,r),c,pi/4,.013)
gold='ffb322M'; trim='ffe37eM';dark='12122a';steel='d0f5ffM';boot='322341';light='fff398L'
def weapon(hand,tilt,kind):
 def pt(z,x=0,y=0):return (hand[0]+z*sin(tilt)+x*cos(tilt),hand[1]+y,hand[2]+z*cos(tilt)-x*sin(tilt))
 bar(pt(-.27),pt(.41),.056,boot)
 ball(pt(-.26),(.094,)*3,gold)
 if kind==1:
  bar(pt(.31),pt(.78),.16,'853a18',.228,10)
  for t in [.38,.72]:bar(pt(t),pt(t+.07),.194+t*.077,steel)
  for i in [-1,1]:bar(pt(.59,.14*i),pt(.59,.37*i),.097,steel,0)
  bar(pt(.72),pt(1),.118,steel,0)
 else:
  box(pt(.255),(.61,.135,.116),gold,tilt)
  for i in [-1,1]:ball(pt(.28,.275*i),(.073,)*3,trim)
  box(pt(.66),(.21,.086,.73),steel,tilt)
  bar(pt(1.02),pt(1.28),.115,steel,0,4)
  box(pt(.664,0,-.046),(.052,.022,.66),'72dbffL' if kind==0 else 'ff7325L',tilt)
  gem(pt(.27,0,-.08),.158,trim);gem(pt(.27,0,-.122),.091,'168dffL')
def figure(kind,pose):
 global root
 root=b.data.objects.new('rig',None);scene.collection.objects.link(root)
 root.location=((pose-1.5)*4,0,((1.5-kind)*4-1.36)/cos(.145))
 root.rotation_euler.z=.31 if kind!=3 else .22
 root.scale=(1,1,1)
 gob=kind==1;boss=kind==3
 coat=['0952eeM','df2414','bf1728M','64209bM'][kind]
 cloth=['0039dd','a30e14','ab0710','521876'][kind]
 bright=['009fff','ff5622','ff3525','ad48f8'][kind]
 rim=gold if not gob else '6e311a'
 skin='64ba28' if gob else dark
 attack=pose==1;hit=pose==2
 lean=.14 if attack else -.16 if hit else 0
 for i in [-1,1]:
  x=i*(.29 if not attack else .39)
  bar((i*.16,0,.74),(x,0,.21),.145,dark,.124)
  ball((x+.04,-.04,.151),(.21,.245,.15),boot)
  bar((x,0,.175),(x,0,.379),.172,coat,.156)
  bar((x,0,.328),(x,0,.39),.176,rim)
 if not gob:
  for j in range(4):
   bar((-.16,.22,.98),(-.75+j*.14,.36, .24+.06*(j%2)+(.26 if attack else 0)),.24,cloth,.152)
 ball((lean,0,.852),(.43,.32,.458),coat)
 bar((lean,0,.56),(lean,0,.727),.39,boot,.434)
 box((lean,-.407,.65),(.211,.088,.164),gold)
 box((lean,-.46,.65),(.107,.028,.081),boot)
 for i in [-1,1]:
  arm=i*.49+lean
  end=(arm+i*.161,-.27,.816)
  if i==1:end=(arm+(.54 if attack else .226),-.24,1.1 if attack else .97)
  bar((arm,0,1.09),end,.147,skin if gob else boot)
  ball(end,(.162,.147,.162),skin if gob else coat)
  ball((arm,0,1.099),(.255,.29,.214),coat)
  bar((arm,0,1.008),(arm,0,1.064),.267,rim)
  if boss:bar((arm,0,1.22),(arm*1.38,0,1.59),.157,trim,0)
 if kind==0 or kind==2:
  for r,y,col in [(.387,-.473,gold),(.333,-.51,coat),(.265,-.538,cloth)]:
   bar((lean-.468,y,.867),(lean-.468,y-.09,.867),r,col,None,10)
  gem((lean-.468,-.645,.87),.246,trim);gem((lean-.468,-.692,.87),.142,bright)
 weapon(end, [ .47,1.64,-.25,.05 ][pose],kind)
 # Collar and oversized helmet
 x=1.7*lean;z=1.703+(.044 if pose==3 else 0)
 def h(a,d,e):return (x+a,d,z+e)
 ball((lean,-.02,1.224),(.483,.412,.168),bright)
 ball(h(0,0,0),(.61,.532,.553),skin if gob else coat)
 if gob:
  for i in [-1,1]:
   bar(h(.422*i,0,-.03),h(.98*i,-.09,.338),.249,skin,0)
   bar(h(.59*i,-.119,.022),h(.917*i,-.107,.304),.123,'ef8136',0)
  ball(h(0,-.375,-.222),(.46,.305,.245),skin)
  ball(h(.045,-.681,-.24),(.267,.03,.064),dark)
  for i in [-1,1]:
   ball(h(i*.234,-.498,.013),(.156,.071,.13),'fefaac')
   ball(h(i*.234+.045,-.562,.016),(.057,.038,.094),dark)
   box(h(i*.25,-.541,.111),(.383,.094,.083),boot,-i*.28)
   bar(h(i*.204,-.697,-.289),h(i*.225,-.698,-.118),.062,'fff4c5',0)
  bar(h(0,0,.18),h(0,0,.333),.605,cloth,.54)
  for i in range(3):ball(h(0,.15*i,.448),(.105,.132,.24),bright)
 else:
  ball(h(0,-.249,-.098),(.565,.396,.416),dark)
  for i in [-1,1]:
   ball(h(.233*i,-.622,-.057),(.139,.041,.066),['55e9ffL','','ff6218L','ff7a10L'][kind],-i*.29)
   ball(h(.526*i,-.182,-.157),(.112,.336,.284),coat)
   ball(h(.605*i,-.255,-.038),(.081,.135,.14),gold)
   box(h(.266*i,-.558,.089),(.59,.155,.113),rim,-i*.169)
  bar(h(0,0,.12),h(0,0,.178),.618,rim,.609)
  ball(h(0,0,.259),(.578,.519,.36),coat)
  box(h(0,-.56,.287),(.128,.166,.368),rim,-.02)
  gem(h(0,-.67,.162),.179,trim)
  gem(h(0,-.706,.161),.115,bright)
  if not boss:
   for i in range(-2,3):box(h(i*.084,-.603,-.331),(.06,.067,.221-abs(i)*.025),gold if i==0 else coat)
   ball(h(0,0,.585),(.166,.16,.164),gold)
   for j in range(8):
    t=j/7;ball(h(-.75*t,.1*t,.738+sin(t*3.8)*.18),(.191,.14,.135-.061*t),bright if j<4 else cloth)
  else:
   for i in [-1,1]:
    bar(h(i*.407,0,.125),h(i*.82,0,.297),.225,gold,.147)
    bar(h(i*.82,0,.297),h(i*.945,0,.814),.147,trim,0)
    for j in range(2):bar(h(i*(.078+j*.15),-.598,-.391),h(i*(.1+j*.16),-.648,-.228),.061,'ffdd88',0)
   bar(h(0,0,.488),h(0,0,.682),.381,gold,.447)
   for i in [-1,0,1]:bar(h(i*.295,-.17,.641),h(i*.47,-.174,1.03-abs(i)*.14),.154,trim,0,5)
for kind in range(4):
 for pose in range(4):figure(kind,pose)
def sun(pos,power,color):
 b.ops.object.light_add(type='SUN',location=pos);o=b.context.object
 o.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 o.data.energy=power;o.data.color=color;o.data.angle=.18
sun((-6,-5,9),3.7,(1,.89,.72));sun((2,3,4),5,(1,.84,.5));sun((4,-4,1),1.35,(.53,.74,1))
b.ops.object.camera_add(location=(0,-40*cos(.145),40*sin(.145)),rotation=(pi/2-.145,0,0))
scene.camera=b.context.object;scene.camera.data.type='ORTHO';scene.camera.data.ortho_scale=16
scene.render.filepath='/tmp/knights.png'
b.ops.render.render(write_still=True)
