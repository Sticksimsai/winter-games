"""Bake the uploaded karts and posed racer. See GARAGE.md for credits."""
import bpy,sys,os,struct,math,base64,json
from mathutils import Vector,Matrix
folder=sys.argv[-1]
def load(name):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=os.path.join(folder,name))
 bpy.context.view_layer.update()
vertices={};indices=[]
def bake(o,transform,material,ratio=1):
 if ratio<1:
  mod=o.modifiers.new("Mobile","DECIMATE")
  mod.ratio=ratio
 obj=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
 mesh=obj.to_mesh()
 mesh.calc_loop_triangles()
 mat=transform@obj.matrix_world
 normal=mat.to_3x3().inverted().transposed()
 for tri in mesh.loop_triangles:
  for idx in tri.loops:
   loop=mesh.loops[idx];vert=mesh.vertices[loop.vertex_index]
   x,y,z=mat@vert.co
   nx,ny,nz=(normal@mesh.corner_normals[idx].vector).normalized()
   light=max(.42,min(1.45,.92+.36*ny+.12*nx-.16*nz))
   u,v=mesh.uv_layers[0].data[idx].uv if material<2 else (0,0)
   entry=struct.pack('<hhhHHBB',round(x*5000),round(y*5000),round(z*5000),round(max(0,min(1,u))*65535),round(max(0,min(1,1-v))*65535),round(light*160),material)
   indices.append(vertices.setdefault(entry,len(vertices)))
 obj.to_mesh_clear()
load('security_breach_gokarts.glb')
# All six shells share a UV layout. Use one complete assembly without spare wheels.
body=bpy.data.objects['Object_43']
origin=sum([body.matrix_world@Vector(v) for v in body.bound_box],Vector())/8
T=Matrix(((.89,0,0,-origin.x*.89),(0,0,.89,-.04),(0,-.89,0,origin.y*.89),(0,0,0,1)))
for i in (29,32,35,38,41,43,44):
 bake(bpy.data.objects['Object_'+str(i)],T,int(i==43),.72 if i==43 else .24)
load('racer.glb')
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
arm.animation_data_clear()
for b in arm.pose.bones:b.matrix_basis.identity()
bpy.context.view_layer.update()
def joint(name):return next(b for b in arm.pose.bones if b.name.startswith('mixamorig:'+name+'_'))
def position(name):return arm.matrix_world@joint(name).head
def aim(name,end,direction):
 bone=joint(name)
 start=position(name)
 q=(position(end)-start).rotation_difference(Vector(direction))
 m=Matrix.Translation(start)
 bone.matrix=arm.matrix_world.inverted()@m@q.to_matrix().to_4x4()@m.inverted()@arm.matrix_world@bone.matrix
 bpy.context.view_layer.update()
hips=position('Hips')
for side,k in [('Left',1),('Right',-1)]:
 aim(side+'UpLeg',side+'Leg',(.08*k,-.79,.11))
 aim(side+'Leg',side+'Foot',(.02*k,-.64,-.42))
 aim(side+'Foot',side+'ToeBase',(0,-.32,.12))
 aim(side+'Arm',side+'ForeArm',(.105*k,-.26,-.30))
 aim(side+'ForeArm',side+'Hand',(-.17*k,-.30,.07))
T=Matrix(((0,-1.43,0,-.46+1.43*hips.y),(0,0,1.43,.60-1.43*hips.z),(-1.43,0,0,1.43*hips.x),(0,0,0,1)))
for o in bpy.context.scene.objects:
 if o.type=='MESH' and o.active_material:
  bake(o,T,{'White_Mat':2,'Blue_Mat':3,'Black_Mat':4}[o.active_material.name])
print('BAKED',len(vertices),len(indices)//3)
with open('app/garage-mesh.js','w') as out:
 out.write('// Adapted GLB geometry. See GARAGE.md for credits.\n')
 for name,buf in [('positions',b''.join(vertices)),('corners',struct.pack('<%dH'%len(indices),*indices))]:
  out.write('export const '+name+'="'+base64.b64encode(buf).decode()+'"\n')
