import {path} from './miks.js'
// The race opens on the grid: a line-up, three lights, then lights out.
export const lap=800,laps=3,finishLine=laps*lap,lineup=5,grid=8
const n=path.length
const headings=path.map((_,i)=>{
 const a=path[(i+n-1)%n],b=path[(i+1)%n]
 return Math.atan2(b[1]-a[1],b[0]-a[0])
})
function angle(a:number){return Math.atan2(Math.sin(a),Math.cos(a))}
// Keep the innermost lane moving forward around tight turns. Taper the
// approach so the usable width never jumps at a barrier or a sharp apex.
const limits=path.map((point,i)=>{
 const j=(i+1)%n,k=(i+n-1)%n
 const curve=Math.max(Math.abs(angle(headings[j]-headings[i])),Math.abs(angle(headings[i]-headings[k])))
 return Math.min(point[2]*.9,1.15/Math.max(.001,curve))
})
const widths=limits.map((limit,i)=>{
 for(let j=-10;j<=10;j++)limit=Math.min(limit,limits[(i+j+n)%n]+Math.abs(j)*.48)
 return limit
})
export function road(d:number,lane=0){
 const u=((d%lap+lap)%lap)*n/lap,i=Math.floor(u)%n,j=(i+1)%n,f=u-Math.floor(u)
 const a=path[i],b=path[j],yaw=headings[i]+angle(headings[j]-headings[i])*f
 const width=widths[i]+(widths[j]-widths[i])*f
 const offset=width*Math.min(1,Math.max(-1,lane/7.2))
 return {x:a[0]+(b[0]-a[0])*f-Math.sin(yaw)*offset,y:0,z:a[1]+(b[1]-a[1])*f+Math.cos(yaw)*offset,yaw,width}
}
// Eight flame pads a lap, each on the straightest stretch of its eighth.
export const pads=Array.from({length:8},(_,j)=>{
 let best=0,score=9
 for(let i=Math.ceil((j+.2)*n/8);i<(j+.9)*n/8;i++){
 const bend=Math.abs(angle(headings[(i+5)%n]-headings[(i+n-5)%n]))
 if(bend<score){score=bend;best=i}
 }
 return {d:best*lap/n,lane:[-3.6,3.6,0,3.6,-3.6,0,3.6,-3.6][j]}
})
export function kartStart(i:number){
 return {d:-4*Math.floor(i/3),lane:(i%3-1)*4,v:0,slide:0,draft:false,boost:0}
}
export type Kart=ReturnType<typeof kartStart>
export type RaceFrame={players:Kart[],winner:number,t:number,done:boolean}
export function drive(k:Kart,x:number,y:number,gas:boolean,t:number,dt:number,active:boolean){
 // Drive over a flame pad for a burst of speed.
 if(active&&k.v>6&&k.d>0){
 const at=k.d%lap
 for(const p of pads){
 const gap=Math.abs(at-p.d)
 if(Math.min(gap,lap-gap)<3&&Math.abs(k.lane-p.lane)<2.5){k.boost=t+1.8;break}
 }
 }
 // Assisted steering follows the bend. Cutting inside saves distance.
 const i=Math.floor(((k.d%lap+lap)%lap)*n/lap)%n
 const bend=Math.max(-1,Math.min(1,angle(headings[(i+3)%n]-headings[(i+n-3)%n])))
 const line=1+bend*k.lane*.021
 // No gas, no go: lifting off coasts, pulling back brakes.
 const brake=!active||y>.55
 const speed=brake?0:(k.boost>t?44:gas?k.draft?31:27:0)*line
 k.v+=Math.min(1,dt*(brake?6:speed?3:1.1))*(speed-k.v)
 k.slide+=Math.min(1,dt*14)*((active?x*13:0)-k.slide)
 k.lane+=k.slide*dt*Math.min(1,k.v/8)
 if(Math.abs(k.lane)>7.2){
 k.lane=Math.sign(k.lane)*7.2;k.v*=Math.exp(-dt*1.5);k.slide=0
 }
 k.d=Math.min(finishLine,k.d+dt*k.v)
 return k.d>=finishLine
}
export function slipstream(players:Kart[]){
 for(const k of players)k.draft=players.some(other=>other.d-k.d>1.7&&other.d-k.d<16&&other.v>12&&Math.abs(k.lane-other.lane)<1.55)
}
