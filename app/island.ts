import {architecture,barriers,template,faces,tyres,extra} from './miks.js'
import {road,lap,pads,lineup,finishLine,type RaceFrame} from './kart'
import {garageModel,loadPaint,paintSlot} from './garage'

type V=[number,number,number]
const tau=2*Math.PI,cream='#fffae2',dark='#24213e',red='#ff4355',gold='#ffd436',blue='#2e62dc'
// Meshes are batched by model. Bake directional lighting into the low-poly faces.
function mesh(){
 const data:number[]=[]
 function tri(a:V,b:V,c:V,col:string,f=1){
 const n=parseInt(col.slice(1),16)
 for(const v of [a,b,c])data.push(...v,(n>>16)*f/255,((n>>8)&255)*f/255,(n&255)*f/255)
 }
 function quad(a:V,b:V,c:V,d:V,col:string,f=1){tri(a,b,c,col,f);tri(a,c,d,col,f)}
 function box(x:number,y:number,z:number,w:number,h:number,l:number,c:string){
 const p=(i:number):V=>[x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*l]
 ;[[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[2,3,7,6],[0,1,5,4]].forEach(([a,b,d,e],i)=>quad(p(a),p(b),p(d),p(e),c,[.9,.75,.86,.94,1.09,.6][i]))
 }
 function cone(x:number,y:number,z:number,r:number,h:number,top:number,c:string,n=9){
 const p=(a:number,t:number):V=>[x+Math.cos(a)*(t?top:r),y+h*t,z+Math.sin(a)*(t?top:r)]
 for(let i=0;i<n;i++){
 const a=i*tau/n,b=(i+1)*tau/n
 quad(p(a,0),p(a,1),p(b,1),p(b,0),c,.86+.16*Math.sin(a-.5))
 if(top)tri(p(a,1),p(b,1),[x,y+h,z],c,1.08)
 }
 }
 function orb(x:number,y:number,z:number,w:number,h:number,l:number,c:string,n=10){
 const p=(a:number,b:number):V=>[x+w*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+l*Math.sin(a)*Math.cos(b)]
 for(let i=0;i<n;i++)for(let j=-3;j<3;j++){
 const a=tau*i/n,b=tau*(i+1)/n,u=tau*j/12,v=tau*(j+1)/12
 quad(p(a,u),p(b,u),p(b,v),p(a,v),c,.87+.21*Math.sin(u)+.11*Math.sin(a)*Math.cos(u))
 }
 }
 return {data,box,cone,orb,quad,tri}
}
function indoor(){
 const m=mesh(),{box,quad,cone,tri}=m
 box(0,-.2,0,277,.4,175,'#282a46')
 const pink='#ff376d',cyan='#43f5ff',white='#eef5ff'
 // Model geometry in the same coordinate system as the collision ribbon.
 function panel(vertices:number[][],indices:number[][],color:string){
 for(const [i,j,k] of indices){
 const a=vertices[i] as V,b=vertices[j] as V,c=vertices[k] as V
 const u=b.map((q,l)=>q-a[l]),v=c.map((q,l)=>q-a[l])
 const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0]
 tri(a,b,c,color,.63+(.42*Math.abs(y)+.18*x-.08*z)/(Math.hypot(x,y,z)||1))
 }
 }
 for(const [x,y,z,r,mat] of barriers){
 const c=Math.cos(r),s=Math.sin(r)
 panel(template.map(([a,b,d])=>[x+c*a-s*d,y+b,z+s*a+c*d]),faces,mat===22?pink:white)
 }
 for(const [v,ix] of extra)panel(v,ix,white)
 for(const [x,y,z,r] of tyres){
 cone(x,0,z,r,.94,r,'#151329',10);cone(x,.94,z,r,.09,r,cyan,10);cone(x,1.03,z,r*.61,.03,r*.61,dark)
 }
 for(const [x,y,z,w,h,l,mat] of architecture){
 if(mat===32){
 cone(x,0,z,w/2,h,w/2,'#454a72')
 for(const level of [1,1.6,8,17])cone(x,level,z,w/2+.06,.26,w/2+.06,level===8?pink:cyan)
 }else{
 box(x,y,z,Math.max(w,.12),Math.max(h,.1),Math.max(l,.12),mat===28?'#14132e':mat===30?'#2a2849':'#383362')
 if(mat===30&&w>20)box(x,y-h/2-.08,z,w,.12,.36,cyan)
 if(mat===25&&h>7)for(const b of [2,6,6.6])box(x,b,z,w+.24,.3,l+.24,b===2?cyan:pink)
 }
 }
 // Light strips and soft pools of light on the polished floor.
 for(let x=-120;x<125;x+=16)for(let z=-66;z<80;z+=22){
 box(x,15.9,z,10,.12,.74,'#7776ff');box(x,15.8,z,9,.11,.4,white)
 }
 const edge=(d:number,l:number,y:number):V=>{
 const p=road(d)
 return [p.x-l*Math.sin(p.yaw),y,p.z+l*Math.cos(p.yaw)]
 }
 function band(d:number,end:number,l:number,r:number,y:number,col:string){
 quad(edge(d,l,y),edge(end,l,y),edge(end,r,y),edge(d,r,y),col)
 }
 for(let i=0;i<512;i++){
 const d=i*lap/512,end=(i+1)*lap/512
 const w=road(d).width+1.7,v=road(end).width+1.7
 quad(edge(d,-w,.012),edge(end,-v,.012),edge(end,v,.012),edge(d,w,.012),'#484861')
 for(const side of [-1,1]){
 const a=w*side,b=v*side
 quad(edge(d,a,.022),edge(end,b,.022),edge(end,b-side*.21,.022),edge(d,a-side*.21,.022),i%8<4?[cyan,pink,gold][Math.floor(i*3/512)]:['#af8eff',white,'#ff8a1e'][Math.floor(i*3/512)])
 }
 if(i%7===0)band(d,end,-.1,.1,.03,'#a2a0b6')
 }
 // Flame pads: an orange strip with yellow chevrons and a torch either side.
 for(const p of pads){
 const w=road(p.d).width,mid=w*p.lane/7.2,half=w*2.3/7.2
 band(p.d-3.2,p.d+3.2,mid-half,mid+half,.034,'#ff8a1e')
 for(const o of [-2.5,-.5,1.5])for(const side of [-1,1])
 quad(edge(p.d+o,mid+side*half*.82,.046),edge(p.d+o+.75,mid+side*half*.82,.046),edge(p.d+o+1.95,mid,.046),edge(p.d+o+1.2,mid,.046),'#fff27a')
 for(const side of [-1,1]){
 const [x,,z]=edge(p.d,side*(w+2.5),0)
 cone(x,0,z,.3,2.5,.12,'#3a2a55',6);cone(x,2.5,z,.55,1.3,0,'#ff8a1e',6);cone(x,2.7,z,.3,.9,0,'#fff27a',6)
 }
 }
 // Candy-striped arches mark each quarter of the lap.
 for(const d of [lap*.25,lap*.5,lap*.75]){
 const w=road(d).width+2.3,a=edge(d,-w,0),b=edge(d,w,0)
 for(const q of [a,b])for(let h=0;h<9;h++)box(q[0],.5+h,q[2],.8,1,.8,h%2?white:red)
 for(let k=0;k<=12;k++)box(a[0]+(b[0]-a[0])*k/12,9.4,a[2]+(b[2]-a[2])*k/12,1.5,.9,1.5,k%2?white:red)
 }
 for(let row=0;row<3;row++)for(let j=-10;j<10;j++)band(row*.56,(row+1)*.56,.76*j,.76*(j+1),.045,(j+row)%2?white:dark)
 // Illuminated chevron boards on the perimeter.
 for(const z of [-78,75])for(let i=-10;i<=10;i++){
 const x=i*11,dir=z<0?-1:1
 box(x,4.6,z,10.6,3.9,.14,'#191631')
 for(const shift of [-3,0,3])for(const side of [-1,1]){
 const y=4.6,h=z-dir*.15,l=x+shift
 quad([l,y,h],[l+dir*1.4,y,h],[l+dir*.2,y+side*1.35,h],[l-dir*1.2,y+side*1.35,h],i%2?cyan:pink)
 }
 }
 const start=road(0)
 for(const s of [-1,1]){
 const [x,,z]=edge(0,s*8.7,0)
 box(x,5,z,.65,10,.65,blue);box(x,4,z,.78,7,.78,cyan)
 }
 box(start.x,9.7,start.z,1.4,2.5,19,dark)
 for(let i=-8;i<=8;i++)for(let j=0;j<2;j++)box(start.x-.74,9.2+j,start.z+i,.1,.94,.94,(i+j)%2?white:dark)
 return m
}
function prop(kind:string){
 const m=mesh(),{cone,box,quad}=m
 if(kind==='shadow')cone(0,.055,0,1.56,.01,1.56,'#403e60')
 if(kind==='jet')for(const z of [-.62,.62]){
 const p:V=[-4,.65,z]
 for(const s of [-1,1])m.tri(p,[-1.4,.9,z+s*.3],[-1.4,.4,z-s*.3],s<0?'#fffeb2':'#28faff')
 }
 return m
}

