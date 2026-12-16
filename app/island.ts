import {architecture,barriers,template,faces,tyres,extra} from './miks.js'
import {road,lap,type RaceFrame} from './kart'
import {paints} from './course'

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
 quad(edge(d,a,.022),edge(end,b,.022),edge(end,b-side*.21,.022),edge(d,a-side*.21,.022),i%8<4?cyan:'#af8eff')
 }
 if(i%7===0)band(d,end,-.1,.1,.03,'#a2a0b6')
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
function car(n:number){
 const m=mesh(),{box,cone,orb}=m,c=paints[n]
 box(0,.5,0,2.65,.45,1.7,dark)
 box(0,.82,0,2.52,.5,1.83,c)
 box(1.1,.86,0,.68,.45,1.69,c)
 box(1.2,1.1,0,.5,.05,.45,cream)
 box(-1.35,.67,0,.12,.28,1.82,dark)
 for(const s of [-1,1]){
 for(const x of [-.91,.91]){
 orb(x,.48,s*.99,.5,.49,.35,'#26253b',8)
 orb(x,.48,s*1.28,.31,.31,.07,gold,8)
 orb(x,.48,s*1.34,.16,.16,.05,dark,8)
 }
 box(-1.01,1.14,s*.68,.16,.63,.14,dark)
 box(-1.43,.84,s*.62,.1,.2,.41,'#ff493f')
 box(1.46,.88,s*.52,.07,.22,.38,cream)
 box(.26,1.34,s*.53,.93,.23,.23,c)
 orb(.6,1.36,s*.51,.22,.22,.22,cream,6)
 }
 box(-1.16,1.44,0,.46,.18,2.44,c)
 box(-1.17,1.56,0,.14,.06,2.34,cream)
 orb(-.15,1.43,0,.5,.57,.54,dark)
 orb(-.23,2.16,0,.76,.74,.84,c)
 orb(.35,2.12,0,.28,.5,.7,n===4?dark:cream)
 for(const s of [-1,1]){
 if(n===0||n===7)cone(-.24,2.55,s*.5,.35,.65,.02,c,5)
 if(n===1||n===5||n===2)orb(-.26,2.78,s*.5,.22,n===2?.64:.29,.25,n===5?dark:c,8)
 if(n===3)orb(-.22,2.98,s*.28,.16,.14,.35,'#55e677',6)
 if(n===6)cone(-.3,2.64,s*.4,.22,.5,.02,'#ff7026',5)
 orb(.6,2.17,s*.27,.06,.15,.087,n===4?'#54fffa':dark,6)
 orb(.646,2.23,s*.28,.03,.04,.04,cream,5)
 orb(-.24,2.09,s*.78,.22,.26,.085,dark,8)
 orb(-.24,2.09,s*.84,.16,.17,.05,gold,7)
 }
 orb(.65,2.03,0,.05,.045,.095,n===6?gold:dark,6)
 if(n===4){box(-.22,3,0,.075,.46,.075,dark);orb(-.22,3.26,0,.16,.16,.16,gold)}
 if(n===6)cone(-.2,2.71,0,.3,.64,0,'#ff7026')
 box(-.98,2.16,0,.05,.25,.44,cream)
 for(const side of [-1,1]){
 box(-1.43,.53,side*.6,.31,.24,.31,'#161733')
 box(-1.6,.53,side*.6,.04,.12,.18,'#ff973e')
 }
 box(-1.399,1.45,0,.03,.105,1.44,cream)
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
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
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
 uniform vec2 turn,lens,slope;
 varying mediump vec3 color;
 varying mediump vec3 at;
 void main(){
 vec2 xy=mat2(slope.x,slope.y,-slope.y,slope.x)*point.xy;
 vec2 xz=mat2(turn.x,turn.y,-turn.y,turn.x)*vec2(xy.x,point.z);
 vec3 view=origin+vec3(xz.x,xy.y,xz.y)-eye;
 at=view+eye;
 float d=dot(view,forward);
 gl_Position=vec4(dot(view,right)*lens.x,dot(view,up)*lens.y,1.001*d-.38,d);
 color=mix(paint,vec3(.17,.12,.35),smoothstep(28.,175.,d)*.85);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying mediump vec3 color;
 varying mediump vec3 at;
 void main(){
 vec2 light=abs(fract((at.xz+vec2(0.,11.))/vec2(16.,22.))-.5);
 float pool=1.-smoothstep(.04,.55,length(light));
 // Cut away close columns between the chase camera and the kart.
 if(at.y>0.1&&gl_FragCoord.w>0.149)discard;
 vec3 c=color*(.75+.32*pool);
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
 function upload(m:ReturnType<typeof mesh>){
 const buffer=gl!.createBuffer()!
 buffers.push(buffer)
 gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer)
 gl!.bufferData(gl!.ARRAY_BUFFER,new Float32Array(m.data),gl!.STATIC_DRAW)
 const count=m.data.length/6
 return (x=0,y=0,z=0,yaw=0,pitch=0)=>{
 gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer)
 gl!.vertexAttribPointer(a,3,gl!.FLOAT,false,24,0);gl!.vertexAttribPointer(b,3,gl!.FLOAT,false,24,12)
 gl!.uniform3f(origin,x,y,z)
 gl!.uniform2f(turn,Math.cos(yaw),Math.sin(yaw))
 gl!.uniform2f(slope,Math.cos(pitch),Math.sin(pitch))
 gl!.drawArrays(gl!.TRIANGLES,0,count)
 }
 }
 const land=upload(indoor()),cars=paints.map((_,i)=>upload(car(i)))
 const jet=upload(prop('jet')),shadow=upload(prop('shadow'))
 let last=performance.now(),focus=-1
 const smooth=skins.map(()=>({d:0,lane:0}))
 function draw(f:RaceFrame,index:number,reverse:boolean,stamp:number){
 const ratio=Math.min(devicePixelRatio,1.6,1550/Math.max(canvas.clientWidth,canvas.clientHeight))
 const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
 if(!w||!h)return
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl!.viewport(0,0,w,h)}
 const amount=focus!==index||f.done?1:1-Math.exp(-Math.max(1,stamp-last)/43)
 focus=index;last=stamp
 f.players.forEach((k,i)=>{
 smooth[i].d+=(k.d-smooth[i].d)*amount;smooth[i].lane+=(k.lane-smooth[i].lane)*amount
 })
 const k=smooth[index],boosted=f.players[index].boost>f.t
 const here=road(k.d,k.lane),sign=reverse?-1:1
 // Use the centreline tangent, even at full steering lock on hairpins.
 const front=road(k.d+sign*4),rear=road(k.d-sign*3)
 const yaw=Math.atan2(front.z-rear.z,front.x-rear.x),c=Math.cos(yaw),s=Math.sin(yaw)
 const x=here.x-7.5*c,z=here.z-7.5*s,y=6.3
 const pitch=Math.atan2(-6,15),u=Math.sin(pitch),v=Math.cos(pitch)
 gl!.uniform3f(eye,x,y,z);gl!.uniform3f(forward,c*v,u,s*v);gl!.uniform3f(right,-s,0,c);gl!.uniform3f(up,-u*c,v,-u*s)
 const zoom=(boosted?1.38:1.58)*Math.min(1,Math.pow(w/h,.56))
 gl!.uniform2f(lens,zoom*h/w,zoom)
 gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT)
 land()
 const nearby=(d:number)=>Math.abs(((d-k.d+lap*4.5)%lap)-lap/2)<60
 const labels:number[][]=[]
 const width=canvas.clientWidth,height=canvas.clientHeight
 const labelWidth=Math.min(176,Math.max(88,height*.15))
 smooth.forEach(({d,lane},i)=>{
 const tag=tags[i]
 if(tag)tag.hidden=true
 if(!nearby(d))return
 const q=road(d,lane),r=f.players[i],angle=q.yaw+r.slide*.021
 const tilt=Math.atan((road(d+1).y-road(d-1).y)*.5)
 if(i!==index&&((q.x-x)*c+(q.z-z)*s<6||Math.hypot(here.x-q.x,here.z-q.z)<1.8))return
 if(tag&&i!==index){
 const dx=q.x-x,dz=q.z-z,dy=q.y+3.6-y,along=dx*c+dz*s,depth=along*v+dy*u
 if(depth>9&&depth<42){
 const left=width/2+height/2*zoom*(dz*c-dx*s)/depth
 const top=height/2-height/2*zoom*(dy*v-along*u)/depth
 if(left>labelWidth/2&&left<width-labelWidth/2&&top>height*.17&&
 !labels.some(([x,y])=>Math.abs(x-left)<labelWidth&&Math.abs(y-top)<Math.max(26,height*.04))){
 labels.push([left,top])
 tag.hidden=false
 tag.style.left=left+'px';tag.style.top=top+'px'
 }
 }
 }
 shadow(q.x,q.y,q.z,q.yaw,tilt)
 cars[skins[i]](q.x,q.y+.04+Math.sin(stamp*.025)*.022,q.z,angle,tilt)
 if(r.boost>f.t)jet(q.x,q.y,q.z,angle,tilt)
 })
 }
 return {draw,dispose(){buffers.forEach(buf=>gl.deleteBuffer(buf));gl.deleteProgram(program)}}
}
