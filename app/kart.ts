// The road ribbon doubles as a curvilinear coordinate system for the simulation.
export const lap=800,finishLine=2*lap
export function road(d:number,lane=0){
 const a=d*Math.PI*2/lap
 const x=145*Math.sin(a)+17*Math.sin(3*a),z=-105*Math.cos(a)+20*Math.sin(2*a)+13*Math.cos(3*a)
 const yaw=Math.atan2(105*Math.sin(a)+40*Math.cos(2*a)-39*Math.sin(3*a),145*Math.cos(a)+51*Math.cos(3*a))
 return {x:x-Math.sin(yaw)*lane,y:5+3*Math.sin(3*a)+1.2*Math.sin(5*a),z:z+Math.cos(yaw)*lane,yaw}
}
export const items=Array.from({length:24},(_,i)=>({
 d:30+i*32,lane:[-4,0,4,-3,3,0,4,-4,0][i%9],kind:['gem','pad','cone','gem','cone','pad'][i%6]
}))
export function kartStart(i:number){
 return {d:-4*Math.floor(i/5),lane:(i%5-2)*2.8,v:0,slide:0,draft:false,boost:0,fuel:1,hit:0,pick:-1}
}
export type Kart=ReturnType<typeof kartStart>
export type RaceFrame={players:Kart[],winner:number,t:number,done:boolean}
export function drive(k:Kart,x:number,y:number,dash:boolean,t:number,dt:number,active:boolean){
 if(dash&&k.fuel&&k.boost<=t){k.fuel--;k.boost=t+2}
 const speed=!active||y>.48?0:k.hit>t?9:k.boost>t?43:k.draft?30:25
 k.v+=Math.min(1,dt*(speed===0?5:3))*(speed-k.v)
 k.slide+=Math.min(1,dt*10)*(x*12-k.slide)
 k.lane+=k.slide*dt
 if(Math.abs(k.lane)>7.2){
 k.lane=Math.sign(k.lane)*7.2;k.v*=.91;k.slide*=-.5
 }
 const prev=k.d
 k.d+=dt*k.v
 for(const item of items){
 const mark=item.d+lap*Math.floor(k.d/lap)
 if(mark<=prev||mark>k.d||mark<0||Math.abs(k.lane-item.lane)>(item.kind==='pad'?2.4:1.55))continue
 if(item.kind==='cone'){if(k.boost<t){k.hit=t+1;k.v*=.42}}
 else if(item.kind==='pad')k.boost=Math.max(k.boost,t+1.35)
 else {k.fuel=Math.min(3,k.fuel+1);k.pick=mark}
 }
 return k.d>=finishLine
}

// Catch a tow from another driver, then steer out to pass.
export function slipstream(players:Kart[]){
 for(const k of players)k.draft=players.some(other=>other.d-k.d>1.7&&other.d-k.d<16&&other.v>12&&Math.abs(k.lane-other.lane)<1.55)
}
