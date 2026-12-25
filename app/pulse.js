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
export function pull(r,input){
 const b=beat(input.ms)
 if(b.index<=r.beat)return
 r.beat=b.index
 r.delta=b.points
 r.chain=r.delta>0?r.chain+1:0
 r.best=Math.max(r.best,r.chain)
 r.n+=r.delta
 r.seq++
 r.at=input.ms
}
