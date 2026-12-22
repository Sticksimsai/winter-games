// Shared by the phone preview and the authoritative game loop.
export const pullGoal=45
export function beat(ms){
 const fast=ms>=13800
 const period=fast?850:1150
 const index=fast?12+Math.floor((ms-13800)/period):Math.floor(ms/period)
 const position=(fast?ms-13800:ms)%period/period
 const center=[.5,.65,.4,.6,.36,.54,.68][index%7]
 const distance=Math.abs(center-position)
 return {index,position,center,points:distance<.085?5:distance<.21?2:0}
}
export function target(seed,turn){
 const mix=n=>{let x=Math.imul(seed+n+1,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0}
 const count=turn<10?2:turn<25?3:4
 return {count,slot:mix(turn)%count,rotate:turn<25?0:1+Math.floor((turn-25)/5)%3}
}
export function move(kind,seed,r,input){
 if(kind==='bash'){
  const b=beat(input.ms)
  if(b.index<=r.beat)return
  r.beat=b.index
  r.delta=b.points
 }else{
  const hit=input.key===target(seed,r.seq).slot
  r.delta=hit?((r.chain+1)%5===0?5:2):-3
 }
 r.chain=r.delta>0?r.chain+1:0
 r.best=Math.max(r.best,r.chain)
 r.n=Math.max(0,Math.min(kind==='race'?100:Infinity,r.n+r.delta))
 r.seq++
 r.at=input.ms
}
