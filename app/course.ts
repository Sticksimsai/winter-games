// Distances and hit areas are shared by the TV renderer and the Render simulation.
export const rows=[782,609,436,263,90]
export const left=110,right=1690,pitch=173
export const gates=[[395,782],[1280,782],[1050,609],[650,436],[1460,436],[1340,263],[420,263],[890,90],[1510,90]]
export const pads=[[590,782],[1500,609],[420,609],[300,436],[1120,436],[1070,263],[510,90],[1280,90]]
export const bumpers=[[965,782],[715,609],[925,436],[755,263],[330,90],[1110,90]]
export const sweepers=[[1370,609],[440,436],[1540,263],[675,90]]
export const posts=rows.slice(1).map((y,i)=>[i%2?left:right,y])
export const runners=['Pip','Coco','Mochi','Sprout','Fizz','Panda','Sunny','Nova']
export const paints=['#ff607f','#32d9c3','#b48aff','#93d641','#4baaff','#ff9f4a','#ffe04c','#f769ca']
export const bumperY=(i:number,t:number)=>bumpers[i][1]+Math.sin(t*2.6+i*2)*47
export const rotation=(i:number,t:number)=>t*(i%2?-2:2.35)+i
export type Body={x:number,y:number,z:number,dx:number,dy:number,side:number,cp:number,boost:number,stun:number,jump:number,hit:number,progress:number,charged:number}
export type Frame={t:number,players:Body[],winner:number,done:boolean}
export function spawn(i:number):Body{
 return {x:left,y:rows[0]+(i%5-2)*24,z:0,dx:0,dy:0,side:1,cp:0,boost:0,stun:0,jump:-1,hit:-1,progress:0,charged:0}
}
const clip=(a:number,l:number,h:number)=>Math.min(h,Math.max(l,a))
const width=right-left
export function progress(x:number,y:number){
 // Project onto the nearest horizontal stretch or turn, including when reversing.
 const i=clip(Math.round((rows[0]-y)/pitch),0,4)
 const inTurn=x>=right-53||x<=left+53
 let distance=i*(width+pitch)+clip(i%2?right-x:x-left,0,width)
 if(inTurn){
 const corner=x>=right-53?(y>rows[2]?0:2):(y>rows[2]?1:3)
 if(y<=rows[corner]&&y>=rows[corner+1]){
 const across=Math.max(0,x>=right-53?right-x:x-left)
 const rise=rows[corner]-y
 distance=corner*(width+pitch)+width+rise+across*(2*rise/pitch-1)
 }
 }
 return clip(100*distance/(5*width+4*pitch),0,100)
}
function lane(x:number,y:number){
 if(rows.some(r=>Math.abs(y-r)<=54))return true
 return posts.some(([px,py])=>Math.abs(x-px)<=53&&y>=py&&y<=py+pitch)
}
export function step(b:Body,x:number,y:number,jump:boolean,t:number,dt:number,dash=false){
 if(t<b.stun)return
 if(dash&&t>=b.charged){b.boost=t+.82;b.charged=t+4}
 if(jump&&t-b.jump>=.64)b.jump=t
 const phase=(t-b.jump)/.62
 b.z=phase>=0&&phase<1?64*4*phase*(1-phase):0
 const norm=Math.max(1,Math.hypot(x,y)),speed=b.boost>t?425:245
 b.dx+=(speed*x/norm-b.dx)*Math.min(1,dt*19)
 b.dy+=(speed*y/norm-b.dy)*Math.min(1,dt*19)
 if(Math.abs(b.dx)>15)b.side=Math.sign(b.dx)
 const nx=clip(b.x+b.dx*dt,left-53,right+53),ny=clip(b.y+b.dy*dt,rows[4]-54,rows[0]+54)
 if(lane(nx,b.y))b.x=nx
 if(lane(b.x,ny))b.y=ny
 for(const [gx,gy] of gates){
 if(Math.abs(b.y-gy)<=54&&Math.abs(b.x-gx)<18&&b.z<19){
 b.x=gx+(b.x<gx?-18:18);b.dx=0
 }
 }
 for(const [px,py] of pads)if(Math.abs(b.x-px)<33&&Math.abs(b.y-py)<42&&b.z<10)b.boost=Math.max(b.boost,t+.55)
 const hit=b.z<28&&bumpers.some(([bx],i)=>Math.hypot(b.x-bx,b.y-bumperY(i,t))<42)
 const spun=b.z<23&&sweepers.some(([sx,sy],i)=>{
 const a=rotation(i,t),dx=b.x-sx,dy=b.y-sy
 const d=clip(dx*Math.cos(a)+dy*Math.sin(a),-58,58)
 return Math.hypot(dx-d*Math.cos(a),dy-d*Math.sin(a))<25
 })
 if(hit||spun){
 b.hit=t;b.stun=t+.32;b.boost=0;b.dx=b.dy=b.z=0;b.jump=-1
 b.x+=Math.round((rows[0]-b.y)/pitch)%2?94:-94
 }
 b.cp=clip(Math.round((rows[0]-b.y)/pitch),0,4)
 b.progress=progress(b.x,b.y)
 return b.cp===4&&b.x>=right
}
