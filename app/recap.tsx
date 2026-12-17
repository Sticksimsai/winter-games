import {useLayoutEffect,useRef,useState} from 'react'
import {Game} from './game'
import {Face} from './art'
import {Confetti} from './festive'

export function Recap({g,host,seconds,next}:{g:Game,host:boolean,seconds:number,next:()=>void}){
 const [moved,set]=useState(false)
 const list=useRef<HTMLDivElement>(null)
 const match=g.history.at(-1)!
 const rows=g.players.map(p=>{
 const result=match.results[p.id],gain=(result==='W'?3:result==='D'?1:0)*(match.double?2:1)
 return {...p,gain,before:p.score-gain}
 })
 const old=[...rows].sort((a,b)=>b.before-a.before)
 const latest=[...rows].sort((a,b)=>b.score-a.score)
 const climber=latest.map(p=>({name:p.name,up:old.findIndex(x=>x.before===p.before)-latest.findIndex(x=>x.score===p.score)})).sort((a,b)=>b.up-a.up).find(x=>x.up>0)
 useLayoutEffect(()=>{
 if(!moved){const timer=setTimeout(()=>set(true),850);return()=>clearTimeout(timer)}
 const el=list.current
 if(!el)return
 const items=Array.from(el.children) as HTMLElement[]
 const boxes=items.map(x=>x.getBoundingClientRect())
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 items.forEach((node,i)=>{
 const start=boxes[Number(node.dataset.before)]
 if(!start)return
 const x=start.left-boxes[i].left,y=start.top-boxes[i].top
 if(x||y)node.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:1050,easing:'cubic-bezier(.22,.82,.26,1)'})
 })
 }
 },[moved])
 return <section className="recap" role="dialog" aria-label="Updated league table">
 <Confetti/>
 <header><b>ROUND {match.round} · LEAGUE TABLE{match.double?' · ⚡ DOUBLE POINTS':''}</b><h2>{g.award?.label}</h2>{moved&&climber&&<p className="climber">🚀 Biggest climber · {climber.name} ▲ {climber.up}</p>}</header>
 <div className="race" ref={list} style={{gridTemplateRows:'repeat('+Math.ceil(rows.length/(rows.length>16?3:rows.length>7?2:1))+',1fr)'}}>
 {(moved?latest:old).map(p=>{
 const was=old.findIndex(x=>x.before===p.before)+1,rank=latest.findIndex(x=>x.score===p.score)+1
 const delta=was-rank
 return <div key={p.id} data-before={old.indexOf(p)} className={moved&&p.gain?'gained':''}>
 <b>{moved?rank:was}</b><Face n={p.face}/><strong>{p.name}</strong>
 <small className={delta>0?'up':'down'}>{moved&&delta?(delta>0?'▲ ':'▼ ')+Math.abs(delta):''}</small>
 <em>{moved&&p.gain?'+'+p.gain:''}</em><b>{moved?p.score:p.before}</b>
 </div>
 })}
 </div>
 <div className="actions">{host&&<button className="yellow" onClick={next}>Next round →</button>}Continuing in {seconds}s</div>
 </section>
}
