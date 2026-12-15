// Distances and hit areas are shared by the TV renderer and the Render simulation.
export const rows=[782,609,436,263]
export const left=110,right=1690,pitch=173
export const gates=[[395,782],[1280,782],[1050,609],[650,436],[1460,436],[1340,263],[420,263]]
export const pads=[[590,782],[1500,609],[420,609],[300,436],[1120,436],[1070,263]]
export const bumpers=[[965,782],[715,609],[925,436],[755,263]]
export const sweepers=[[1370,609],[440,436],[1540,263]]
export const posts=rows.slice(1).map((y,i)=>[i%2?left:right,y])
export const runners=['Pip','Coco','Mochi','Sprout','Fizz','Panda','Sunny','Nova']
export const paints=['#ff607f','#32d9c3','#b48aff','#93d641','#4baaff','#ff9f4a','#ffe04c','#f769ca']
export const bumperY=(i:number,t:number,y=bumpers[i][1])=>y+Math.sin(t*2.6+i*2)*47
export const rotation=(i:number,t:number)=>t*(i%2?-2:2.35)+i
export type Body={x:number,y:number,z:number,dx:number,dy:number,side:number,cp:number,boost:number,stun:number,jump:number,hit:number,progress:number,charged:number}
export type Frame={t:number,players:Body[],winner:number,done:boolean}
export function spawn(i:number):Body{
 return {x:left,y:rows[0]+(i%5-2)*24,z:0,dx:0,dy:0,side:1,cp:0,boost:0,stun:0,jump:-1,hit:-1,progress:0,charged:0}
}
const clip=(a:number,l:number,h:number)=>Math.min(h,Math.max(l,a))
export const tracks=[
 {name:'Sunset City',turns:[1690,110,1690],sky:['#6857da','#ff96bf','#ffc881'],road:['#0465b9','#178ed1','#5851bc'],rail:'#ffb324'},
 {name:'Polar Pass',turns:[1420,310,1690],sky:['#172463','#147eae','#93fffa'],road:['#5083cc','#2e60ad','#294992'],rail:'#57ffee'},
 {name:'Jungle Rush',turns:[1690,430,1470],sky:['#f78263','#ffd768','#00b798'],road:['#008a77','#047165','#064864'],rail:'#d3ff61'},
 {name:'Neon Orbit',turns:[1540,110,1290],sky:['#090728','#381b68','#6e2fb5'],road:['#632aa8','#361370','#2431a3'],rail:'#ff65ce'}
].map((theme,id)=>{
 const ends=[left,...theme.turns,left]
 const spans=rows.map((_,i)=>[Math.min(ends[i],ends[i+1]),Math.max(ends[i],ends[i+1])])
 const starts=[0]
 for(const [a,b] of spans)starts.push(starts.at(-1)!+b-a+pitch)
 const corners=theme.turns.map((x,i)=>[x,rows[i+1]])
 function place(list:number[][]){
 return list.map(([x,y])=>{
 const i=(rows.indexOf(y)+id)%4,[a,b]=spans[i]
 // Leave room to land between the Neon Orbit sweeper and hurdle.
 const u=((id===3&&x===650?755:x)-left)/(right-left)
 return [Math.round(a+(b-a)*(id%2?1-u:u)),rows[i]]
 })
 }
 return {...theme,id,spans,starts,length:starts[4]-pitch,posts:corners,
 route:'M'+left+' '+rows[0]+rows.map((y,i)=>(i?'V'+y:'')+'H'+ends[i+1]).join(''),
 gates:place(gates),pads:place(pads),bumpers:place(bumpers),sweepers:place(sweepers)}
})
export type TrackMap=typeof tracks[number]
export function progress(x:number,y:number,map=tracks[0]){
 const i=clip(Math.round((rows[0]-y)/pitch),0,3)
 const [a,b]=map.spans[i]
 let distance=map.starts[i]+clip(i%2?b-x:x-a,0,b-a)
 for(let j=0;j<map.posts.length;j++){
 const [px,py]=map.posts[j]
 if(Math.abs(x-px)>53||y<py||y>py+pitch)continue
 const across=Math.max(0,j%2?x-px:px-x)
 const rise=py+pitch-y
 distance=map.starts[j+1]-pitch+rise+across*(2*rise/pitch-1)
 }
 return clip(100*distance/map.length,0,100)
}
function lane(x:number,y:number,map:TrackMap){
 if(rows.some((r,i)=>Math.abs(y-r)<=54&&x>=map.spans[i][0]-53&&x<=map.spans[i][1]+53))return true
 return map.posts.some(([px,py])=>Math.abs(x-px)<=53&&y>=py&&y<=py+pitch)
}
export function step(b:Body,x:number,y:number,jump:boolean,t:number,dt:number,dash=false,map=tracks[0]){
 const {gates,bumpers,pads,sweepers}=map
 if(t<b.stun)return
 if(dash&&t>=b.charged){b.boost=t+.82;b.charged=t+4}
 if(jump&&t-b.jump>=.64)b.jump=t
 const phase=(t-b.jump)/.62
 b.z=phase>=0&&phase<1?64*4*phase*(1-phase):0
 const norm=Math.max(1,Math.hypot(x,y)),speed=b.boost>t?425:245
 // Apply the latest stick vector directly, including reversals and release.
 b.dx=speed*x/norm
 b.dy=speed*y/norm
 if(Math.abs(b.dx)>35)b.side=Math.sign(b.dx)
 const nx=clip(b.x+b.dx*dt,left-53,right+53),ny=clip(b.y+b.dy*dt,rows[3]-54,rows[0]+54)
 if(lane(nx,b.y,map))b.x=nx
 else b.dx=0
 if(lane(b.x,ny,map))b.y=ny
 else if(Math.abs(y)>.5&&Math.abs(x)<.3){
 // A thumb pushing straight up just outside a corner should slide into its opening.
 const turn=map.posts.find(([px,py])=>Math.abs(b.x-px)<=76&&ny>=py&&ny<=py+pitch)
 if(turn)b.x+=clip(turn[0]-b.x,-speed*dt,speed*dt)
 }
 for(const [gx,gy] of gates){
 if(Math.abs(b.y-gy)<=54&&Math.abs(b.x-gx)<18&&b.z<19){
 b.x=gx+(b.x<gx?-18:18);b.dx=0
 }
 }
 for(const [px,py] of pads)if(Math.abs(b.x-px)<33&&Math.abs(b.y-py)<42&&b.z<10)b.boost=Math.max(b.boost,t+.55)
 const hit=b.z<28&&bumpers.some(([bx,by],i)=>Math.hypot(b.x-bx,b.y-bumperY(i,t,by))<42)
 const spun=b.z<23&&sweepers.some(([sx,sy],i)=>{
 const a=rotation(i,t),dx=b.x-sx,dy=b.y-sy
 const d=clip(dx*Math.cos(a)+dy*Math.sin(a),-58,58)
 return Math.hypot(dx-d*Math.cos(a),dy-d*Math.sin(a))<25
 })
 if(hit||spun){
 b.hit=t;b.stun=t+.32;b.boost=0;b.dx=b.dy=b.z=0;b.jump=-1
 const knock=b.x+(Math.round((rows[0]-b.y)/pitch)%2?94:-94)
 if(lane(knock,b.y,map))b.x=knock
 }
 b.cp=clip(Math.round((rows[0]-b.y)/pitch),0,3)
 b.progress=progress(b.x,b.y,map)
 return b.cp===3&&b.x<=left
}