export function createTrack(canvas:HTMLCanvasElement,skins:number[]){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:skins.length<=6})
 if(!gl)return
 const program=gl.createProgram()!
 function shader(type:number,source:string){
 const s=gl!.createShader(type)!
 gl!.shaderSource(s,source);gl!.compileShader(s)
 if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS))throw Error(gl!.getShaderInfoLog(s)||'Shader failed')
 gl!.attachShader(program,s);gl!.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 point,paint;
 uniform vec3 origin,eye,forward,right,up;
 uniform vec2 turn,lens,slope,tile;
 varying mediump vec3 color;
 varying mediump vec3 at;
 varying mediump vec3 decal;
 void main(){
 vec2 xy=mat2(slope.x,slope.y,-slope.y,slope.x)*point.xy;
 vec2 xz=mat2(turn.x,turn.y,-turn.y,turn.x)*vec2(xy.x,point.z);
 vec3 view=origin+vec3(xz.x,xy.y,xz.y)-eye;
 at=view+eye;
 float d=dot(view,forward);
 gl_Position=vec4(dot(view,right)*lens.x,dot(view,up)*lens.y,1.001*d-.38,d);
 decal=vec3(0.);
 if(paint.x<0.){
 bool shell=paint.x< -2.5;
 vec2 uv=vec2(-paint.x-(shell?3.:1.),paint.y);
 decal=vec3(((shell?tile:vec2(0.))+(.5+255.*uv)/256.)/vec2(4.,2.),paint.z);
 }
 color=mix(max(paint,vec3(0.)),vec3(.17,.12,.35),smoothstep(28.,175.,d)*.85);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 uniform sampler2D finishMap;
 varying mediump vec3 color;
 varying mediump vec3 at;
 varying mediump vec3 decal;
 void main(){
 vec2 light=abs(fract((at.xz+vec2(0.,11.))/vec2(16.,22.))-.5);
 float pool=1.-smoothstep(.04,.55,length(light));
 // Cut away close columns between the chase camera and the kart.
 if(at.y>0.1&&gl_FragCoord.w>0.149)discard;
 vec3 c=color*(.75+.32*pool);
 if(decal.z>0.)c=texture2D(finishMap,decal.xy).rgb*decal.z*(1.+.27*pool);
 if(at.y<.05){
 float gleam=(1.-smoothstep(.0,.09,light.y))*(1.-smoothstep(.20,.45,light.x));
 c+=vec3(.07,.09,.16)*(pool+.55*gleam);
 }else if(at.y>1.&&at.y<6.){
 c+=vec3(.035,.02,.08)*(1.-pool);
 }
 gl_FragColor=vec4(c,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL link failed')
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const loc=(name:string)=>gl.getUniformLocation(program,name)
 const eye=loc('eye'),forward=loc('forward'),right=loc('right'),up=loc('up'),turn=loc('turn'),origin=loc('origin'),lens=loc('lens'),slope=loc('slope')
 const a=gl.getAttribLocation(program,'point'),b=gl.getAttribLocation(program,'paint')
 gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b)
 const tags=Array.from(canvas.parentElement?.querySelectorAll<HTMLElement>('.kartLabel')||[])
 const buffers:WebGLBuffer[]=[]
 function upload(m:{data:number[],indices?:Uint16Array}){
 const buffer=gl!.createBuffer()!
 buffers.push(buffer)
 gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer)
 gl!.bufferData(gl!.ARRAY_BUFFER,new Float32Array(m.data),gl!.STATIC_DRAW)
 const count=m.data.length/6
 const indexBuffer=m.indices?gl!.createBuffer():null
 if(indexBuffer){
 buffers.push(indexBuffer)
 gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER,indexBuffer)
 gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER,m.indices!,gl!.STATIC_DRAW)
 }
 return (x=0,y=0,z=0,yaw=0,pitch=0)=>{
 gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer)
 gl!.vertexAttribPointer(a,3,gl!.FLOAT,false,24,0);gl!.vertexAttribPointer(b,3,gl!.FLOAT,false,24,12)
 gl!.uniform3f(origin,x,y,z)
 gl!.uniform2f(turn,Math.cos(yaw),Math.sin(yaw))
 gl!.uniform2f(slope,Math.cos(pitch),Math.sin(pitch))
 if(indexBuffer){
 gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER,indexBuffer)
 gl!.drawElements(gl!.TRIANGLES,m.indices!.length,gl!.UNSIGNED_SHORT,0)
 }else gl!.drawArrays(gl!.TRIANGLES,0,count)
 }
 }
 const release=loadPaint(gl),tile=loc('tile')
 const land=upload(indoor()),car=upload(garageModel(true))
 const jet=upload(prop('jet')),shadow=upload(prop('shadow'))
 let last=performance.now(),focus=-1,scale=1,average=17,samples=0,arrived=0,previous:RaceFrame|undefined
 const smooth=skins.map(()=>({d:0,lane:0}))
 function draw(f:RaceFrame,index:number,reverse:boolean,stamp:number){
 const interval=stamp-last
 if(interval>0&&interval<160){
 average+=.08*(interval-average)
 if(++samples>=60){
 // Only change the drawing buffer after sustained frame pressure.
 if(average>25)scale=Math.max(.65,scale-.12)
 else if(average<19)scale=Math.min(1,scale+.06)
 samples=0
 }
 }
 const width=canvas.clientWidth,height=canvas.clientHeight
 const ratio=scale*Math.min(devicePixelRatio,1.6,1550/Math.max(width,height))
 const w=Math.round(width*ratio),h=Math.round(height*ratio)
 if(!w||!h)return
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl!.viewport(0,0,w,h)}
 const amount=focus!==index||f.done?1:1-Math.exp(-Math.max(1,stamp-last)/43)
 focus=index;last=stamp
 if(previous!==f){previous=f;arrived=stamp}
 // Bridge the gaps between network updates, never predict a finish or a long outage.
 const ahead=f.done?0:Math.min(.065,(stamp-arrived)/1000)
 f.players.forEach((k,i)=>{
 const projected=Math.min(finishLine,k.d+k.v*ahead)
 smooth[i].d+=(projected-smooth[i].d)*amount
 smooth[i].lane+=(Math.max(-7.2,Math.min(7.2,k.lane+k.slide*ahead))-smooth[i].lane)*amount
 })
 const k=smooth[index],boosted=f.players[index].boost>f.t
 const here=road(k.d,k.lane),sign=reverse?-1:1
 // Use the centreline tangent, even at full steering lock on hairpins.
 const front=road(k.d+sign*4),rear=road(k.d-sign*3)
 let yaw=Math.atan2(front.z-rear.z,front.x-rear.x),pitch=Math.atan2(-6,15)
 let x=here.x-7.5*Math.cos(yaw),z=here.z-7.5*Math.sin(yaw),y=6.3
 // Before the lights: a low pass across the front row, then a crane shot from behind the grid.
 const cine=!f.done&&f.t<lineup
 if(cine){
 const rows=Math.ceil(skins.length/3),t=f.t,low=t<2.6
 const from=low?road(15-2.4*t,-5+3.6*t):road(-4*rows-13+3*(t-2.6),6.5-2*(t-2.6)),look=low?road(-2*rows,0):road(5,0)
 x=from.x;z=from.z;y=low?1.9+.3*t:7.5-.5*(t-2.6)
 yaw=Math.atan2(look.z-z,look.x-x);pitch=Math.atan2(1.1-y,Math.hypot(look.x-x,look.z-z))
 }
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.sin(pitch),v=Math.cos(pitch)
 gl!.uniform3f(eye,x,y,z);gl!.uniform3f(forward,c*v,u,s*v);gl!.uniform3f(right,-s,0,c);gl!.uniform3f(up,-u*c,v,-u*s)
 const zoom=(boosted?1.38:1.58)*Math.min(1,Math.pow(w/h,.56))
 gl!.uniform2f(lens,zoom*h/w,zoom)
 gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT)
 land()
 const nearby=(d:number)=>Math.abs(((d-k.d+lap*4.5)%lap)-lap/2)<60
 const labels:number[][]=[]
 const labelWidth=Math.min(176,Math.max(88,height*.15))
 smooth.forEach(({d,lane},i)=>{
 const tag=tags[i]
 if(tag)tag.hidden=true
 if(!nearby(d))return
 const q=road(d,lane),r=f.players[i],angle=q.yaw+r.slide*.021
 const tilt=0 // The indoor circuit is level.
 if(cine?(q.x-x)*c+(q.z-z)*s<1:i!==index&&((q.x-x)*c+(q.z-z)*s<6||Math.hypot(here.x-q.x,here.z-q.z)<1.8))return
 const depthAlong=(q.x-x)*c+(q.z-z)*s
 if(!cine&&i!==index&&Math.abs((q.z-z)*c-(q.x-x)*s)>4+(depthAlong*v-y*u)*w/(zoom*h))return
 if(tag){
 const dx=q.x-x,dz=q.z-z,dy=q.y+3.6-y,along=dx*c+dz*s,depth=along*v+dy*u
 if(depth>(cine?2:i===index?4:9)&&depth<(cine?70:42)){
 const left=width/2+height/2*zoom*(dz*c-dx*s)/depth
 const top=height/2-height/2*zoom*(dy*v-along*u)/depth
 if(left>labelWidth/2&&left<width-labelWidth/2&&top>height*.17&&
 !labels.some(([x,y])=>Math.abs(x-left)<labelWidth&&Math.abs(y-top)<Math.max(26,height*.04))){
 labels.push([left,top])
 tag.hidden=false
 tag.style.transform='translate3d('+left+'px,'+top+'px,0)'
 }
 }
 }
 shadow(q.x,q.y,q.z,q.yaw,tilt)
 const paint=1+paintSlot(skins[i])
 gl!.uniform2f(tile,paint%4,Math.floor(paint/4))
 car(q.x,q.y+.04+Math.sin(stamp*.025)*.022,q.z,angle,tilt)
 if(r.boost>f.t)jet(q.x,q.y,q.z,angle,tilt)
 })
 }
 return {draw,dispose(){release();buffers.forEach(buf=>gl.deleteBuffer(buf));gl.deleteProgram(program)}}
}
