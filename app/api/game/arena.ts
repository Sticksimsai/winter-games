import {distance,lights,stones,prizes,battle,tugGoal,strokes,goal,putt,courses} from '../../arena'
import type {Room} from './party'
import type {Session,Party} from '../../game'
export type Secrets={stash?:number[],trail?:number[][],cool?:Record<string,number>,roles?:Record<string,string>,votes?:Record<string,string>,course?:number}
export function deal(g:Room,s:Session){
 const {ids,kind}=s,p=s.party!,v=g.vault!
 delete v.roles;delete v.votes;delete v.stash;delete v.trail;delete v.cool
 const shuffle=(a:number[])=>{
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
 }
 if(kind==='snap'){
 v.stash=shuffle([0,1,2,3,4,5,0,1,2,3,4,5])
 p.snap={turn:0,score:ids.map(()=>0),faces:{},up:[],until:0,moves:0}
 }
 if(kind==='vault'){
 v.stash=shuffle([...prizes])
 p.cases={side:0,kept:[],opened:{},bank:[null,null],moves:0}
 }
 if(kind==='hunt'){
 const order=shuffle(ids.map((_,i)=>i))
 v.roles=Object.fromEntries(order.map((i,n)=>[ids[i],n<2?'Shadow':'Keeper']))
 v.votes={};v.cool={}
 p.alive=[...ids];p.stage='roam';p.step=1
 const spawn=Array.from({length:77},(_,i)=>i).filter(i=>!stones.includes(i)&&!lights.includes(i)).sort((a,b)=>distance(a,38)-distance(b,38))
 p.hunt={pos:ids.map((_,i)=>spawn[i]),lit:[],fallen:[]}
 v.trail=[[...p.hunt.pos]]
 }
 if(['race','bash'].includes(kind))p.runs=ids.map(id=>({id,n:0,chain:0,best:0,at:0}))
 if(kind==='golf'){
 p.course=v.course=((v.course??-1)+1)%courses.length
 p.golfer=0
 p.balls=ids.map(id=>({id,x:85,y:225,shots:0,path:[],until:0}))
 }
 if(kind==='imposter'||kind==='mafia'){
 const mafia=kind==='mafia'
 const pool=[...ids]
 const pick=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 const spy=pick(),doctor=mafia?pick():''
 v.roles=Object.fromEntries(ids.map(id=>[id,id===spy?mafia?'Mafia':'Imposter':id===doctor?'Doctor':mafia?'Villager':'Insider']))
 v.votes={}
 p.stage=mafia?'night':'clues';p.step=1;p.alive=[...ids];p.count=0
 }
}
export function finish(g:Room){
 const s=g.session!,p=s.party!
 if(p.snap){
 const max=Math.max(...p.snap.score)
 p.champions=s.ids.filter((_,i)=>max&&p.snap!.score[i]===max)
 p.summary=max?max+' pair'+(max===1?'':'s')+' found!':'No pairs yet'
 }
 if(p.cases){
 const c=p.cases
 delete c.offer
 g.vault!.stash!.forEach((value,i)=>c.opened[i]=value)
 if(c.kept.length===2){
 const [a,b]=c.kept.map((box,i)=>c.bank[i]??c.opened[box])
 p.champions=a===b?[]:g.teams[a>b?0:1]
 p.summary=a===b?'Equal prizes!':g.names![a>b?0:1]+' wins!'
 }else p.summary='Cases revealed'
 }
 if(p.hunt&&!p.summary&&Date.now()>=s.ends)huntResult(g,'Shadow')
 if(p.runs){
 p.finishAt??=Math.min(Date.now(),s.ends)
 if(s.kind==='bash'){
 const {winner}=battle(g.teams,p.runs)
 p.champions=winner<0?[]:g.teams[winner]
 p.summary=winner<0?'Draw!':g.names![winner]+' wins!'
 }else{
 const max=Math.max(...p.runs.map(r=>r.n))
 p.champions=p.runs.filter(r=>max&&r.n===max).map(r=>r.id)
 p.summary=max===goal?'Finish line!':'Time called'
 }
 }
 if(p.balls){
 const [x,y]=courses[p.course!].hole
 const score=(b:typeof p.balls[number])=>b.sunk?b.shots:b.path.length?100+Math.round(Math.hypot(b.x-x,b.y-y)):Infinity
 const min=Math.min(...p.balls.map(score))
 p.champions=p.balls.filter(b=>isFinite(min)&&score(b)===min).map(b=>b.id)
 p.summary=min<100?min===1?'Hole in one!':min+' strokes':isFinite(min)?'Closest to the pin':'No shots taken'
 }
 if(p.stage){p.stage='finished';p.summary??='Roles revealed'}
 s.stopped=true;g.open=false
}
export function view(p:Party,v:Room['vault'],id:string,ended:boolean,ids:string[]=[]){
 if(p.snap&&p.snap.until&&Date.now()>=p.snap.until){
 const faces={...p.snap.faces}
 p.snap.up.forEach(i=>delete faces[i])
 p.snap={...p.snap,up:[],until:0,faces}
 }
 if(p.stage==='meeting')p.replay=v?.trail
 // Never send the whole valley to a roaming phone.
 if(p.hunt&&p.stage==='roam'&&id&&p.alive!.includes(id)){
 const pos=p.hunt.pos
 // Positions follow the original roster, even after eliminations.
 const cell=pos[ids.indexOf(id)]
 const x=Math.min(6,Math.max(0,cell%11-2)),y=Math.min(2,Math.max(0,Math.floor(cell/11)-2))
 p.hunt={...p.hunt,pos:pos.map(i=>i%11>=x&&i%11<x+5&&Math.floor(i/11)>=y&&Math.floor(i/11)<y+5?i:-100)}
 }
 if(!p.stage)return
 if(ended){p.roles=v?.roles;p.secret=v?.word;return}
 if(id&&v?.roles?.[id]){
 p.role=v.roles[id];p.chosen=v.votes?.[id]
 if(p.role==='Shadow'){
 p.partner=Object.keys(v.roles).find(x=>x!==id&&v.roles![x]==='Shadow')
 p.readyAt=v.cool?.[id]
 }
 if(p.role==='Insider')p.secret=v.word
 }
}
export function resolve(g:Room){
 const s=g.session!,p=s.party!,v=g.vault!,roles=v.roles!,votes=v.votes!,live=p.alive!
 p.speaker=0
 if(p.hunt){
 const tally=live.map(id=>({id,n:Object.values(votes).filter(x=>x===id).length})).sort((a,b)=>b.n-a.n)
 const gone=tally[0].n>tally[1].n?tally[0].id:''
 p.alive=live.filter(x=>x!==gone)
 p.news=gone?g.players.find(x=>x.id===gone)!.name+' voted out':'Nobody voted out'
 p.stage='roam';p.count=0;p.step!++;v.votes={};v.trail=[[...p.hunt.pos]]
 checkHunt(g);return
 }
 const mafia=s.kind==='mafia',spy=s.ids.find(id=>roles[id]===(mafia?'Mafia':'Imposter'))!
 const name=(id:string)=>g.players.find(x=>x.id===id)!.name
 const end=(caught:boolean)=>{
 p.summary=caught?(mafia?'Village wins!':'Imposter caught!'):mafia?'Mafia wins!':'Imposter escapes!'
 p.champions=caught?s.ids.filter(id=>id!==spy):[spy]
 finish(g)
 }
 let out=''
 if(p.stage==='night'){
 const doc=live.find(id=>roles[id]==='Doctor')
 out=votes[spy]||''
 if(out&&doc&&votes[doc]===out){out='';p.news='The doctor saved someone!'}
 else p.news=out?name(out)+' was picked by the Mafia.':'A quiet night.'
 p.stage='vote'
 }else if(p.stage==='vote'){
 const counts=live.map(id=>({id,n:Object.values(votes).filter(x=>x===id).length})).sort((a,b)=>b.n-a.n)
 if(counts[0].n>counts[1].n)out=counts[0].id
 p.news=out?name(out)+' was voted out.':'Tied vote. Nobody goes out.'
 p.stage='night'
 }else{p.stage='vote';p.news='Discuss the clues, then vote.'}
 p.out=out
 p.alive=live.filter(id=>id!==out)
 v.votes={};p.count=0;p.step!++
 if(out===spy)end(true)
 else if(!mafia&&p.stage==='night'||mafia&&p.alive.length<=2)end(false)
}
export function action(g:Room,id:string,act:string,b:{index:number,moves?:number,angle?:number,power?:number,pid?:string,chain?:number}){
 const s=g.session!,p=s.party!,v=g.vault!,now=Date.now()
 if(p.snap||p.cases||p.hunt)return special(g,id,act,b.index,b.moves,b.pid)
 if(act==='tap'&&p.runs){
 const run=p.runs.find(x=>x.id===id)!
 if(!Number.isInteger(b.index)||b.index<=run.n||(s.kind==='race'&&b.index>goal)||b.index>Math.ceil((now-s.ends+s.duration*1000)*.024)+3)return false
 run.n=b.index
 run.chain=Number.isInteger(b.chain)?Math.max(1,Math.min(b.chain!,run.n)):1
 run.best=Math.max(run.best,run.chain);run.at=now
 if(s.kind==='bash'){
 const {a,b:other}=battle(g.teams,p.runs)
 if(Math.abs(a-other)>=tugGoal)finish(g)
 }else if(run.n===goal)finish(g)
 }else if((act==='putt'||act==='aim')&&p.balls){
 const ball=p.balls[p.golfer??0]
 if(ball.id!==id||ball.shots!==b.index||rolling(p)||!Number.isFinite(b.angle)||Math.abs(b.angle!)>Math.PI||!Number.isFinite(b.power)||b.power!<.05||b.power!>1)return false
 if(act==='aim')p.aim=[b.angle!,b.power!]
 else{
 Object.assign(ball,putt(ball,p.course!,b.angle!,b.power!,now))
 p.lastShot=p.golfer??0
 rotateGolf(g,ball.until)
 }
 }else if(act==='vote'&&(p.stage==='night'||p.stage==='vote')){
 if(!p.alive!.includes(id)||!b.pid||!p.alive!.includes(b.pid)||p.step!==b.index||v.votes![id])return false
 if(id===b.pid&&!(p.stage==='night'&&v.roles![id]==='Doctor'))return false
 v.votes![id]=b.pid;p.count!++
 if(p.count===p.alive!.length)resolve(g)
 }else return false
 return true
}

