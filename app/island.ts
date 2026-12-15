import {road,items,lap,type RaceFrame} from './kart'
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
function island(){
 const m=mesh(),{cone,box,quad,tri,orb}=m
 box(0,-3,0,1200,1,1200,'#17c8cf')
 for(let i=0;i<400;i++){
 const d=i*2,a=road(d),b=road(d+2)
 const at=(p:typeof a,l:number,h:number):V=>[p.x-l*Math.sin(p.yaw),p.y+h,p.z+l*Math.cos(p.yaw)]
 function strip(l:number,r:number,h:number,k:number,c:string){quad(at(a,l,h),at(b,l,h),at(b,r,k),at(a,r,k),c)}
 strip(-8,8,0,0,i%2?'#666482':'#686782')
 for(const side of [-1,1]){
 strip(side*8,side*9,0,.08,i%2?red:cream)
 strip(side*9,side*20,.08,-.4,'#80d65b')
 strip(side*20,side*23,-.4,-1.2,'#ffda86')
 strip(side*23,side*24,-1.2,-12,'#cd7d51')
 strip(side*9,side*9,0,.73,i%6<3?blue:'#fec73d')
 strip(side*9,side*9.6,.73,.73,cream)
 strip(side*7.65,side*7.85,.02,.02,cream)
 if(i%5===0)strip(side*2.8,side*2.96,.026,.026,'#ddd8da')
 }
 if(i<2)for(let j=-4;j<4;j++)strip(2*j,2*j+2,.04,.04,(j+i)%2?cream:dark)
 if(i%6===0){
 const {x,y,z}=road(d,(i%12?1:-1)*(12+i%7))
 const h=4+i%5
 cone(x,y-.7,z,.53,h,.32,'#ad5b37',7)
 for(let k=0;k<7;k++){
 const leaf=(r:number,t:number,H:number):V=>[x+r*Math.cos(t),y+h+H,z+r*Math.sin(t)]
 const t=k*tau/7+i
 const l=leaf(2,t-.46,.6),r=leaf(2,t+.46,.6),tip=leaf(4.1,t,-.42),root=leaf(0,t,-.5)
 tri(root,l,r,'#7bd939');tri(tip,l,r,k%2?'#14af68':'#4ecd43')
 }
 cone(x,y+h-.8,z,.7,.55,.8,'#ff9231')
 }else if(i%7===0){
 const {x,y,z}=road(d,15)
 box(x,y+2,z,4,5,5,cream)
 cone(x,y+4.5,z,4.4,2.9,.4,i%3?red:blue,4)
 for(let j=-1;j<2;j+=2){box(x+j*2,y+2,z,.1,1.7,1.3,blue);box(x,y+2,z+j*2.5,1.3,1.7,.1,blue)}
 }
 }
 for(let i=0;i<28;i++){
 const a=i*tau/28,x=253*Math.cos(a),z=230*Math.sin(a),h=12+17*(1+Math.sin(i*43))
 cone(x,-5,z,62,h,16,i%2?'#57bc96':'#3eafb8')
 cone(x,h-5,z,16,5,8,'#a9db76')
 for(let j=-1;j<=1;j++)orb(x+14*j,h+20,z,17,j?6:10,8,cream,7)
 }
 for(let i=0;i<7;i++){
 const x=49*Math.cos(i),z=36*Math.sin(i)
 cone(x,-4,z,29,18+i*1.2,9,'#44bd79');cone(x,14+i*1.2,z,9,4,4,'#9cdc43')
 }
 for(const d of [75,360,565]){
 const {x,y,z}=road(d,18)
 for(let i=0;i<6;i++)cone(x,y-1+4*i,z,4.8-i*.44,4,4.36-i*.44,i%2?cream:red)
 cone(x,y+23,z,3,1,3.3,dark);cone(x,y+24,z,2.3,3,2.3,gold)
 cone(x,y+27,z,3.6,3,0,red)
 }
 const {x,y,z}=road(0)
 for(const side of [-1,1])box(x,y+4,z+side*9,.9,10,.9,blue)
 box(x,y+8,z,1,2.7,19,dark)
 for(let i=-9;i<9;i++)for(let j=0;j<2;j++)if((i+j)%2)box(x,y+7.5+j,z+i+.5,1.05,1,1,cream)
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
 if(kind==='gem'){cone(0,0,0,.04,.92,.86,'#00baff',6);cone(0,.92,0,.86,.8,.08,'#77ffff',6)}
 if(kind==='cone'){
 box(0,.1,0,1.6,.2,1.6,dark)
 for(let i=0;i<4;i++)cone(0,.18+i*.48,0,.76-i*.16,.48,.6-i*.16,i%2?cream:'#ff5616')
 }
 if(kind==='pad'){
 box(0,.08,0,6,.09,4.6,'#ffae13')
 for(const x of [-2.6,-.6,1.4])for(const s of [-2,2])quad([x,.15,s],[x+1,.15,s],[x+2,.15,0],[x+1,.15,0],cream)
 }
 if(kind==='shadow')cone(0,.02,0,1.56,.01,1.56,'#403e60')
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
 varying vec3 color;
 void main(){
 vec2 xy=mat2(slope.x,slope.y,-slope.y,slope.x)*point.xy;
 vec2 xz=mat2(turn.x,turn.y,-turn.y,turn.x)*vec2(xy.x,point.z);
 vec3 view=origin+vec3(xz.x,xy.y,xz.y)-eye;
 float d=dot(view,forward);
 gl_Position=vec4(dot(view,right)*lens.x,dot(view,up)*lens.y,1.001*d-.38,d);
 color=mix(paint,vec3(1.,.89,.74),smoothstep(42.,345.,d)*.91);
 }`)
 shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}')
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
 const land=upload(island()),cars=paints.map((_,i)=>upload(car(i)))
 const gem=upload(prop('gem')),pad=upload(prop('pad')),cone=upload(prop('cone')),jet=upload(prop('jet')),shadow=upload(prop('shadow'))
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
 const look=road(k.d+sign*7,k.lane*.78)
 const heading=here.yaw+(reverse?Math.PI:0)
 const x=here.x-7*Math.cos(heading),z=here.z-7*Math.sin(heading),y=here.y+5.2+(road(k.d-sign*6).y-here.y)*.6
 const yaw=Math.atan2(look.z-z,look.x-x),c=Math.cos(yaw),s=Math.sin(yaw)
 const pitch=Math.atan2(look.y+.44-y,Math.hypot(look.z-z,look.x-x)),u=Math.sin(pitch),v=Math.cos(pitch)
 gl!.uniform3f(eye,x,y,z);gl!.uniform3f(forward,c*v,u,s*v);gl!.uniform3f(right,-s,0,c);gl!.uniform3f(up,-u*c,v,-u*s)
 const zoom=(boosted?1.38:1.58)*Math.min(1,Math.pow(w/h,.56))
 gl!.uniform2f(lens,zoom*h/w,zoom)
 gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT)
 land()
 const nearby=(d:number)=>Math.abs(((d-k.d+lap*4.5)%lap)-lap/2)<180
 for(const item of items){
 if(!nearby(item.d))continue
 const q=road(item.d,item.lane)
 if(item.kind==='gem')gem(q.x,q.y+.58+.21*Math.sin(stamp/220),q.z,stamp/370)
 else (item.kind==='cone'?cone:pad)(q.x,q.y,q.z,q.yaw)
 }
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
