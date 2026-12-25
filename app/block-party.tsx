import {PlayerButton} from './player-menu'
import {useEffect,useRef,type CSSProperties} from 'react'
import {battle,tugGoal} from './arena'
import {Confetti} from './festive'
import type {Game,Player} from './game'

// Both sides face the knot. The jersey and boots share the team's colours.
function Puller({slot,number,reverse=false}:{slot:number,number:number,reverse?:boolean}){
 const type=slot%6
 const [fur,shade]=[['#ffad4d','#ce5c28'],['#edf6ff','#99b7db'],['#995c43','#65322a'],['#ffc483','#b76a42'],['#faf3e3','#302b42'],['#a3a5c8','#575575']][type]
 const bunny=type===1,pointed=type===0||type===3
 return <svg className="tugPal" viewBox="0 0 150 192" aria-hidden="true">
 <ellipse cx="76" cy="179" rx="64" ry="9" fill="#44204544"/>
 <g stroke="#242044" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
 <path d="M73 135L103 143L117 165M55 131L31 148L28 166" strokeWidth="20" fill="none"/>
 {[14,103].map(x=><g key={x} transform={'translate('+x+' 159)'}><path d="M0 16V1H24Q42 7 36 18H2Z" fill="var(--toyDark)"/><path d="M3 13H34" stroke="white" strokeWidth="4"/></g>)}
 <g className="tugLean">
 <path d="M50 110Q15 114 9 88Q-9 125 41 136" fill={fur}/>
 <path d="M36 92Q77 73 86 101L96 128Q77 151 36 140Q22 114 36 92Z" fill="var(--toyDark)"/>
 <path d="M33 99Q35 87 50 88L87 96L86 124L41 136Z" fill="var(--toy)" stroke="none"/>
 <text transform={reverse?'translate(112 0) scale(-1 1)':undefined} x="56"  y="126" fontSize="23" fontWeight="900" fill="#20204a" stroke="none" textAnchor="middle">{number}</text>
 <g transform="rotate(-9 55 74)">
 {[25,84].map(x=><g key={x} transform={'translate('+x+' 42)'}>
 {bunny?<><rect x="-11" y="-39" width="22" height="49" rx="11" fill={fur}/><path d="M0-26V-7" stroke="#ff99a6" strokeWidth="8"/></>:pointed?<path d="M-16 6L-10-27L15 1Z" fill={fur}/>:<circle r="16" fill={shade}/>}
 </g>)}
 <path d="M13 62Q14 30 54 30Q93 26 99 58Q109 91 79 98Q35 110 16 88Q8 78 13 62Z" fill={fur}/>
 <path d="M13 55Q48 42 98 53L96 42Q52 30 16 44Z" fill="var(--toy)" strokeWidth="3"/>
 {type===3&&<path d="M31 55L24 67M41 54L36 65" stroke={shade}/>}
 <ellipse cx="75" cy="84" rx="24" ry="13" fill="#fff4dc" stroke="none"/>
 {[56,88].map(x=><g key={x}>{type===4&&<ellipse cx={x} cy="68" rx="12" ry="11" fill={shade} stroke="none"/>}
 <ellipse cx={x} cy="68" rx="5" ry="7" fill="#241e3a" stroke="none"/><circle cx={x+1} cy="65" r="2" fill="#fff" stroke="none"/></g>)}
 <path d="M69 78H80L75 82Z" fill="#231b36" strokeWidth="3"/><path d="M75 83Q80 91 86 85M75 83Q73 90 66 87" fill="none" strokeWidth="3"/>
 <ellipse cx="38" cy="79" rx="9" ry="5" fill="#ff8585" stroke="none"/>
 </g>
 </g>
 <path d="M78 111L98 120L132 116M60 105L78 121L103 116" strokeWidth="19" fill="none"/>
 <path d="M78 111L98 120L132 116M60 105L78 121L103 116" stroke="var(--toy)" strokeWidth="12" fill="none"/>
 <path d="M0 116H150" stroke="#8f4925" strokeWidth="13"/>
 <path d="M0 114H150" stroke="#f7bd68" strokeWidth="7" strokeDasharray="6 5"/>
 {[101,131].map(x=><g key={x}><rect x={x-10} y="104" rx="9" width="21" height="24" fill={fur} strokeWidth="4"/><path d={'M'+x+' 110v7'} stroke={shade} strokeWidth="3"/></g>)}
 </g>
 </svg>
}
export function ToyPad({g,self,n,tap,ended,online,seconds}:{seconds:number,g:Game,self:Player,n:number,tap:()=>void,ended:boolean,online:boolean}){
 const side=g.teams.findIndex(t=>t.includes(self.id))
 return <div className={'toyPad teamHue'+side}>
 <div><Puller slot={g.teams[side].indexOf(self.id)+side*3} number={g.session!.ids.indexOf(self.id)+1}/>{self.name} · {g.names![side]}<PlayerButton compact/></div>
 <strong>{ended?g.session!.party?.summary||'Time’s up!':!online?'Reconnecting…':'Tap to pull!'}</strong>
 <button aria-label="Pull rope" disabled={ended||!online} onPointerDown={e=>{if(e.button===0){e.preventDefault();tap()}}} onClick={e=>{if(!e.detail)tap()}}>
 PULL{n>0&&<i key={n}>+1</i>}</button>
 <b>{n} pulls</b><small>{ended?'Round over':seconds+'s left'}</small>
 </div>
}
export function ToyTV({g,ended,tone}:{g:Game,ended:boolean,tone?:(n:number)=>void}){
 const p=g.session!.party!,runs=p.runs!
 const teams=g.teams.map(t=>t.filter(id=>runs.some(r=>r.id===id)))
 const {totals,a,b,winner}=battle(teams,runs)
 const beat=Math.floor((totals[0]+totals[1])/12),last=useRef(beat)
 useEffect(()=>{if(last.current!==beat){last.current=beat;tone?.(winner===0?236:315)}},[beat,tone])
 const shift=Math.max(-12,Math.min(12,(b-a)*12/tugGoal))
 const crowded=teams.some(team=>team.length>4||team.some(id=>(g.players.find(x=>x.id===id)?.name.length||0)>9))
 const size=Math.min(11,30/Math.max(...teams.map(t=>t.length)))
 const player=(id:string)=>g.players.find(x=>x.id===id)!
 return <div className="tugMatch">
 <div className="pullScore">{teams.map((team,i)=><div key={i} className={'teamHue'+i}><b>{g.names![i]}</b> {totals[i]} pulls</div>)}</div>
 <strong role="status">{ended?p.summary||'Time’s up!':winner<0?'PULL!':g.names![winner]+' leads by '+Number(Math.abs(a-b).toFixed(1))+' per player'}</strong>
 <div className="ropeGauge"><i style={{left:50+shift*3.9+'%'}}/></div>
 <div className="tugGround">
 <svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><circle cx="590" cy="80" r="62" fill="#fff7bc"/>
 <path fill="#75aab1" d="M0 170L125 36L260 130L411 61L621 179L826 69L900 129L1050 25L1200 142V300H0Z"/>
 <path fill="#439881" d="M0 110Q180 70 480 190Q800 68 1200 140V300H0Z"/>
 <path fill="#98d153" d="M0 173Q670 155 1200 173V300H0Z"/>
 <path fill="#e8ad65" d="M0 208H1200V254H0Z"/></svg>
 <div className="tugLine"/><div className="ropeGroup" style={{transform:'translateX('+shift+'%)','--figure':size+'cqw'} as CSSProperties}>
 {teams.map((team,i)=>team.map((id,j)=>{
 const r=runs.find(x=>x.id===id)!
 return <div className={'puller teamHue'+i} key={id} style={{left:(50+(i?1:-1)*(6+(j+.5)*30/team.length))+'%'}}>
 <div className="pullBody" key={r.n} data-pulled={r.n>0}><Puller reverse={i===1} slot={j+i*3} number={g.session!.ids.indexOf(id)+1}/></div>
 <span>{crowded?'#'+(g.session!.ids.indexOf(id)+1):player(id).name+' · '+r.n}</span>
 </div>
 }))}
 <div className="hemp"/><div className="ribbon"/>
 </div></div>
 {crowded&&<div className="pullRoster">{teams.map((team,i)=><div key={i} className={'teamHue'+i}>{team.map(id=><span key={id}>#{g.session!.ids.indexOf(id)+1} {player(id).name} · {runs.find(r=>r.id===id)!.n}</span>)}</div>)}</div>}
 <small>Pull the ribbon to your line · {tugGoal} pulls ahead per player</small>
 {ended&&winner>=0&&<Confetti/>}
 </div>
}
