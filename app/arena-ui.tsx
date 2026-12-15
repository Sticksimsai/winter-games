import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Flame,Flag,LockKeyhole,Moon,Sun,Eye,EyeOff,Zap} from 'lucide-react'
import {courses,goal,type Ball} from './arena'
import type {Game,Player} from './game'
import {Face} from './art'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,offset:number,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
const color=(i:number)=>['#ffcc41','#6bffde','#ff728d','#b6a1ff','#65d7ff','#ff9c56'][i%6]
function Results({g}:Props){
 const p=g.session!.party!
 if(!p.summary)return null
 return <div className="arenaWin" role="status">{!!p.champions?.length&&<Confetti/>}<strong>{p.summary}</strong>
 {p.champions?.map(id=>g.players.find(x=>x.id===id)?.name).join(' · ')}</div>
}
export function Race(props:Props){
 const {g,self,go,ended}=props,s=g.session!,runs=s.party!.runs!,mine=runs.find(r=>r.id===self?.id)
 const total=useRef(mine?.n||0),last=useRef(0),chain=useRef(0),sending=useRef(false)
 const [number,set]=useState(total.current)
 const player=(id:string)=>g.players.find(x=>x.id===id)!
 const acknowledged=mine?.n||0
 useEffect(()=>{
 if(!mine||ended)return
 async function flush(){
 if(sending.current||total.current<=acknowledged)return
 sending.current=true
 try{await go('tap',{index:total.current,chain:chain.current})}finally{sending.current=false}
 }
 const t=setInterval(flush,185)
 return()=>clearInterval(t)
 },[acknowledged,ended])
 function tap(){
 if(ended||!mine||total.current>=goal)return
 const at=performance.now()
 chain.current=at-last.current<475?chain.current+1:1;last.current=at
 set(++total.current)
 if(chain.current%10===0){try{navigator.vibrate?.(25)}catch{}}
 }
 const leader=[...runs].sort((a,b)=>b.n-a.n)[0]
 return <div className="arena race">
 {leader.n>0&&!ended&&!self&&<b key={leader.id} className="gameFlash">{player(leader.id).name} takes the lead!</b>}
 <div className="raceTitle"><Flag/> First to {goal} taps {leader.n>0&&<> · {player(leader.id).name} leads</>}</div>
 {mine&&!ended&&<button className="tapDisc" onPointerDown={e=>{if(e.button===0){e.preventDefault();tap()}}} onClick={e=>{if(!e.detail)tap()}} aria-label="Tap to race">
 <Zap fill="currentColor"/><strong key={number}>{number||'TAP!'}</strong><small>{number===goal?'Finishing…':chain.current+' in a row'}</small></button>}
 <Results {...props}/>
 <div className="lanes">{runs.map((r,i)=>{
 const n=mine===r&&!ended?Math.max(r.n,number):r.n,who=player(r.id),milestone=Math.floor(r.best/10)
 return <div className="lane" key={r.id}>
 <span><Face n={who.face}/>{who.name}</span><div className="rail"><i style={{width:n/goal*100+'%',backgroundColor:color(i)}}/>
 {milestone>0&&!ended&&<em key={milestone}>{milestone*10} streak!</em>}</div><b>{n}</b><small><Flame fill="#ff8446"/>{r.best}</small></div>
 })}</div>
 <small>Flame shows your best streak. Keep tapping without a pause!</small>
 </div>
}
function Marble({ball,index}:{ball:Ball,index:number}){
 const node=useRef<SVGGElement>(null)
 useEffect(()=>{
 if(!node.current||!ball.path.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const anim=node.current.animate(ball.path.map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),{duration:ball.path.length*38})
 return()=>anim.cancel()
 },[ball.shots])
 return <g ref={node} transform={'translate('+ball.x+' '+ball.y+')'}><circle cy={4} r={15} fill="#062a3f88"/>
 <circle r={15} stroke="#102345" strokeWidth={3} fill={color(index)}/><text y="6" textAnchor="middle" fill="#102345" fontSize="17" fontWeight="900">{index+1}</text></g>
}
export function Golf(props:Props){
 const {g,self,ended,go,offset}=props,p=g.session!.party!,balls=p.balls!,mine=balls.find(b=>b.id===self?.id),course=courses[p.course!]
 const [angle,aim]=useState(0),[power,charge]=useState(.7),[busy,lock]=useState(false),[now,tick]=useState(Date.now)
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return()=>clearInterval(t)},[])
 const ready=!ended&&!busy&&!!mine&&mine.until<=now+offset
 const [hx,hy]=course.hole
 function target(e:PointerEvent<SVGSVGElement>){
 const rect=e.currentTarget.getBoundingClientRect()
 if(!mine||!ready)return
 const dx=(e.clientX-rect.left)*900/rect.width-mine.x,dy=(e.clientY-rect.top)*450/rect.height-mine.y
 aim(Math.atan2(dy,dx));charge(Math.max(.08,Math.min(1,Math.hypot(dx,dy)/630)))
 }
 return <div className="arena golfArena">
 <strong>{course.title} · First in the cup wins</strong>
 <svg className="greens" viewBox="0 0 900 450" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);target(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))target(e)}} aria-label="Mini golf course">
 <defs><pattern id="grass" width="106" height="106" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="106" height="106" fill="#149974"/><rect width="53" height="106" fill="#1bab7c"/></pattern></defs>
 <rect width="900" height="450" fill="url(#grass)"/>
 <circle cx={hx} cy={hy} r="89" fill="#7ddd87" opacity=".76"/>
 <circle cx={hx} cy={hy} r="25" fill="#122640" stroke="white" strokeWidth="4"/>
 <path d={'M'+hx+' '+hy+'v-87'} stroke="white" strokeWidth={6}/><path d={'M'+hx+' '+(hy-90)+'l52 19-52 19z'} fill="#ff365b"/>
 {course.walls.map(([x,y,w,h])=><g key={x}><rect x={x} y={y+10} width={w} height={h} rx="10" fill="#105047"/><rect x={x} y={y} width={w} height={h} rx="10" stroke="#693934" strokeWidth="4" fill="#ffc55b"/></g>)}
 {mine&&ready&&<path d={'M'+mine.x+' '+mine.y+'l'+Math.cos(angle)*power*630+' '+Math.sin(angle)*power*630} stroke="white" strokeWidth={6} strokeDasharray="12 11"/>}
 {balls.map((ball,i)=><Marble key={ball.id} ball={ball} index={i}/>)}
 </svg>
 {mine&&!ended&&<div className="putter">
 <span>Ball {balls.indexOf(mine)+1} · Touch the course to aim</span>
 <label>Power <input type="range" min="5" max="100" value={Math.round(power*100)} onChange={e=>charge(+e.target.value/100)}/>{Math.round(power*100)}%</label>
 <button className="yellow" disabled={!ready} onClick={async()=>{lock(true);try{await go('putt',{index:mine.shots,angle,power})}finally{lock(false)}}}>{ready?'Putt!':'Rolling…'}</button></div>}
 <Results {...props}/>
 <div className="ballKey">{balls.map((b,i)=><span key={b.id}><b style={{background:color(i)}}>{i+1}</b>{g.players.find(x=>x.id===b.id)?.name} · {b.shots}</span>)}</div>
 <small>Bounce off the gold rails. If time runs out, closest wins.</small>
 </div>
}
export function Hidden(props:Props){
 const {g,host,self,go,ended}=props,s=g.session!,p=s.party!,night=p.stage==='night',clues=p.stage==='clues'
 const [show,flip]=useState(false),[busy,lock]=useState(false)
 useEffect(()=>flip(false),[p.step])
 const name=(id:string)=>g.players.find(x=>x.id===id)!
 const alive=self&&p.alive?.includes(self.id)
 const task=night?p.role==='Doctor'?'Choose someone to save.':p.role==='Mafia'?'Choose tonight’s victim.':'Pick a suspect as cover. This won’t count as a vote.':clues?'Give one related clue aloud. Don’t say the secret word.':'Vote for the '+(s.kind==='mafia'?'Mafia':'Imposter')+'.'
 return <div className={'arena undercover '+(night?'midnight':'daylight')}>
 <strong className="phaseHead" key={p.step}>{night?<Moon/>:<Sun/>}{ended?'The reveal':clues?'Give your clues':night?'Night falls':'Discuss & vote'}</strong>
 {p.news&&<b key={p.news} className="phaseNews">{p.news}</b>}
 <Results {...props}/>
 {ended&&p.secret&&<strong>The word was {p.secret}</strong>}
 {alive&&!ended&&<button className="secretPass" aria-pressed={show} onClick={()=>flip(!show)}>
 {show?<EyeOff/>:<LockKeyhole/>}<span>{show?<><strong>{p.role}{p.secret?' · '+p.secret:''}</strong><small>{task}</small></>:'Tap to see your secret role'}</span>{!show&&<Eye/>}</button>}
 {!ended&&<b>{self&&!alive?'Watch the remaining players':clues?'Go in the order below, then ask the host to open voting.':night?'Everyone choose privately on your phone.':'Discuss your suspicions before voting.'}</b>}
 {!ended&&!clues&&<div className="phaseMeter"><i style={{width:(p.count||0)/p.alive!.length*100+'%'}}/><span>{p.count} / {p.alive!.length} locked in</span></div>}
 <div className="suspects">{s.ids.map((id,i)=>{
 const who=name(id),out=!p.alive!.includes(id),pick=alive&&!ended&&!clues&&!out&&(!p.chosen)&&!(id===self?.id&&!(night&&p.role==='Doctor'))
 const label=<><Face n={who.face}/><span>{clues&&!ended?(i+1)+'. ':''}{who.name}<small>{ended?p.roles?.[id]:out?'Out':p.chosen===id?'Locked in':''}</small></span></>
 return pick?<button key={id} disabled={busy} onClick={async()=>{lock(true);try{await go('vote',{pid:id,index:p.step});flip(false)}finally{lock(false)}}}>{label}</button>:<div key={id} className={out&&!ended?'eliminated':''}>{label}</div>
 })}</div>
 {host&&!ended&&<button className="yellow" disabled={!night&&!clues&&!p.count} onClick={()=>go('phase',{index:p.step})}>{clues?'Open voting':night?'End night early':'Count votes now'}</button>}
 </div>
}
