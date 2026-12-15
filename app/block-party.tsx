import {useEffect,useRef,type CSSProperties} from 'react'
import {battle,tugGoal} from './arena'
import {Face} from './art'
import {Confetti} from './festive'
import type {Game,Player} from './game'

export function ToyPad({g,self,n,tap,ended,online,seconds}:{seconds:number,g:Game,self:Player,n:number,tap:()=>void,ended:boolean,online:boolean}){
 const side=g.teams.findIndex(t=>t.includes(self.id))
 return <div className={'toyPad teamHue'+side}>
 <div><Face n={self.face}/>{self.name} · {g.names![side]}</div>
 <strong>{ended?g.session!.party?.summary||'Time’s up!':!online?'Reconnecting…':'Tap to pull!'}</strong>
 <button aria-label="Pull rope" disabled={ended||!online} onPointerDown={e=>{if(e.button===0){e.preventDefault();tap()}}} onClick={e=>{if(!e.detail)tap()}}>
 PULL{n>0&&<i key={n}>+1</i>}</button>
 <b>{n} pulls</b><small>{ended?'Round over':seconds+'s left'}</small>
 </div>
}
export function ToyTV({g,ended,tone}:{g:Game,ended:boolean,tone?:(n:number)=>void}){
 const p=g.session!.party!,runs=p.runs!
 const {totals,a,b,winner}=battle(g.teams,runs)
 const beat=Math.floor((totals[0]+totals[1])/12),last=useRef(beat)
 useEffect(()=>{if(last.current!==beat){last.current=beat;tone?.(winner===0?236:315)}},[beat,tone])
 const shift=Math.max(-12,Math.min(12,(b-a)*12/tugGoal))
 const size=Math.min(7,30/Math.max(...g.teams.map(t=>t.length)))
 const player=(id:string)=>g.players.find(x=>x.id===id)!
 return <div className="tugMatch">
 <div className="pullScore">{g.teams.map((team,i)=><div key={i} className={'teamHue'+i}><b>{g.names![i]}</b> {totals[i]} pulls</div>)}</div>
 <strong role="status">{ended?p.summary||'Time’s up!':winner<0?'PULL!':g.names![winner]+' leads by '+Number(Math.abs(a-b).toFixed(1))+' per player'}</strong>
 <div className="tugGround">
 <svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><circle cx="590" cy="80" r="62" fill="#fff7bc"/>
 <path fill="#75aab1" d="M0 170L125 36L260 130L411 61L621 179L826 69L900 129L1050 25L1200 142V300H0Z"/>
 <path fill="#439881" d="M0 110Q180 70 480 190Q800 68 1200 140V300H0Z"/>
 <path fill="#98d153" d="M0 173Q670 155 1200 173V300H0Z"/>
 <path fill="#e8ad65" d="M0 208H1200V254H0Z"/></svg>
 <div className="tugLine"/><div className="ropeGroup" style={{transform:'translateX('+shift+'%)','--figure':size+'cqw'} as CSSProperties}>
 {g.teams.map((team,i)=>team.map((id,j)=>{
 const r=runs.find(x=>x.id===id)!
 return <div className={'puller teamHue'+i} key={id} style={{left:(50+(i?1:-1)*(6+(j+.5)*30/team.length))+'%'}}>
 <div className="pullBody" key={r.n}><div className="pullLegs"/><div className="pullShirt"/><Face n={player(id).face}/></div>
 <span>{player(id).name} · {r.n}</span>
 </div>
 }))}
 <div className="hemp"/><div className="ribbon"/>
 </div></div>
 <small>Pull the ribbon to your line · 25 pulls ahead per player</small>
 {ended&&winner>=0&&<Confetti/>}
 </div>
}
