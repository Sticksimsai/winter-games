import {ToyPad} from './block-party'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {PlayerButton} from './player-menu'
import {Confetti} from './festive'
import type {Player} from './game'
import {Crown,Flame,Timer,Flag} from 'lucide-react'
import {Face} from './art'
import {goal} from './arena'
import type {Game} from './game'
const palette=['#ff6686','#45eada','#ffcd46','#a68aff','#4dc5ff','#ff924f','#c5f55f','#fa81e0']
const badge=(n:number)=>n>=90?'Final push!':n>=70?'Unstoppable!':n>=50?'Halfway there!':n>=30?'On fire!':n>=10?'Keep going!':'Tap the circle!'
function Clock({g,now}:{g:Game,now:()=>number}){
 const s=g.session!,end=s.party!.finishAt
 const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
 let frame=0
 function tick(){
 const t=Math.min(s.ends,end??now())
 if(ref.current)ref.current.textContent=(Math.max(0,t-s.ends+s.duration*1000)/1000).toFixed(3)
 if(!end&&t<s.ends)frame=requestAnimationFrame(tick)
 }
 tick()
 return()=>cancelAnimationFrame(frame)
 },[end,s.ends,now])
 return <span ref={ref} className="raceClock" role="timer">0.000</span>
}
function Sparks(){
 return <span aria-hidden="true" className="tapSparks">{palette.map((c,i)=><i key={i} style={{backgroundColor:c,'--angle':i*45+'deg'} as CSSProperties}/>)}</span>
}
export function TapPad({tug,g,self,now,send,ended,won,tied,online}:{tug:boolean,g:Game,self:Player,now:()=>number,send:(total:number,chain:number)=>Promise<unknown>,ended:boolean,won:boolean,tied:boolean,online:boolean}){
 const s=g.session!,p=s.party!,mine=p.runs!.find(r=>r.id===self.id)!
 const total=useRef(mine.n),last=useRef(-500),chain=useRef(mine.chain),sending=useRef(false)
 const taps=useRef<number[]>([]),[pace,speed]=useState(0)
 const [number,set]=useState(mine.n)
 const n=ended?mine.n:Math.max(number,mine.n)
 const elapsed=Math.max(1,(p.finishAt||s.ends)-s.ends+s.duration*1000)
 const rate=ended?n*1000/elapsed:pace
 const current=useRef(mine.n)
 current.current=mine.n
 // Send a running total. Retrying a request cannot count the same touch twice.
 async function flush(){
 if(ended||sending.current||total.current<=current.current)return
 sending.current=true
 try{await send(total.current,chain.current)}catch{/* retry with the latest total */}finally{sending.current=false}
 }
 useEffect(()=>{
 if(ended)return
 const t=setInterval(()=>{
 taps.current=taps.current.filter(t=>performance.now()-t<1000)
 speed(taps.current.length)
 void flush()
 },100)
 return()=>clearInterval(t)
 },[ended,g.epoch])
 function tap(){
 if(ended||!online||now()>=s.ends)return
 total.current=Math.max(total.current,mine.n)
 if(!tug&&total.current>=goal)return
 const at=performance.now()
 chain.current=at-last.current<475?chain.current+1:1
 last.current=at;taps.current.push(at)
 set(++total.current)
 if(total.current===goal||total.current===1)void flush()
 if(total.current%10===0){try{navigator.vibrate?.(22)}catch{}}
 }
 if(tug)return <ToyPad seconds={Math.max(0,Math.ceil((s.ends-now())/1000))} {...{g,self,n,tap,ended,online}}/>
 const message=!online?'Reconnecting…':ended?won?tied?'Tied!':'You won!':'Race over':n===goal?g.names?.length?'Team racing…':'Finishing…':badge(n)
 return <div className="racePad" style={{'--heat':Math.min(1,rate/12)} as CSSProperties}>
 <div className="tapPlayer"><Face n={self.face}/>{self.name}<PlayerButton compact/></div>
 <div className="padWatch"><Clock g={g} now={now}/><small>seconds</small></div>
 <div className="padCentre">
 <button type="button" className="tapTarget" aria-label={'Tap to race, '+n+' of '+goal} disabled={ended||!online||n===goal}
 onPointerDown={e=>{if(e.button===0){e.preventDefault();tap()}}} onClick={e=>{if(e.detail===0)tap()}}>
 <svg viewBox="0 0 240 240" aria-hidden="true">
 <circle cx="120" cy="120" r="109" stroke="#fff6" strokeWidth="10" fill="none"/>
 <circle className="tapArc" cx="120" cy="120" r="109" pathLength="100" strokeDasharray={n+' 100'} strokeLinecap="round" transform="rotate(-90 120 120)" fill="none" stroke="#fff" strokeWidth="10"/>
 </svg>
 <span className="tapCore"><b key={n}>{n}</b><small>{n===goal?'Complete!':ended?'taps':(goal-n)+' to go'}</small></span>
 {n>0&&<Sparks key={n}/>}
 </button>
 <strong key={message} role="status">{message}</strong>
 </div>
 <div className="tapSpeed"><span>{rate.toFixed(1)} taps/sec{ended?' average':''}</span><div><i style={{width:Math.min(100,rate/15*100)+'%'}}/></div>
 <small>{ended?'Best streak · '+mine.best:s.rounds&&s.rounds>1?'Round '+s.leg+' of '+s.rounds:'First to '+goal}</small></div>
 {won&&<Confetti/>}
 </div>
}
export function Lanes({g,ended,seconds,leader,winning}:{g:Game,ended:boolean,seconds:number,leader:string,winning:string[]}){
 const session=g.session!,party=session.party!,runs=party.runs!
 const count=runs.length,rows=Math.max(1,Math.ceil(count/12)),columns=Math.ceil(count/rows)
 const teams=!!g.names?.length
 const best=Math.max(0,...runs.map(r=>r.n))
 const elapsed=Math.max(0,party.finishAt!-session.ends+session.duration*1000)
 const title=ended?party.summary!.startsWith('Draw')?leader:party.summary:leader
 return <>
 <div className="sprintHud">
  <div><Flag fill="currentColor"/><div>Tap Race<small>First to {goal}{session.rounds&&session.rounds>1?' · '+session.leg+'/'+session.rounds:''}</small></div></div>
  <div className="sprintLead" aria-live="polite"><Crown fill="currentColor"/><div>
   <small>{ended?'Final result':best?teams?'Team leader':'In front':'Get tapping'}</small>
   <span key={title}>{title}</span>
  </div></div>
  <div className={!ended&&seconds<=10?'sprintUrgent':''}><Timer/><div><small>{ended?'Race time':'Time left'}</small>
   {ended?(elapsed/1000).toFixed(2)+'s':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
  </div></div>
 </div>
 <div className={'tapArena'+(rows>1?' sprintPacked':'')} style={{'--cols':columns,'--rows':rows} as CSSProperties}>
 {runs.map((r,i)=>{
 const who=g.players.find(x=>x.id===r.id)!,team=g.teams?.findIndex(t=>t.includes(r.id))??-1
 const first=best>0&&winning.includes(r.id),milestone=Math.floor(r.best/10)
 const color=palette[(teams&&team>=0?team:i)%palette.length]
 return <div key={r.id} className={'sprintLane'+(first?' front':'')} style={{'--paint':color} as CSSProperties}>
  <div className="sprintCount"><b>{r.n}</b></div>
  <div className="sprintGauge" role="progressbar" aria-label={who.name} aria-valuenow={r.n} aria-valuemax={goal} aria-valuemin={0}>
   <div style={{transform:'scaleY('+r.n/goal+')'}}/>
   {milestone>0&&!ended&&<em key={milestone}><Flame fill="currentColor"/>{milestone*10}</em>}
  </div>
  <div className="sprintBadge"><Face n={who.face}/>{first&&<Crown fill="#ffdb49"/>}</div>
  <b className="sprintName" style={{fontSize:'min('+Math.min(20,147/who.name.length)+'cqw,var(--nameSize))'}}>{who.name}</b>
 </div>
 })}
 </div>
 {ended&&best>0&&<Confetti/>}
 </>
}
