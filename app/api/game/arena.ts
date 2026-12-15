import {battle,stars,starGoal,goal,putt,courses} from '../../arena'
import type {Room} from './party'
import type {Session,Party} from '../../game'
export type Secrets={roles?:Record<string,string>,votes?:Record<string,string>,course?:number}
export function deal(g:Room,s:Session){
 const {ids,kind}=s,p=s.party!,v=g.vault!
 delete v.roles;delete v.votes
 if(['race','bash','ghosts'].includes(kind))p.runs=ids.map(id=>({id,n:0,chain:0,best:0,at:0}))
 if(kind==='golf'){
 p.course=v.course=((v.course??-1)+1)%courses.length
 p.balls=ids.map((id,i)=>({id,x:85,y:225+Math.sin(i*2.4)*Math.min(140,ids.length*9),shots:0,path:[],until:0}))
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
 if(p.runs){
 p.finishAt??=Math.min(Date.now(),s.ends)
 if(s.kind==='bash'){
 const {winner}=battle(g.teams,p.runs)
 p.champions=winner<0?[]:g.teams[winner]
 p.summary=winner<0?'Draw!':g.names![winner]+' wins!'
 }else if(s.kind==='ghosts'){
 p.summary=stars(p.runs)>=starGoal(p.runs)?'Sky full of stars!':'Great teamwork!'
 p.champions=[]
 }else{
 const max=Math.max(...p.runs.map(r=>r.n))
 p.champions=p.runs.filter(r=>max&&r.n===max).map(r=>r.id)
 p.summary=max===goal?'Finish line!':'Time called'
 }
 }
 if(p.balls){
 const [x,y]=courses[p.course!].hole
 const dist=(b:typeof p.balls[number])=>b.shots?Math.round(Math.hypot(b.x-x,b.y-y)):Infinity
 const min=Math.min(...p.balls.map(dist))
 p.champions=p.balls.filter(b=>isFinite(min)&&dist(b)===min).map(b=>b.id)
 p.summary=min===0?'In the cup!':'Closest to the pin'
 }
 if(p.stage){p.stage='finished';p.summary??='Roles revealed'}
 s.stopped=true;g.open=false
}
export function view(p:Party,v:Room['vault'],id:string,ended:boolean){
 if(!p.stage)return
 if(ended){p.roles=v?.roles;p.secret=v?.word;return}
 if(id&&v?.roles?.[id]){
 p.role=v.roles[id];p.chosen=v.votes?.[id]
 if(p.role==='Insider')p.secret=v.word
 }
}
export function resolve(g:Room){
 const s=g.session!,p=s.party!,v=g.vault!,roles=v.roles!,votes=v.votes!,live=p.alive!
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
export function action(g:Room,id:string,act:string,b:{index:number,angle?:number,power?:number,pid?:string,chain?:number}){
 const s=g.session!,p=s.party!,v=g.vault!,now=Date.now()
 if(act==='tap'&&p.runs){
 const run=p.runs.find(x=>x.id===id)!
 if(!Number.isInteger(b.index)||b.index<=run.n||(s.kind==='race'&&b.index>goal)||b.index>Math.ceil((now-s.ends+s.duration*1000)*.024)+3)return false
 run.n=b.index
 run.chain=Number.isInteger(b.chain)?Math.max(1,Math.min(b.chain!,run.n)):1
 run.best=Math.max(run.best,run.chain);run.at=now
 if((s.kind==='race'&&run.n===goal)||(s.kind==='ghosts'&&stars(p.runs)>=starGoal(p.runs)))finish(g)
 }else if(act==='putt'&&p.balls){
 const ball=p.balls.find(x=>x.id===id)!
 if(ball.shots!==b.index||ball.until>now||!Number.isFinite(b.angle)||!Number.isFinite(b.power)||b.power!<.05||b.power!>1)return false
 Object.assign(ball,putt(ball,p.course!,b.angle!,b.power!,now))
 if(ball.sunk)finish(g)
 }else if(act==='vote'&&(p.stage==='night'||p.stage==='vote')){
 if(!p.alive!.includes(id)||!b.pid||!p.alive!.includes(b.pid)||p.step!==b.index||v.votes![id])return false
 if(id===b.pid&&!(p.stage==='night'&&v.roles![id]==='Doctor'))return false
 v.votes![id]=b.pid;p.count!++
 if(p.count===p.alive!.length)resolve(g)
 }else return false
 return true
}
