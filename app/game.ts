export type Outcome='W'|'D'|'L'
export type Player={id:string,name:string,face:number,score:number,key?:string,form:Outcome[]}
export const initial={players:['Mum','Dad','Sophie','Jack','Grandma','Max'].map((name,i):Player=>({name,id:String(i),face:i,score:0,form:[]})),round:1,mode:0,open:false,winner:'',epoch:0,teams:[[],[]] as string[][],spin:0,pick:'',finale:false,cheers:[] as {id:string,face:number,name:string,icon:number,at:number}[],history:[] as {id:string,round:number,results:Record<string,Outcome>}[]}
export type PlayKind='buzz'|'text'|'choice'|'grid'|'dots'|'market'
export type Session={
 kind:PlayKind, question:string, options:string[], ids:string[], duration:number,
 ends:number, answers:Record<string,string>, submitted:string[], passed?:number, stopped?:boolean,board?:Board
}
export type Game=typeof initial & {buzzNumber?:number,names?:string[],session?:Session,finalUntil?:number,award?:{label:string,until:number}}
export function standings(g:Game){
 for(const p of g.players){
 p.form=g.history.map(m=>m.results[p.id]).filter(Boolean)
 p.score=p.form.reduce((s,r)=>s+(r==='W'?3:r==='D'?1:0),0)
 }
}

export const streets=['Station','Bakery','Plaza','Cinema','Pier','Café','Festival','Arcade','Park','Hotel','Fair','Studio']
export const arcade={grid:'Tic-tac-toe',dots:'Dots & Boxes',market:'Market Dash'}
export type Board={
 sides:string[][], turn:number, turns:number[], moves:number, cells:number[], boxes:number[],
 points:number[], positions:number[], log:string, closedBoxes?:number, lastRoll?:{side:number,value:number}, winners?:number[]
}
export function newBoard(sides:string[][]):Board{
 return {sides,turn:0,turns:sides.map(()=>0),moves:0,cells:Array(12).fill(-1),boxes:Array(4).fill(-1),
 points:sides.map(()=>0),positions:sides.map(()=>0),log:''}
}
export function current(b:Board){
 const side=b.sides[b.turn]
 return side[b.turns[b.turn]%side.length]
}
export function winningLine(c:number[]){
 return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(line=>c[line[0]]>=0&&line.every(i=>c[i]===c[line[0]]))
}
export function move(s:Session,index:number,roll=1+Math.floor(Math.random()*6)){
 const b=s.board!
 const {turn:t,cells:c,points:p}=b
 let extra=false,finish=false
 if(b.winners||!Number.isInteger(index)||index<0||index>=(s.kind==='grid'?9:12))return false
 if(s.kind==='market'){
 if(index!==0)return false
 const next=b.positions[t]+roll,spot=next%12,owner=c[spot]
 b.lastRoll={side:t,value:roll}
 b.positions[t]=spot
 if(next>=12)p[t]+=4
 let event=''
 if(spot%2===0){p[t]+=2;event='Bonus +2'}
 else if(owner===-1){c[spot]=t;p[t]+=3;event='Claimed +3'}
 else if(owner===t){p[t]+=4;event='Upgrade +4'}
 else{p[t]-=2;p[owner]+=2;event='Paid 2 rent'}
 b.log='Rolled '+roll+' · '+streets[spot]+' · '+event+(next>=12?' · Lap +4':'')
 finish=b.moves+1===6*p.length
 }else{
 if(c[index]!==-1)return false
 c[index]=t
 if(s.kind==='grid'){
 if(winningLine(c)){
 p[t]=1;finish=true
 }
 finish=finish||b.moves===8
 }else{
 b.closedBoxes=0
 for(let i=0;i<4;i++){
 const left=6+i+Math.floor(i/2)
 if(b.boxes[i]===-1&&[i,i+2,left,left+1].every(k=>c[k]!==-1)){
 b.boxes[i]=t;p[t]++;b.closedBoxes++;extra=true
 }
 }
 finish=b.moves===11
 }
 }
 b.moves++;b.turns[t]++
 if(finish){
 b.winners=p.map((_,i)=>i).filter(i=>p[i]===Math.max(...p))
 s.stopped=true
 }else if(!extra)b.turn=(t+1)%p.length
 return true
}
