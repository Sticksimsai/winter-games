"""Pack the GLB paint maps and render selection cards from the gameplay mesh."""
from PIL import Image
import numpy as np,sys,struct,io,base64,json,re
with open(sys.argv[1],'rb') as f:
 f.seek(12);size=struct.unpack('<I',f.read(4))[0];f.read(4);d=json.loads(f.read(size));f.read(8);raw=f.read()
def uri(im,**kwargs):
 b=io.BytesIO();im.save(b,'WEBP',**kwargs)
 return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
atlas=Image.new('RGB',(1024,512))
for i,m in enumerate(d['materials']):
 idx=m['pbrMetallicRoughness']['baseColorTexture']['index']
 v=d['bufferViews'][d['images'][d['textures'][idx]['source']]['bufferView']]
 tex=Image.open(io.BytesIO(raw[v['byteOffset']:v['byteOffset']+v['byteLength']]))
 atlas.paste(tex.convert('RGB').resize((256,256),Image.Resampling.LANCZOS),(i%4*256,i//4*256))
with open('app/garage-atlas.js','w') as out:out.write('export default '+json.dumps(uri(atlas,quality=89))+'\n')
atlas=np.asarray(atlas)
data,indices=[base64.b64decode(x) for x in re.findall('="(.*?)"',open('app/garage-mesh.js').read())]
faces=np.frombuffer(indices,'<u2').reshape(-1,3)
verts=np.array(list(struct.iter_unpack('<hhhHHBB',data)),dtype=float)
xyz=verts[:,:3]/5000
uv=verts[:,3:5]/65535
mat=verts[:,6].astype(int)
colors=np.array([[0,0,0],[0,0,0],[236,240,255],[21,176,255],[32,35,55]])
def render(angle,tilt):
 w,h=720,480
 forward=np.array([np.cos(angle),0,np.sin(angle)])
 right=np.array([-forward[2],0,forward[0]])
 up=forward*np.sin(tilt)+np.array([0,np.cos(tilt),0])
 depth=forward*np.cos(tilt)-np.array([0,np.sin(tilt),0])
 pos=(xyz-[0,1.07,0])@np.stack([right*140,-up*140,depth]).T+[w/2,h/2,0]
 pixels=np.zeros((h,w,4))
 z=np.full((h,w),1e8)
 for ids in faces:
  a,b,c=pos[ids]
  x1,y1=np.maximum(np.floor(np.min(pos[ids],axis=0)[:2]).astype(int),0)
  x2,y2=np.minimum(np.ceil(np.max(pos[ids],axis=0)[:2]).astype(int),[w,h])
  if x2<=x1 or y2<=y1:continue
  u,v=b-a,c-a
  det=u[0]*v[1]-u[1]*v[0]
  if abs(det)<.001:continue
  y,x=np.ogrid[y1:y2,x1:x2]
  t=((x-a[0])*v[1]-(y-a[1])*v[0])/det
  r=((y-a[1])*u[0]-(x-a[0])*u[1])/det
  d=a[2]+t*u[2]+r*v[2]
  iy,ix=np.where((t>=0)&(r>=0)&(t+r<=1)&(d<z[y1:y2,x1:x2]))
  if not len(ix):continue
  z[iy+y1,ix+x1]=d[iy,ix]
  t=t[iy,ix];r=r[iy,ix];bary=np.stack([1-t-r,t,r]).T
  pixels[iy+y1,ix+x1,:3]=bary@verts[ids,3:6]
  pixels[iy+y1,ix+x1,3]=mat[ids[0]]+1
 pictures=[]
 y,x=np.where(pixels[:,:,3]>0)
 u,v,l,m=pixels[y,x].T;m=m.astype(int)-1
 for skin in range(1,7):
  slot=(m==1)*skin
  col=atlas[(v/65535*255).astype(int)+slot//4*256,(u/65535*255).astype(int)+slot%4*256].copy()
  col[m>1]=colors[m[m>1]]
  rgba=np.zeros((h,w,4),dtype='uint8')
  rgba[y,x,:3]=np.clip(col*l[:,None]/145,0,255)
  rgba[y,x,3]=255
  pictures.append(uri(Image.fromarray(rgba).resize((360,240),Image.Resampling.LANCZOS),quality=88))
 return pictures
with open('app/garage-cards.js','w') as out:out.write('export default '+json.dumps(render(2.43,.35))+'\n')
