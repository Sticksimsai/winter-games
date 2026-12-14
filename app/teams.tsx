import {useState} from 'react'
import {UserRound,UsersRound,ArrowRight} from 'lucide-react'
import type {Game} from './game'

const defaults=['Holly','Snow','Storm','Comets','Stars','Blizzards','Penguins','Foxes','Bears','Wolves','Owls','Hawks']
export function Format({go,online}:{go:(action:string,data?:Record<string,unknown>)=>void,online:boolean}){
 const [count,setCount]=useState(0),[names,setNames]=useState(defaults)
 const selected=names.slice(0,count).map(n=>n.trim())
 const valid=selected.every(Boolean)&&new Set(selected.map(n=>n.toLowerCase())).size===count
 if(!count)return <section className="setup">
  <h2>How are you playing?</h2>
  <div className="formatChoices">
   <button disabled={!online} onClick={()=>go('configure',{names:[]})}><UserRound size={36}/>Individual<small>Everyone plays solo</small></button>
   <button onClick={()=>setCount(2)}><UsersRound size={36}/>Teams<small>Spin to pick sides</small></button>
  </div>
 </section>
 return <form className="setup teamSetup" onSubmit={e=>{e.preventDefault();if(valid&&online)go('configure',{names:selected})}}>
  <h2>How many teams?</h2>
  <div className="counter"><button type="button" aria-label="Fewer teams" disabled={count===2} onClick={()=>setCount(count-1)}>−</button>
  <output aria-label="Number of teams">{count}</output><button type="button" aria-label="More teams" disabled={count===defaults.length} onClick={()=>setCount(count+1)}>+</button></div>
  <div className="teamFields">{selected.map((_,i)=><label key={i}>Team {i+1}
  <input required maxLength={22} value={names[i]} onFocus={e=>e.target.select()} onChange={e=>setNames(names.map((n,j)=>i===j?e.target.value:n))}/></label>)}</div>
  {!valid&&<span role="alert">Give each team a different name.</span>}
  <button className="yellow" disabled={!online||!valid}>Open waiting room <ArrowRight/></button>
  <button type="button" className="flat" onClick={()=>setCount(0)}>Back</button>
 </form>
}
export function Teams({g,hide,self}:{g:Game,hide?:string,self?:string}){
 if(!g.names?.length)return null
 return <div className="teams">{g.names.map((name,i)=><div key={i}>
 <b>{name}</b>{self&&g.teams[i].includes(self)&&<strong> · You</strong>}<br/>
 {g.teams[i].filter(id=>id!==hide).map(id=>g.players.find(p=>p.id===id)?.name).join(', ')||'—'}
 </div>)}</div>
}
