import {useEffect,useRef,type CSSProperties} from 'react'
import {battle,starGoal,stars} from './arena'
import {Face} from './art'
import {Confetti} from './festive'
import type {Game,Player} from './game'

function Mascot({side=2}:{side?:number}){
 const ghost=side===2
 return <svg aria-hidden="true" className="boo" viewBox="0 0 120 120">
 <ellipse cx="60" cy="109" rx="36" ry="6" fill="#13153e55"/>
 <g stroke="#27204c" strokeWidth="4" strokeLinejoin="round">
 <path fill="#fff" d="M22 62Q-2 45 5 76Q9 87 25 82M99 62Q122 40 115 73Q112 84 96 82"/>
 <path fill={ghost?'#faf8ff':side?'#ff9975':'#6df8ff'} d={ghost?'M18 58a42 42 0 0 1 84 0v39q-10 15-21 0q-10-10-21 1q-11 12-21-1q-9-10-21 3Z':'M19 82V40Q19 19 38 19H82Q102 19 102 40V82Q102 101 82 101H38Q19 101 19 82Z'}/>
 <path d="M30 40q3-11 15-11" stroke="#fff" fill="none" strokeLinecap="round" strokeWidth="7"/>
 {!ghost&&<path fill="#ffd559" d="M41 22L34 4L51 12L60 2L70 12L86 4L80 22Z"/>}
 </g>
 {[43,77].map(x=><g key={x}><ellipse cx={x} cy="56" rx="6" ry="9" fill="#241847"/><circle cx={x-1} cy="52" r="2" fill="white"/><ellipse cx={x+(x<60?-9:9)} cy="70" rx="7" ry="4" fill="#ff7092"/></g>)}
 <path d="M48 69Q60 73 72 69Q60 95 48 69" fill="#402556"/><path d="M54 77q6-4 12 0q-6 7-12 0" fill="#ff7092"/>
 </svg>
}
export function ToyPad({g,self,n,tap,ended,online,seconds}:{seconds:number,g:Game,self:Player,n:number,tap:()=>void,ended:boolean,online:boolean}){
 const s=g.session!,ghost=s.kind==='ghosts',side=ghost?2:g.teams.findIndex(t=>t.includes(self.id))
 return <div className={'toyPad teamHue'+side}>
 <header><Face n={self.face}/>{self.name} · {ghost?'Ghost Pop':g.names![side]}</header>
 <strong>{ended?s.party?.summary||'Time’s up!':!online?'Reconnecting…':ghost?'Tap the ghost!':'Drop a block!'}</strong>
 <button aria-label={ghost?'Tap ghost':'Build blocks'} disabled={ended||!online} onPointerDown={e=>{if(e.button===0){e.preventDefault();tap()}}} onClick={e=>{if(!e.detail)tap()}}>
 <Mascot side={side}/>{n>0&&<i key={n}>{ghost?'★':n%2?'+1':'◆'}</i>}</button>
 <b>{n} {ghost?'★':'taps'}</b>
 <small>{ghost?'Watch the stars on TV':'2 taps per block'} · {ended?'Round over':seconds+'s left'}</small>
 </div>
}
function Tower({n}:{n:number}){
 const blocks=Math.floor(n/2),count=blocks?1+(blocks-1)%20:0
 return <div className="toyStack" aria-hidden="true">{n>=40&&<output key={Math.floor(n/40)}>Tower ×{Math.floor(n/40)}!</output>}{Array.from({length:count},(_,i)=><i key={blocks-count+i} style={{gridColumn:1+i%4,gridRow:5-Math.floor(i/4),'--tile':(Math.floor(i/4)*18)+'deg'} as CSSProperties}/>)}</div>
}
export function ToyTV({g,ended,tone}:{g:Game,ended:boolean,tone?:(n:number)=>void}){
 const s=g.session!,p=s.party!,runs=p.runs!,sum=stars(runs),goal=starGoal(runs),ghost=s.kind==='ghosts'
 const beat=Math.floor(sum/(ghost?1:8)),last=useRef(beat)
 useEffect(()=>{if(last.current!==beat){last.current=beat;tone?.([440,554,659,880,659][beat%5])}},[beat,tone])
 const roster=(ids:string[])=><div className="toyRoster">{ids.map(id=>{
 const who=g.players.find(x=>x.id===id)!,n=runs.find(x=>x.id===id)!.n
 return <span key={id}><Face n={who.face}/>{who.name} <b key={n}>{n}</b></span>
 })}</div>
 if(ghost)return <div className="starSky">
 <strong>{ended?p.summary||'Well played!':'Light up the sky together'}</strong>
 <div className="starField">{Array.from({length:Math.min(goal,60)},(_,i)=><i key={i} className={(i+1)*goal<=sum*Math.min(goal,60)?'litStar':''}>★</i>)}</div>
 <div className="booFriends"><Mascot/><b key={sum}>{sum} / {goal} ★</b><Mascot/></div>
 {roster(s.ids)}{sum>=goal&&<Confetti/>}
 </div>
 const {totals,a,b,winner}=battle(g.teams,runs)
 const split=50+38*(a-b)/(a+b+8)
 return <div className="toyBoard">
 <strong role="status">{ended?p.summary||'Time’s up!':winner<0?'Neck and neck!':g.names![winner]+' leads'}</strong>
 <div className="toyField">{g.teams.map((team,i)=><div key={i} className={'toyHalf teamHue'+i}>
 <b>{g.names![i]}</b><span>{(i?b:a).toFixed(1)} per player · {totals[i]} taps</span>
 <Tower n={totals[i]}/>{roster(team)}</div>)}</div>
 <div className="tugRail"><div style={{width:split+'%'}}><span><Mascot side={0}/><b>VS</b><Mascot side={1}/></span></div></div>
 {ended&&winner>=0&&<Confetti/>}
 </div>
}
