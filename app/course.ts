// Coordinates in the single 1200 × 640 shared course.
export const gates=[[365,536],[834,320],[488,104],[942,104]]
export const pads=[[646,536],[554,320],[315,104]]
export const bumpers=[[924,536],[334,320],[718,104]]
export const posts=[[1080,320],[120,104]]
export const runners=['Pip','Coco','Mochi','Sprout','Fizz','Panda','Sunny','Nova']
export const paints=['#ff607f','#32d9c3','#b48aff','#93d641','#4baaff','#ff9f4a','#ffe04c','#f769ca']
export const bumperY=(i:number,t:number)=>bumpers[i][1]+Math.sin(t*2.6+i*2)*54
export type Body={x:number,y:number,z:number,dx:number,dy:number,side:number,cp:number,boost:number,stun:number,jump:number,hit:number,progress:number}
export type Frame={t:number,players:Body[],winner:number,done:boolean}
export function spawn(i:number):Body{
 return {x:78+Math.floor(i/5)*37,y:536+(i%5-2)*24,z:0,dx:0,dy:0,side:1,cp:0,boost:0,stun:0,jump:-1,hit:-1,progress:0}
}
export function step(b:Body,x:number,y:number,jump:boolean,t:number,dt:number){
 if(t<b.stun)return
 if(jump&&b.z===0&&t-b.jump>.64)b.jump=t
 const phase=(t-b.jump)/.62
 b.z=phase>=0&&phase<1?64*4*phase*(1-phase):0
 const norm=Math.max(1,Math.hypot(x,y)),speed=b.boost>t?355:205
 b.dx+=(speed*x/norm-b.dx)*Math.min(1,dt*18)
 b.dy+=(speed*y/norm-b.dy)*Math.min(1,dt*18)
 if(Math.abs(b.dx)>15)b.side=Math.sign(b.dx)
 const clip=(a:number,l:number,h:number)=>Math.min(h,Math.max(l,a))
 const lane=(a:number,c:number)=>a>=48&&a<=1152&&c>=43&&c<=597&&(
 Math.abs(c-536)<=61||Math.abs(c-320)<=61||Math.abs(c-104)<=61||a>=1016&&c>=320||a<=184&&c<=320)
 const nx=clip(b.x+b.dx*dt,48,1152),ny=clip(b.y+b.dy*dt,43,597)
 if(lane(nx,b.y))b.x=nx
 if(lane(b.x,ny))b.y=ny
 for(const [gx,gy] of gates){
 if(Math.abs(b.y-gy)<76&&Math.abs(b.x-gx)<18&&b.z<19){
 b.x=gx+(b.x<gx?-18:18);b.dx=0
 }
 }
 for(const [px,py] of pads)if(Math.abs(b.x-px)<33&&Math.abs(b.y-py)<42&&b.z<10)b.boost=t+.7
 if(b.z<28&&bumpers.some(([bx],i)=>Math.hypot(b.x-bx,b.y-bumperY(i,t))<39)){
 b.hit=t;b.stun=t+.36;b.boost=0;b.dx=b.dy=0
 b.x+=b.y>200&&b.y<434?78:-78
 }
 if(!b.cp&&b.x>1000&&b.y<377)b.cp=1
 if(b.cp===1&&b.x<200&&b.y<163)b.cp=2
 b.progress=b.cp===0?clip((b.x-80)/1050,0,.99):b.cp===1?1+clip((1100-b.x)/1050,0,.99):2+clip((b.x-90)/989,0,1)
 return b.cp===2&&b.x>=1078
}
