import {useState} from 'react'
import {UserRound,UsersRound,ArrowRight,Shuffle,History,X} from 'lucide-react'
import type {Game} from './game'
import {Face} from './art'

const defaults=['Holly','Snow','Storm','Comets','Stars','Blizzards','Penguins','Foxes','Bears','Wolves','Owls','Hawks']
const fun:[string,string][]=[['Turbo Penguins','🐧'],['Snow Leopards','🐆'],['Tinsel Titans','✨'],['Jingle Ninjas','🥷'],['Frosty Foxes','🦊'],['Blizzard Wizards','🧙'],['Polar Rollers','🐻‍❄️'],['Cracker Jacks','🎉'],['Sprout Scouts','🥦'],['Gravy Train','🚂'],['Pudding Panthers','🐈‍⬛'],['Rocket Reindeer','🦌'],['Sofa Legends','🛋️'],['Midnight Owls','🦉'],['Marshmallow Mob','☁️'],['Disco Yetis','🪩'],['Biscuit Bandits','🍪'],['Thunder Mittens','🧤']]
const known:Record<string,string>={holly:'🎄',snow:'⛄',storm:'⚡',comets:'☄️',stars:'⭐',blizzards:'🌨️',penguins:'🐧',foxes:'🦊',bears:'🐻',wolves:'🐺',owls:'🦉',hawks:'🦅',...Object.fromEntries(fun.map(([n,e])=>[n.toLowerCase(),e]))}
const spare=['🎯','🎈','🚀','🌈','🍀','🎩','🥁','🪁','🧩','🎺','🛷','🧦']
export const teamHues=['#ffd9de','#cfeaff','#ffe9a8','#d3f7e4','#eadcff','#ffdcc2','#d5f3f7','#fbd7f0','#e4efc4','#dfe3ff','#ffe1b8','#d9efe0']
export function mascot(name:string,i:number){return known[name.trim().toLowerCase()]||spare[i%spare.length]}

export function Format({go,online,g}:{go:(action:string,data?:Record<string,unknown>)=>void,online:boolean,g?:Game}){
 const last=g?.teamKeep?g.saved:undefined
 const [count,setCount]=useState(0),[names,setNames]=useState(defaults)
 const selected=names.slice(0,count).map(n=>n.trim())
 const valid=selected.every(Boolean)&&new Set(selected.map(n=>n.toLowerCase())).size===count
 function surprise(){
  const pool=fun.map(([n])=>n).sort(()=>Math.random()-.5)
  setNames(names.map((n,i)=>i<count?pool[i]:n))
 }
 if(!count)return <section className="setup">
  <h2>How are you playing?</h2>
  <div className="formatChoices">
   <button disabled={!online} onClick={()=>go('configure',{names:[]})}><UserRound size={36}/>Individual<small>Everyone plays solo</small></button>
   <button onClick={()=>setCount(2)}><UsersRound size={36}/>{last?'New teams':'Teams'}<small>Spin to pick sides</small></button>
   {last&&<button className="sameTeams" disabled={!online} onClick={()=>go('configure',{restore:true})}><History size={36}/>Same teams as before<small>{last.names.map((n,i)=>mascot(n,i)+' '+n).join(' · ')}</small></button>}
  </div>
  {last&&<p className="formatNote">Your last teams are saved. Players who have left are dropped, and anyone new goes back on the wheel.</p>}
 </section>
 return <form className="setup teamSetup" onSubmit={e=>{e.preventDefault();if(valid&&online)go('configure',{names:selected})}}>
  <h2>How many teams?</h2>
  <div className="counter"><button type="button" aria-label="Fewer teams" disabled={count===2} onClick={()=>setCount(count-1)}>−</button>
  <output aria-label="Number of teams">{count}</output><button type="button" aria-label="More teams" disabled={count===defaults.length} onClick={()=>setCount(count+1)}>+</button></div>
  <div className="teamFields">{selected.map((_,i)=><label key={i} style={{background:teamHues[i%teamHues.length]}}><span><i aria-hidden="true">{mascot(names[i],i)}</i>Team {i+1}</span>
  <input required maxLength={22} value={names[i]} onFocus={e=>e.target.select()} onChange={e=>setNames(names.map((n,j)=>i===j?e.target.value:n))}/></label>)}</div>
  <button type="button" onClick={surprise}><Shuffle/>Surprise us with silly names</button>
  {!valid&&<span role="alert">Give each team a different name.</span>}
  <button className="yellow" disabled={!online||!valid}>Open waiting room <ArrowRight/></button>
  <button type="button" className="flat" onClick={()=>setCount(0)}>Back</button>
 </form>
}
export function Teams({g,hide,self,remove}:{g:Game,hide?:string,self?:string,remove?:(id:string,name:string)=>void}){
 if(!g.names?.length)return null
 return <div className="teams squads">{g.names.map((name,i)=>{
 const members=g.teams[i].filter(id=>id!==hide).map(id=>g.players.find(p=>p.id===id)).filter(p=>!!p)
 return <div key={i} style={{background:teamHues[i%teamHues.length]}}>
 <b><i aria-hidden="true">{mascot(name,i)}</i>{name}</b>{self&&g.teams[i].includes(self)&&<strong> · You</strong>}
 <p>{members.length?members.map(p=>remove?<button type="button" className="member" key={p.id} aria-label={'Remove '+p.name+' from the teams'} onClick={()=>remove(p.id,p.name)}><Face n={p.face}/>{p.name}<X size={14}/></button>:<span key={p.id}><Face n={p.face}/>{p.name}</span>):<span>Waiting for the wheel…</span>}</p>
 </div>})}</div>
}
