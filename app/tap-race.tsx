import {PlayerButton} from './player-menu'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {ToyPad,ToyTV} from './block-party'
import {Crown,Flame,Zap} from 'lucide-react'
import {Face} from './art'
import {Confetti} from './festive'
import {goal,type Run} from './arena'
import type {Game,Player} from './game'

type Props={tone?:(n:number)=>void,g:Game,self?:Player,ended:boolean,online:boolean,offset:number,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
const palette=['#ff6686','#45eada','#ffcd46','#a68aff','#4dc5ff','#ff924f','#c5f55f','#fa81e0']
const badge=(n:number)=>n>=90?'Final push!':n>=70?'Unstoppable!':n>=50?'Halfway there!':n>=30?'On fire!':n>=10?'Keep going!':'Tap the circle!'
function Clock({g,offset}:{g:Game,offset:number}){
 const s=g.session!,end=s.party!.finishAt
 const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
 let frame=0
 function tick(){
 const t=Math.min(s.ends,end??Date.now()+offset)
 if(ref.current)ref.current.textContent=(Math.max(0,t-s.ends+s.duration*1000)/1000).toFixed(3)
 if(!end&&t<s.ends)frame=requestAnimationFrame(tick)
 }
 tick()
 return()=>cancelAnimationFrame(frame)
 },[end,s.ends,offset])
 return <span ref={ref} className="raceClock" role="timer">0.000</span>
}
function Sparks(){
 return <span aria-hidden="true" className="tapSparks">{palette.map((c,i)=><i key={i} style={{backgroundColor:c,'--angle':i*45+'deg'} as CSSProperties}/>)}</span>
}
function Pad({g,self,ended,go,online,offset,mine}:Props&{mine:Run,self:Player}){
 const s=g.session!,p=s.party!
 const total=useRef(mine.n),last=useRef(0),chain=useRef(0),sending=useRef(false)
 const [number,set]=useState(mine.n)
 const taps=useRef<number[]>([]),[pace,speed]=useState(0)
 const current=useRef(mine.n)
 current.current=mine.n
 const n=ended?mine.n:Math.max(number,mine.n)
 const won=p.champions?.includes(self.id)
 const elapsed=Math.max(1,(p.finishAt||s.ends)-s.ends+s.duration*1000)
 const rate=ended?n*1000/elapsed:pace
 async function flush(){
 if(ended||sending.current||total.current<=current.current)return
 sending.current=true
 try{await go('tap',{index:total.current,chain:chain.current})}finally{sending.current=false}
 }
 useEffect(()=>{
 if(ended)return
 const t=setInterval(()=>{
 taps.current=taps.current.filter(t=>performance.now()-t<1000)
 speed(taps.current.length)
 void flush()
 },150)
 return()=>clearInterval(t)
 },[ended,g.epoch])
 function tap(){
 if(ended||!online||Date.now()+offset>=s.ends)return
 total.current=Math.max(total.current,mine.n)
 if(s.kind==='race'&&total.current>=goal)return
 const at=performance.now()
 chain.current=at-last.current<475?chain.current+1:1
 last.current=at;taps.current.push(at)
 set(++total.current)
 if(total.current===goal||total.current===1)void flush()
 if(total.current%10===0){try{navigator.vibrate?.(22)}catch{}}
 }
 if(s.kind!=='race')return <ToyPad seconds={Math.max(0,Math.ceil((s.ends-Date.now()-offset)/1000))} {...{g,self,n,tap,ended,online}}/>
 const message=!online?'Reconnecting…':ended?won?p.champions!.length>1?'Tied!':'You won!':'Race over':n===goal?'Finishing…':badge(n)
 return <div className="racePad" style={{'--heat':Math.min(1,rate/12)} as CSSProperties}>
 <div className="tapPlayer"><Face n={self.face}/>{self.name}<PlayerButton compact/></div>
 <div className="padWatch"><Clock g={g} offset={offset}/><small>seconds</small></div>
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
export function Race(props:Props){
 const {g,self,ended,offset}=props,p=g.session!.party!,runs=p.runs!
 const mine=runs.find(r=>r.id===self?.id)
 if(self&&mine)return <Pad {...props} self={self} mine={mine}/>
 if(g.session!.kind!=='race')return <ToyTV g={g} ended={ended} tone={props.tone}/>
 const max=Math.max(...runs.map(r=>r.n))
 const top=runs.filter(r=>r.n===max&&max>0)
 const player=(id:string)=>g.players.find(x=>x.id===id)!
 const lead=top.length===1?player(top[0].id):undefined
 const count=runs.length,rows=Math.ceil(count/12),columns=Math.ceil(count/rows)
 return <div className="tapArena">
 <div className="raceStrip"><Zap fill="#ffd844"/><strong key={lead?.id}>{ended?lead?lead.name+' wins!':max?'Tied finish':'Race over':lead?lead.name+' leads':'First to '+goal}</strong>
 <Clock g={g} offset={offset}/></div>
 <div className="tapLanes" style={{'--cols':columns,'--rows':rows} as CSSProperties}>
 {runs.map((r,i)=>{
 const who=player(r.id),milestone=Math.floor(r.best/10),first=r.n===max&&max>0
 return <div key={r.id} className={'tapLane'+(first?' ahead':'')} style={{'--team':palette[i%palette.length]} as CSSProperties}>
 <div className="laneTop">{first&&<Crown fill="#ffd844"/>}<b key={r.n}>{r.n}</b></div>
 <div className="tower" role="progressbar" aria-label={who.name} aria-valuenow={r.n} aria-valuemax={goal} aria-valuemin={0}>
 <div className="columnFill" style={{height:r.n/goal*100+'%'}}>{r.n>0&&<i key={r.n}/>}</div>
 {milestone>0&&!ended&&<em key={milestone}>{milestone*10} streak!</em>}
 </div>
 <div className="laneWho"><Face n={who.face}/><b>{who.name}</b></div>
 <small><Flame fill="#ff894a"/>{r.best}</small>
 </div>
 })}
 </div>
 {ended&&max>0&&<Confetti/>}
 </div>
}