function rolling(p:Party){
 return p.lastShot!==undefined&&p.balls![p.lastShot].until>Date.now()
}
function rotateGolf(g:Room,start:number){
 const s=g.session!,p=s.party!,balls=p.balls!
 delete p.aim
 for(let j=1;j<=balls.length;j++){
 const i=((p.golfer??0)+j)%balls.length
 if(!balls[i].sunk&&balls[i].shots<strokes){
 p.golfer=i;s.ends=start+s.duration*1000
 return
 }
 }
 finish(g)
}
export function passGolf(g:Room){
 const p=g.session!.party!
 if(rolling(p))return false
 p.balls![p.golfer??0].shots++
 rotateGolf(g,Date.now())
 return true
}

function huntResult(g:Room,role:string){
 const s=g.session!,p=s.party!
 p.champions=s.ids.filter(x=>g.vault!.roles![x]===role)
 p.summary=role==='Keeper'?'Keepers save the valley!':'Shadows take the valley!'
}
function checkHunt(g:Room){
 const p=g.session!.party!,live=p.alive!
 const n=live.filter(id=>g.vault!.roles![id]==='Shadow').length
 if(!n||p.hunt!.lit.length===lights.length)huntResult(g,'Keeper')
 else if(n*2>live.length)huntResult(g,'Shadow')
 if(p.summary)finish(g)
}
function special(g:Room,id:string,act:string,i:number,moves?:number,target?:string){
 const s=g.session!,p=s.party!,v=g.vault!,now=Date.now(),a=p.snap,c=p.cases,h=p.hunt
 if(!Number.isInteger(i))return false
 if(a){
 if(act!=='flip'||moves!==a.moves||s.ids[a.turn]!==id||i<0||i>=12||now<a.until)return false
 if(a.until){a.up.forEach(k=>delete a.faces[k]);a.up=[];a.until=0}
 if(i in a.faces)return false
 a.moves++;a.faces[i]=v.stash![i];a.up.push(i)
 if(a.up.length===2){
 if(a.faces[a.up[0]]===a.faces[i]){
 a.score[a.turn]++;a.up=[]
 if(Object.keys(a.faces).length===12)finish(g)
 }else{a.until=now+1500;a.turn=(a.turn+1)%s.ids.length}
 }
 return true
 }
 if(c){
 if(act!=='box'||moves!==c.moves||!g.teams[c.side].includes(id))return false
 const other=1-c.side
 if(c.offer!==undefined){
 if(i!==-1&&i!==-2)return false
 if(i===-1){c.bank[c.side]=c.offer;c.side=other}
 delete c.offer
 }else{
 if(i<0||i>=20||c.kept.includes(i)||i in c.opened)return false
 if(c.kept.length<2)c.kept.push(i)
 else{
 c.opened[i]=v.stash![i];c.last=i
 const n=Object.keys(c.opened).length
 if(n%3===0&&n<18){
 const rest=prizes.filter(x=>!Object.values(c.opened).includes(x))
 c.offer=Math.round(rest.reduce((a,b)=>a+b,0)/rest.length*(.52+n*.028))
 }
 }
 if(c.offer===undefined&&c.bank[other]===null)c.side=other
 }
 c.moves++
 if(c.bank.every(x=>x!==null)||Object.keys(c.opened).length===18)finish(g)
 return true
 }
 if(!h||!p.alive!.includes(id)||moves!==p.step)return false
 const j=s.ids.indexOf(id),at=h.pos[j],shadow=v.roles![id]==='Shadow'
 if(p.stage==='meeting'){
 if(act!=='ballot'||!target||target===id||!p.alive!.includes(target)||v.votes![id])return false
 v.votes![id]=target
 p.count=(p.count||0)+1;if(p.count===p.alive!.length)resolve(g)
 return true
 }
 if(act==='walk'){
 if(i<0||i>=77||distance(at,i)!==1||stones.includes(i))return false
 h.pos[j]=i
 v.trail!.push([...h.pos]);if(v.trail!.length>24)v.trail!.shift()
 }else if(act==='light'){
 if(shadow||i!==at||!lights.includes(at)||h.lit.includes(at))return false
 h.lit.push(at)
 }else if(act==='tag'){
 const victim=s.ids[i]
 if(!shadow||!p.alive!.includes(victim)||v.roles![victim]!=='Keeper'||distance(at,h.pos[i])>1||now<(v.cool![id]??s.ends-s.duration*1000+7000))return false
 v.cool![id]=now+12000
 p.alive=p.alive!.filter(x=>x!==victim);h.fallen.push(i)
 }else if(act==='report'){
 if(!h.fallen.includes(i)||distance(at,h.pos[i])>1)return false
 h.reported=i;h.fallen=h.fallen.filter(x=>x!==i)
 p.stage='meeting';p.step!++;p.count=0
 }else return false
 checkHunt(g)
 return true
}
