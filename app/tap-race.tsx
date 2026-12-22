import type {CSSProperties} from 'react'
import {Crown,Flame} from 'lucide-react'
import {Face} from './art'
import {goal} from './arena'
import type {Game} from './game'
const palette=['#ff6686','#45eada','#ffcd46','#a68aff','#4dc5ff','#ff924f','#c5f55f','#fa81e0']
export function Lanes({g,ended}:{g:Game,ended:boolean}){
 const runs=g.session!.party!.runs!
 const max=Math.max(...runs.map(r=>r.n))

 const player=(id:string)=>g.players.find(x=>x.id===id)!
 const count=runs.length,rows=Math.ceil(count/12),columns=Math.ceil(count/rows)
 return <div className="tapArena">
 <div className="tapLanes" style={{'--cols':columns,'--rows':rows} as CSSProperties}>
 {runs.map((r,i)=>{
 const who=player(r.id),milestone=Math.floor(r.best/5),first=r.n===max&&max>0
 return <div key={r.id} className={'tapLane'+(first?' ahead':'')} style={{'--team':palette[i%palette.length]} as CSSProperties}>
 <div className="laneTop">{first&&<Crown fill="#ffd844"/>}<b key={r.n}>{r.n}</b></div>
 <div className="tower" role="progressbar" aria-label={who.name} aria-valuenow={r.n} aria-valuemax={goal} aria-valuemin={0}>
 <div className="columnFill" style={{height:r.n/goal*100+'%'}}>{r.n>0&&<i key={r.n}/>}</div>
 {milestone>0&&!ended&&<em key={milestone}>{milestone*5} streak!</em>}
 </div>
 <div className="laneWho"><Face n={who.face}/><b>{who.name}</b></div>
 <small><Flame fill="#ff894a"/>{r.best}</small>
 </div>
 })}
 </div>

 </div>
}
