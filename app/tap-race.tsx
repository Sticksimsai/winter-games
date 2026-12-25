import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {PlayerButton} from './player-menu'
import {Confetti} from './festive'
import type {Player} from './game'
import {Crown,Flame} from 'lucide-react'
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
export function TapPad({g,self,now,send,ended,won,tied,online}:{g:Game,self:Player,now:()=>number,send:(total:number,chain:number)=>Promise<unknown>,ended:boolean,won:boolean,tied:boolean,online:boolean}){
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
 if(total.current>=goal)return
 const at=performance.now()
 chain.current=at-last.current<475?chain.current+1:1
 last.current=at;taps.current.push(at)
 set(++total.current)
 if(total.current===goal||total.current===1)void flush()
 if(total.current%10===0){try{navigator.vibrate?.(22)}catch{}}
 }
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
