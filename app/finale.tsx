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
  const timers=[3,2,1].map((n,i)=>setTimeout(()=>reveal(n),900+i*1500))
  return()=>timers.forEach(clearTimeout)
 },[])
 const spots=[1,2,3].map(rank=>({rank,people:ranked.filter(p=>p.score>0&&rankOf(ranked,p)===rank).slice(0,3)})).filter(s=>s.people.length)
 const winners=spots[0]?.people||[]
 const rest=ranked.filter(p=>rankOf(ranked,p)>3).slice(0,7)
 const prizes=awards(ranked)
 const headline=shown>1?'And the winner is…':!winners.length?'No points yet!':winners.length>1?winners.map(p=>p.name).join(' & ')+' share the title!':winners[0].name+' wins the league!'
 return <div className="finale champs">
  <div className="champStage">
   <div className="returnBar">{host&&<button className="yellow" onClick={resume}>Back to league</button>}Returning in {seconds}s</div>
   <h1 key={headline}>{headline}</h1>
   {spots.map(({rank,people})=><div key={rank} className={'spot spot'+rank+(rank>=shown?' on':'')+(people.length>1?' shared':'')} aria-hidden={rank<shown}>
    {rank===1&&<><i className="rays" aria-hidden="true"/><span className="crown" aria-hidden="true">👑</span></>}
    <div className="spotFaces">{people.map(p=><div key={p.id}><b>{p.name}</b><span className="ring"><Face n={p.face}/></span></div>)}</div>
    <strong><em>{place(rank)}</em>{people[0].score} pts</strong>
   </div>)}
   <div className={'afterShow'+(shown<=1?' on':'')}>
    {!!prizes.length&&<div className="prizes">{prizes.map(([icon,title,p,detail])=><div key={title}><span className="ring"><Face n={p.face}/></span><p><b>{icon} {title}</b>{p.name} · {detail}</p></div>)}</div>}
    {!!rest.length&&<ol className="alsoRan" start={4}>{rest.map(p=><li key={p.id}><i>{place(rankOf(ranked,p))}</i>{p.name}<b>{p.score}</b></li>)}</ol>}
   </div>
  </div>
  {children}
 </div>
}
