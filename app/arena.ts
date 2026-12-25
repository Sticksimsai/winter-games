export type Run={id:string,n:number,chain:number,best:number,at:number}
export type Ball={id:string,x:number,y:number,shots:number,path:number[][],until:number,sunk?:boolean}
export const prizes=[0,1,5,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,75000,100000,250000,500000,1000000]
export const lights=[0,5,10,33,43,66,71,76]
export const stones=[12,13,15,17,19,20,26,28,35,41,48,50,56,57,59,61,63,64]
export const distance=(a:number,b:number)=>Math.max(Math.abs(a%11-b%11),Math.abs(Math.floor(a/11)-Math.floor(b/11)))
export type Arena={
 speaker?:number,partner?:string,readyAt?:number,replay?:number[][],
 snap?:{turn:number,score:number[],faces:Record<number,number>,up:number[],until:number,moves:number},
 cases?:{side:number,kept:number[],opened:Record<number,number>,bank:(number|null)[],offer?:number,moves:number,last?:number},
 hunt?:{pos:number[],lit:number[],fallen:number[],reported?:number},
 golfer?:number,lastShot?:number,aim?:number[],finishAt?:number,runs?:Run[],balls?:Ball[],course?:number,champions?:string[],summary?:string,
 stage?:'roam'|'meeting'|'night'|'vote'|'clues'|'finished',step?:number,alive?:string[],count?:number,
 role?:string,chosen?:string,roles?:Record<string,string>,out?:string,news?:string
}
export const goal=100
export const tugGoal=75
export const strokes=5
export function battle(teams:string[][],runs:Run[]){
 const totals=teams.map(t=>runs.filter(r=>t.includes(r.id)).reduce((n,r)=>n+r.n,0))
 const [a,b]=totals.map((n,i)=>n/teams[i].length)
 return {totals,a,b,winner:a===b?-1:a>b?0:1}
}
export const courses=[
 {title:'Sunset Grove',hole:[773,225],walls:[[400,0,78,102],[400,348,78,102]]},
 {title:'Lagoon Run',hole:[795,320],walls:[[298,0,60,256],[555,205,65,245]]},
 {title:'Alpine Pass',hole:[800,134],walls:[[305,142,156,166],[645,0,48,180]]},
 {title:'Moonlight Cove',hole:[796,232],walls:[[225,153,70,144],[460,0,64,162],[460,282,64,168],[640,180,52,90]]}
]
// Aim for open ground at the tee. On later shots, start pointed at the cup.
export function initialAim(ball:Ball,index:number){
 if(!ball.shots)return [[0,65],[23,45],[-28,53],[34,37]][index]
 const [x,y]=courses[index].hole,dx=x-ball.x,dy=y-ball.y
 return [Math.round(Math.atan2(dy,dx)*180/Math.PI),Math.max(5,Math.min(100,Math.round((Math.hypot(dx,dy)+16)/8.15)))]
}
export function putt(ball:Ball,index:number,angle:number,power:number,now:number){
 const {walls,hole:[hx,hy]}=courses[index]
 let {x,y}=ball
 let vx=Math.cos(angle)*power*16,vy=Math.sin(angle)*power*16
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
