export type Run={id:string,n:number,chain:number,best:number,at:number}
export type Ball={id:string,x:number,y:number,shots:number,path:number[][],until:number,sunk?:boolean}
export type Arena={
 finishAt?:number,runs?:Run[],balls?:Ball[],course?:number,champions?:string[],summary?:string,
 stage?:'night'|'vote'|'clues'|'finished',step?:number,alive?:string[],count?:number,
 role?:string,chosen?:string,roles?:Record<string,string>,out?:string,news?:string
}
export const goal=100
export const starGoal=(runs:Run[])=>runs.length*12
export const stars=(runs:Run[])=>runs.reduce((n,r)=>n+r.n,0)
export function battle(teams:string[][],runs:Run[]){
 const totals=teams.map(t=>stars(runs.filter(r=>t.includes(r.id))))
 const [a,b]=totals.map((n,i)=>n/teams[i].length)
 return {totals,a,b,winner:a===b?-1:a>b?0:1}
}
export const courses=[
 {title:'Pine Bend',hole:[810,120],walls:[[320,200,52,250],[565,0,52,225]]},
 {title:'Twin Peaks',hole:[806,333],walls:[[260,0,54,285],[585,170,54,280]]},
 {title:'Centre Court',hole:[785,200],walls:[[345,126,180,198]]}
]
export function putt(ball:Ball,index:number,angle:number,power:number,now:number){
 const {walls,hole:[hx,hy]}=courses[index]
 let {x,y}=ball
 let vx=Math.cos(angle)*power*13,vy=Math.sin(angle)*power*13
 const path=[[x,y]]
 let sunk=false
 const blocked=(a:number,b:number)=>a<13||b<13||a>887||b>437||walls.some(([l,t,w,h])=>a>l-13&&a<l+w+13&&b>t-13&&b<t+h+13)
 for(let i=1;i<=160;i++){
 if(blocked(x+vx,y))vx*=-.79
 else x+=vx
 if(blocked(x,y+vy))vy*=-.79
 else y+=vy
 if(Math.hypot(x-hx,y-hy)<24){x=hx;y=hy;sunk=true;break}
 vx*=.981;vy*=.981
 if(Math.hypot(vx,vy)<.33)break
 if(i%4===0)path.push([Math.round(x),Math.round(y)])
 }
 path.push([x,y])
 return {id:ball.id,x,y,path,shots:ball.shots+1,sunk,until:now+path.length*38+180}
}
