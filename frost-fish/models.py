"""Original character and scenery atlas. Run with Blender 4.3 in background mode."""
import bpy, bmesh, math
from math import sin,cos,pi
from mathutils import Vector, Euler
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=14
s.cycles.max_bounces=3
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_x=1600
s.render.resolution_y=1600
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new("Snow")
s.world.color=(.65,.74,.98)
angle=.72
mats={}
def mat(code):
 if code in mats:return mats[code]
 m=b.data.materials.new(code);m.use_nodes=True
 shader=m.node_tree.nodes['Principled BSDF']
 shader.inputs['Base Color'].default_value=tuple((int(code[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 shader.inputs['Roughness'].default_value=.31 if 'M' in code else .49
 if 'M' in code:shader.inputs['Metallic'].default_value=.57
 mats[code]=m
 return m
def cell(i,rotation=0,offset=1.22):
 global root
 root=b.data.objects.new('origin',None);s.collection.objects.link(root)
 root.location=((i%4-1.5)*4,0,((1.5-i//4)*4-offset)/cos(angle))
 root.rotation_euler.z=rotation
def mesh(me,p,c,sm=True):
 o=b.data.objects.new('part',me);s.collection.objects.link(o)
 o.parent=root;o.location=p;o.data.materials.append(mat(c))
 if sm:
  for f in me.polygons:f.use_smooth=True
 return o
def shape(p,c,kind,**kw):
 bm=bmesh.new();kind(bm,**kw)
 me=b.data.meshes.new('mesh');bm.to_mesh(me);bm.free()
 return mesh(me,p,c,kind==bmesh.ops.create_uvsphere)
def ball(p,d,c,rx=0,ry=0,rz=0):
 o=shape(p,c,bmesh.ops.create_uvsphere,u_segments=20,v_segments=12,radius=1)
 o.scale=d;o.rotation_euler=(rx,ry,rz);return o
def rod(p,q,r,c,r2=None):
 a=Vector(p);v=Vector(q)-a
 o=shape(a+v/2,c,bmesh.ops.create_cone,segments=24,radius1=r,radius2=r2 if r2!=None else r,depth=v.length,cap_ends=True)
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def box(p,d,c,r=0):
 o=shape(p,c,bmesh.ops.create_cube,size=1)
 for v in o.data.vertices:
  for j in range(3):v.co[j]*=d[j]
 mod=o.modifiers.new('soft','BEVEL');mod.width=.044;mod.segments=3;o.rotation_euler.z=r
 return o
fur='fffcf5';dark='222038';brown='743711';gold='ffae16M';skin='ef976a';blue='00a5ef';silver='b0d0edM';navy='163668'
def person(index,rot,coat,pose=0,hat=0):
 cell(index,rot)
 helper=index in (0,1,2,3)
 hatcolor=['ffaa12','d73314','0a82d7','68301d'][hat]
 stride=[0,.38,-.38,0][pose]
 for i in [-1,1]:
  x=.227*i;y=i*stride
  rod((x,0,.96),(x,y,.242),.196,navy,.155)
  rod((x,y,.12),(x,y,.449),.174,brown,.204)
  rod((x,y,.372),(x,y,.437),.212,fur)
  ball((x,y-.065,.146),(.193,.263,.162),dark)
  ball((x,y-.124,.217),(.183,.24,.119),brown)
 ball((0,0,1.15),(.554,.466,.731),coat)
 rod((0,0,.63),(0,0,1.32),.57,coat,.504)
 rod((0,0,.603),(0,0,.71),.577,fur)
 rod((0,0,1.03),(0,0,1.182),.552,brown)
 box((0,-.549,1.12),(.218,.05,.144),gold)
 for i in [-1,1]:
  if not helper:
   box((i*.24,.462,1.387),(.1,.104,.53),brown)
  x=i*.56
  if pose==3:q=(x,-.81,1.71)
  else:q=(x*1.15,i*(-stride)*1.1-.11,1.031)
  rod((x*.8,0,1.48),q,.229,coat,.157)
  ball((x*.8,0,1.48),(.216,.212,.24),coat)
  ball(q,(.183,.175,.181),fur)
  ball((q[0],q[1]-(.127 if pose==3 else .04),q[2]-(0 if pose==3 else .125)),(.169,.188,.161),dark)
 ball((0,.057,1.74),(.676,.579,.388),fur)
 for n in range(17):
  a=n*pi*2/17
  ball((cos(a)*.574,sin(a)*.478,1.79),(.136,.143,.174),fur)
 ball((0,-.072,2.155),(.53,.515,.545),skin)
 for i in [-1,1]:
  ball((i*.187,-.555,2.138),(.051,.043,.079),dark)
  ball((i*.47,-.153,2.16),(.103,.081,.123),skin)
 ball((0,-.576,2.03),(.116,.092,.088),skin)
 if helper:
  for n in range(10):
   a=n*pi/5
   ball((.363*cos(a),.353*sin(a),2.436+.047*sin(n)),(.256,.223,.269),'4b251f')
  ball((0,-.06,2.659),(.314,.36,.303),'542820')
 else:
  ball((0,.01,2.432),(.586,.564,.443),hatcolor)
  rod((0,0,2.316),(0,0,2.457),.602,hatcolor)
  ball((0,.047,2.872),(.139,.139,.14),fur)
  if index<8:
   box((0,.48,1.491),(.659,.27,.549),'b8531c')
   box((0,.629,1.566),(.644,.076,.22),'f28a25')
   for i in [-1,1]:
    box((i*.182,.669,1.53),(.067,.045,.397),brown)
    box((i*.2,-.56,2.422),(.389,.118,.249),gold)
    box((i*.2,-.607,2.422),(.322,.105,.197),navy)
    box((i*.19,-.66,2.464),(.21,.011,.055),'4bdeff')
   ball((0,-.385,1.944),(.421,.188,.216),'6c2c1b')
for i in range(4):person(i,.926,blue,i)
for i in range(4):person(4+i,-2.47,'009fda',i,2)
for i in range(4):person(8+i,.563+.16*sin(i),['1372ba','19619f','0b95b5','306496'][i],0,[3,3,2,0][i])
# Trees
cell(12,0,1.45)
rod((0,0,0),(0,0,2.4),.16,brown)
for j in range(4):
 z=.77+j*.666;r=1.04-.182*j
 rod((0,0,z),(0,0,z+1.28),r,'134866',.05)
 for n in range(9):
  a=2*pi*n/9
  for k in [0,1]:
   o=ball((.59*r*cos(a),.59*r*sin(a),z+.19*k+.052*cos(a*3)),(.78*r,.274*r,.266*r),'e4f8ff' if k else '146277',0,.456,a)
 rod((0,0,z+.3),(0,0,z+1.41),r*.92,'faffff',0)
cell(13,0,.91)
box((-.18,0,.083),(1.51,1.41,.24),dark)
box((-.18,0,.218),(1.41,1.28,.127),silver)
rod((-.18,0,.294),(-.18,0,.56),.557,navy)
rod((-.18,0,.56),(-.18,0,.962),.359,'617da0M',.25)
rod((-1.08,-.64,.998),(1.043,.627,.998),.299,'00bdfdM')
for a,bx in [(-1.11,-.934),(.85,1.08)]:
 rod((a,a*.6,.998),(bx,bx*.6,.998),.327,silver)
rod((.998,.6,1),(1.345,.807,1),.123,dark)
rod((1.24,.744,1),(1.81,1.086,1),.222,silver,0)
rod((-1.36,-.816,1),(-1,-.6,1),.123,dark)
rod((-.996,-1.305,1),(-1.695,-.211,1),.079,navy)
# Sea ice and rocks
cell(14,0,.18)
for x,y,z,r in [(-.56,-.5,.12,.63),(.29,-.35,.26,.82),(-.48,.4,.42,.75),(.76,.27,.12,.53)]:
 o=shape((x,y,z),silver,bmesh.ops.create_icosphere,subdivisions=1,radius=r)
 o.scale=(1.11,.98,.81);o.rotation_euler.z=r*9
 ball((x,y,z+r*.45),(r*.97,r*.86,r*.417),'e3f7ff')
cell(15,.55,1.22)
box((0,0,.7),(1.147,1.282,1.35),'8e4020')
for x in [-.535,.535]:
 for y in [-.5,.5]:
  box((x,y,.715),(.26,.26,1.47),'b86d31')
  ball((x,y,1.42),(.166,.152,.078),fur)
box((0,0,1.393),(1.35,1.41,.126),'e38e51')
ball((0,0,1.446),(.819,.804,.122),fur)
def sun(pos,power,color):
 b.ops.object.light_add(type='SUN',location=pos)
 o=b.context.object;o.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 o.data.energy=power;o.data.color=color;o.data.angle=.16
sun((4,-4,9),3.31,(1,.91,.79));sun((-1,4,4),3.64,(.77,.83,1));sun((-5,-5,1),1.34,(.56,.77,1))
b.ops.object.camera_add(location=(0,-40*cos(angle),40*sin(angle)),rotation=(pi/2-angle,0,0))
s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=16
s.render.filepath='/tmp/dock.png'
b.ops.render.render(write_still=True)
