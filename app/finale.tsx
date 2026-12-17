import {useEffect,useState} from 'react'
import type {ReactNode} from 'react'
import {Trophy} from 'lucide-react'
import {Face} from './art'
import {Player,recordStats} from './game'

// Wins in a row, counted back from the latest saved result
export function streak(p:Player){
 let n=0
 for(let i=p.form.length-1;i>=0&&p.form[i]==='W';i--)n++
 return n
}
const rankOf=(ranked:Player[],p:Player)=>ranked.findIndex(x=>x.score===p.score)+1
const place=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')

function awards(players:Player[]){
 const best=(score:(p:Player)=>number,min:number)=>{
  const top=[...players].sort((a,b)=>score(b)-score(a))[0]
  return top&&score(top)>=min?top:undefined
 }
 const num=(s:string)=>parseInt(s)||0
 const list:[string,string,Player|undefined,string][]=[
  ['🔥','On fire',best(streak,2),''],
  ['🏅','Most wins',best(p=>num(recordStats(p).wins),1),''],
  ['🎮','Never misses a game',best(p=>num(recordStats(p).played),1),''],
  ['🤝','Peacemaker',best(p=>num(recordStats(p).draws),1),'']
 ]
 for(const a of list){
  const p=a[2]
  if(!p)continue
  const s=recordStats(p)
  a[3]=a[1]==='On fire'?streak(p)+' wins in a row':a[1]==='Most wins'?s.wins+' wins':a[1]==='Peacemaker'?s.draws+' draws':s.played+' played'
 }
 return list.filter(a=>a[2]) as [string,string,Player,string][]
}

export function Finale({ranked,host,seconds,resume,children}:{ranked:Player[],host:boolean,seconds:number,resume:()=>void,children?:ReactNode}){
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches
 const [shown,reveal]=useState(calm?1:4)
 useEffect(()=>{
  if(calm)return
  const timers=[3,2,1].map((n,i)=>setTimeout(()=>reveal(n),700+i*1300))
  return()=>timers.forEach(clearTimeout)
 },[])
 const top=ranked.filter(p=>rankOf(ranked,p)<=3).slice(0,6)
 const joint=ranked.length>1&&ranked[0].score===ranked[1].score
 const prizes=awards(ranked)
 return <div className="finale">
  <div className="returnBar">{host&&<button className="yellow" onClick={resume}>Back to league</button>}Returning in {seconds}s</div>
  <Trophy size={64} fill="#ffcd33"/>
  <h1>{shown>1?'And the winner is…':joint?'Joint winners!':'We have a winner!'}</h1>
  <div className="podium steps">{top.map(p=>{
   const rank=rankOf(ranked,p),on=rank>=shown
   return <div key={p.id} className={'step place'+rank+(on?' on':'')} aria-hidden={!on}>
    <div className="champ">{rank===1&&<span className="crown" aria-hidden="true">👑</span>}<Face n={p.face}/><h2>{p.name}</h2><strong>{p.score} pts</strong></div>
    <div className="plinth"><b>{place(rank)}</b></div>
   </div>})}
  </div>
  {!!prizes.length&&<div className={'honours'+(shown<=1?' on':'')}>{prizes.map(([icon,title,p,detail])=><div key={title}><span aria-hidden="true">{icon}</span><Face n={p.face}/><p><b>{title}</b>{p.name} · {detail}</p></div>)}</div>}
  {children}
 </div>
}
