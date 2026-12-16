import struct,json,sys
f=open(sys.argv[1],'rb');f.seek(12);n=struct.unpack('<I',f.read(4))[0];f.read(4);d=json.loads(f.read(n));f.read(8);raw=f.read()
import numpy as np,collections
def arr(i):
 a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];w=int(a['type'][-1]) if a['type']!='SCALAR' else 1
 dt=np.dtype({5123:'u2',5125:'u4',5126:'f4',5121:'u1'}[a['componentType']])
 return np.ndarray((a['count'],w),dt,raw,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',w*dt.itemsize),dt.itemsize))
parts=[]
def scan(i,M=np.eye(4)):
 n=d['nodes'][i];M=M@np.array(n.get('matrix',np.eye(4))).reshape(4,4).T
 if 'mesh' in n:
  for p in d['meshes'][n['mesh']]['primitives']:
   a=p['attributes'];v=arr(a['POSITION'])@M[:3,:3].T+M[:3,3]
   parts.append((n['name'].split('_')[0],v,arr(p['indices']).reshape(-1,3),p['material'],arr(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else None))
 for j in n.get('children',[]):scan(j,M)
scan(0)
from PIL import Image,ImageDraw
from scipy.interpolate import CubicSpline
from scipy.ndimage import distance_transform_edt
points=np.array([(390,565),(508,584),(597,586),(624,565),(613,533),(569,511),(534,496),(524,466),(548,439),(656,436),(764,435),(793,452),(788,488),(746,511),(712,534),(726,558),(785,574),(913,570),(937,548),(927,514),(876,489),(874,445),(968,388),(971,306),(975,134),(936,98),(906,128),(887,252),(861,310),(777,331),(758,281),(818,161),(793,112),(697,113),(657,126),(617,221),(634,267),(671,307),(659,356),(585,367),(503,365),(480,340),(498,303),(536,256),(505,212),(438,199),(399,224),(412,350),(399,466),(356,501),(221,496),(141,492),(130,539),(171,566),(262,565),(390,565)])
t=np.cumsum([0]+list(np.linalg.norm(np.diff(points,axis=0),axis=1)))
curve=CubicSpline(t,points,bc_type='periodic')
line=curve(np.linspace(0,t[-1],5000))
im=Image.new("L",(1056,680))
mask=Image.new('L',im.size);b=ImageDraw.Draw(mask)
for a,v,ix,m,_ in parts:
 if a in ['WLLPLAS','WLLTYRE','WLLCONC','WLLARMC'] and v[:,1].min()<.5:
  pts=(v[:,[0,2]]+[31,21])*16
  for tri in ix:
   if v[tri,1].min()<.5:b.polygon(list(map(tuple,pts[tri])),255)
dist=distance_transform_edt(255-np.asarray(mask))
# Sample the racing line at constant distance. Reserve a kart radius at both edges.
from scipy.ndimage import minimum_filter1d
length=np.cumsum([0]+list(np.linalg.norm(np.diff(line,axis=0),axis=1)))
x,z=[np.interp(np.arange(512)*length[-1]/512,length,w) for w in line.T]
scale=.27
radius=minimum_filter1d(dist[np.rint(z).astype(int),np.rint(x).astype(int)],5,mode='wrap')
print('minimum clearance',min(radius),x[radius.argmin()],z[radius.argmin()])
assert min(radius)>11
path=np.array([(x-530)*scale,(z-341)*scale,np.minimum(7.2,(radius-9)*scale)]).T
# Share a single indexed barrier across the instances from the GLB.
barriers=[];tyres=[];architecture=[];extra=[]
ref=next(v for a,v,*_ in parts if a=='WLLPLAS' and len(v)==96)
def centre(v):return (v.max(0)+v.min(0))/2
def flat(v):return v[:,0]+1j*v[:,2]
def world(v):return (v*16+[-34,0,-5])*scale
def pack(a):return np.round(np.array(a),3).tolist()
for a,v,ix,m,_ in parts:
 if a=='WLLPLAS' and len(v)==96:
  q=flat(ref-ref.mean(0));p=flat(v-v.mean(0))
  rotation=.5*np.angle(np.sum(p*p)/np.sum(q*q))
  err=np.min(np.abs(p[:,None]-q*np.exp(1j*rotation)),axis=1).max()
  if err>.01: rotation+=np.pi
  barriers.append(pack([*world(v.mean(0)),rotation,m]))
  if v is ref:template=pack((ref-ref.mean(0))*16*scale);faces=ix.tolist()
 elif a=='WLLPLAS':
  vv,j=np.unique(world(v).round(3),axis=0,return_inverse=True)
  extra.append([vv.tolist(),j.reshape(-1)[ix].tolist()])
 elif a=='WLLTYRE' and len(v)==492:
  tyres.append(pack([*world(centre(v)),np.ptp(v[:,0])*8*scale]))
 elif a in ('WLLCONC','WLLARMC') and m in (25,27,28,30,32):
  if m==25 and np.ptp(v[:,0])>5 and np.ptp(v[:,2])>5:continue
  architecture.append(pack([*world(centre(v)),*(np.ptp(v,axis=0)*16*scale),m]))
with open('app/miks.js','w') as file:
 file.write('// Adapted from MIKS Karting 2022 by Nikita Teploukhov, CC BY 4.0. See MIKS.md.\n')
 for name,val in [('path',pack(path)),('barriers',barriers),('template',template),('faces',faces),('tyres',tyres),('architecture',architecture),('extra',extra)]:
  file.write('export const '+name+"="+json.dumps(val,separators=(',',':'))+'\n')
