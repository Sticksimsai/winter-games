import {memo,useEffect,useRef,useState,type PointerEvent} from 'react'
import {ArrowBigUp,Flag,Gamepad2} from 'lucide-react'
import {bumpers,bumperY,gates,pads,paints,posts,runners,spawn,type Frame} from './course'
import {Confetti} from './festive'
import type {Game,Player} from './game'

type Props={audioToggle?:()=>void,audible?:boolean,g:Game,self?:Player,ended:boolean,host:boolean,seconds:number,tone?:(n:number)=>void,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
const Critter=memo(function Critter({n}:{n:number}){
 const c=paints[n]
 return <g stroke="#21224a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill={c}>
 {n===0&&<path d="M-19 -8l-1-17 16 11h9l15-11-1 19"/>}
 {n===1&&<><circle cx="-11" cy="-14" r="9"/><circle cx="11" cy="-14" r="9"/></>}
 {n===2&&<><ellipse cx="-8" cy="-17" rx="6" ry="14"/><ellipse cx="8" cy="-17" rx="6" ry="14"/></>}
 {n===3&&<path d="M0-10Q-20-10-17-25Q-3-26 0-15Q2-30 17-28Q14-12 0-10" fill="#5cf898"/>}
 {n===4&&<path d="M0-11V-24m-7-2a7 7 0 1 0 14 0a7 7 0 1 0-14 0" fill="#ffec62"/>}
 {n===5&&<g fill="#35305b"><circle cx="-16" cy="-13" r="9"/><circle cx="16" cy="-13" r="9"/></g>}
 {n===6&&<path d="M-16-8l-1-16 10 7L0-30l8 13 11-7-3 16" fill="#ff9848"/>}
 {n===7&&<path d="M-13-9Q-22-27-9-25L0-19 11-27Q23-27 13-8" fill="#ff5579"/>}
 <g fill="#292852"><ellipse cx="-10" cy="18" rx="7" ry="5"/><ellipse cx="10" cy="18" rx="7" ry="5"/></g>
 <ellipse cx="-20" cy="6" rx="6" ry="7"/><ellipse cx="20" cy="6" rx="6" ry="7"/>
 <rect x="-20" y="-16" width="40" height="34" rx="15"/>
 <path d="M-14-8Q-9-14 1-12" fill="none" stroke="#fff9" strokeWidth="3"/>
 <rect x="-16" y="-8" rx="10" width="32" height="21" fill={n===4?'#292958':'#fff6df'} stroke="none"/>
 {[-1,1].map(x=><g key={x} transform={'translate('+x*8+' 0)'} stroke="none">
 {n===5&&<circle r="6" fill="#302751"/>}
 <ellipse rx="2.7" ry="4" fill={n===4||n===5?'white':'#211933'}/><ellipse cy="6" rx="3" ry="1.6" fill="#ff9285"/></g>)}
 <path d="M-3 4q3 4 6 0" fill="none" stroke={n===4?'white':'#211933'}/>
 </g>
})
function Icon({n}:{n:number}){return <svg aria-hidden="true" viewBox="-29 -34 58 60"><Critter n={n}/></svg>}
export function Outfits({chosen,choose}:{chosen:number,choose:(n:number)=>Promise<void>}){
 const [busy,set]=useState(false)
 return <div className="costumes"><strong>Choose your racer</strong><div>{runners.map((name,n)=>
 <button key={name} disabled={busy} aria-pressed={chosen===n} onClick={async()=>{set(true);try{await choose(n)}finally{set(false)}}}><Icon n={n}/>{name}</button>)}</div>
 <small>Watch the TV. Steer with your thumb and tap Jump with the other hand.</small></div>
}
function Remote({g,self,ended,seconds,tone}:Props&{self:Player}){
 const s=g.session!,i=s.ids.indexOf(self.id),skin=s.skins?.[self.id]??i%8
 const stick=useRef({x:0,y:0}),finger=useRef<number|null>(null),seq=useRef(0),lastJump=useRef(-1000),jumpId=useRef(0)
 const [pos,move]=useState(stick.current),[link,status]=useState('Connecting…')
 function send(jump=false){
 if(ended)return
 const at=seq.current=Math.max(Date.now(),seq.current+1)
 if(jump)jumpId.current=at
 const {x,y}=stick.current
 fetch('/controls',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:localStorage.aminPlayer,epoch:g.epoch,x,y,seq:at,jump:performance.now()-lastJump.current<350?jumpId.current:0}),signal:AbortSignal.timeout(1800)})
 .then(r=>{if(r.ok)status('Connected');else if(seq.current===at)status('Syncing…')}).catch(()=>status('Reconnecting…'))
 }
 function release(){
 finger.current=null;stick.current={x:0,y:0};move(stick.current);send()
 }
 function steer(e:PointerEvent<HTMLDivElement>){
 if(ended||finger.current!==e.pointerId)return
 const r=e.currentTarget.getBoundingClientRect()
 const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=Math.hypot(dx,dy)
 const scale=Math.max(len,r.width*.32)
 const v=len<r.width*.06?{x:0,y:0}:{x:dx/scale,y:dy/scale}
 const change=Math.hypot(v.x-stick.current.x,v.y-stick.current.y)
 stick.current=v;move(v)
 if(change>.4)send()
 }
 useEffect(()=>{
 if(ended)return
 send()
 let tick=0
 const timer=setInterval(()=>{if(finger.current!==null||++tick%12===0)send()},110)
 window.addEventListener('blur',release)
 return()=>{clearInterval(timer);window.removeEventListener('blur',release)}
 },[ended])
 function leap(){
 if(ended||performance.now()-lastJump.current<220)return
 lastJump.current=performance.now();send(true);tone?.(742)
 try{navigator.vibrate?.(24)}catch{}
 }
 return <div className="dashRemote">
 <div className="remoteTag"><Icon n={skin}/><span>#{i+1} {self.name}<small>{runners[skin]} · {ended?'Finished':link}</small></span><b>{seconds}s</b></div>
 <div className="padsArea">
 <div className="dashStick" aria-label="Move in any direction" onPointerDown={e=>{
 if(finger.current!==null||ended)return
 e.currentTarget.setPointerCapture(e.pointerId);finger.current=e.pointerId;steer(e)
 }} onPointerMove={steer} onLostPointerCapture={e=>{if(finger.current===e.pointerId)release()}}>
 <span>▲</span><span>▶</span><span>▼</span><span>◀</span><i style={{transform:'translate('+pos.x*140+'%,'+pos.y*140+'%)'}}/>
 </div>
 <button disabled={ended} className="leap" onPointerDown={e=>{e.preventDefault();leap()}} onClick={e=>{if(!e.detail)leap()}}><ArrowBigUp fill="white"/>Jump</button>
 </div>
 <div className="remoteHelp"><Gamepad2/>{ended?'Look at the TV for results':'Turn sideways · Watch the TV'}</div>
 </div>
}

const Track=memo(function Track(){
 const route='M106 536H1084V320H116V104H1092'
 return <>
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#52d4ff"/><stop offset=".6" stopColor="#b1e5ff"/><stop offset="1" stopColor="#ffbed9"/></linearGradient>
 <linearGradient id="runway"><stop stopColor="#38cbe8"/><stop offset=".55" stopColor="#548afa"/><stop offset="1" stopColor="#9472f6"/></linearGradient>
 <pattern id="checks" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="white"/><path d="M0 0h12v12H0ZM12 12h12v12H12Z" fill="#29204b"/></pattern>
 <pattern id="foam" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="22" height="22" fill="#ff357d"/><rect width="9" height="22" fill="#ff98bc"/></pattern>
 <g id="puff" fill="white"><ellipse rx="84" ry="24"/><circle cy="-18" r="39"/><circle cx="42" cy="-10" r="25"/><circle cx="-47" cy="-7" r="28"/></g>
 </defs>
 <rect width="1200" height="640" fill="url(#sky)"/>
 {[0,1,2,3,4,5,6,7,8].map(i=><use key={i} href="#puff" x={i*437%1200} y={i%2?241:454} opacity=".7"/>)}
 <g fill="none" strokeLinejoin="round" strokeLinecap="round">
 <path d={route} stroke="#37336c" strokeWidth="166" transform="translate(0 14)"/>
 <path d={route} stroke="#ee609d" strokeWidth="162" transform="translate(0 10)"/>
 <path d={route} stroke="white" strokeWidth="162"/>
 <path d={route} stroke="#ffbb48" strokeWidth="154" strokeDasharray="21 24"/>
 <path d={route} stroke="url(#runway)" strokeWidth="140"/>
 <path d={route} stroke="#ffffff38" strokeWidth="5" strokeDasharray="16 18"/>
 </g>
 {[[245,536,0],[507,536,0],[790,536,0],[1084,428,-90],[968,320,180],[690,320,180],[116,212,-90],[218,104,0],[589,104,0],[838,104,0]].map(([x,y,a])=><path key={x} transform={'translate('+x+' '+y+') rotate('+a+')'} d="M-10-18L8 0-10 18" stroke="#ffffffaa" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none"/>)}
 {posts.map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+')'}><circle r="48" fill="#23387855"/><text y="10" textAnchor="middle" fontSize="32" fill="white">{i===0?'←':'→'}</text></g>)}
 {pads.map(([x,y])=><g key={x} transform={'translate('+x+' '+y+') rotate('+(y===320?180:0)+')'}><rect x="-33" y="-42" width="66" height="84" rx="15" fill="#ffab12" stroke="#fff4a1" strokeWidth="4"/><path className="boostArrow" d="M-22-24L-4 0-22 24M1-24L19 0 1 24" fill="none" stroke="#fff" strokeWidth="10"/></g>)}
 {gates.map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}><rect x="-14" y="-62" width="28" height="136" rx="12" fill="#43155966"/><rect x="-14" y="-74" width="28" height="140" rx="12" fill="url(#foam)" stroke="#ad2666" strokeWidth="3"/><rect x="-10" y="-72" width="6" height="128" rx="3" fill="#fff8"/></g>)}
 <rect x="1068" y="35" width="36" height="138" fill="url(#checks)"/>
 <text x="1123" y="116" fill="white" fontSize="36">🏁</text>
 <g fill="#1b3569" fontSize="22" textAnchor="middle"><text x="600" y="220">JUMP THE PINK BARS</text><text x="600" y="438">YELLOW ARROWS BOOST YOUR SPEED</text></g>
 </>
})
function CourseTV({g,host,seconds,ended,go,tone,audioToggle,audible}:Props){
 const s=g.session!,people=s.ids.map(id=>g.players.find(x=>x.id===id)!)
 const [frame,paint]=useState<Frame>(()=>({players:s.ids.map((_,i)=>spawn(i)),t:0,winner:-1,done:false}))
 const [linked,connect]=useState(false)
 const previous=useRef(frame),audio=useRef(tone)
 audio.current=tone
 useEffect(()=>{
 const events=new EventSource('/circuit?epoch='+g.epoch)
 events.onmessage=e=>{
 const next=JSON.parse(e.data) as Frame
 if(next.players.length!==s.ids.length)return
 const old=previous.current
 if(!old.done&&next.done)audio.current?.(988)
 else if(next.players.some((b,i)=>b.hit>old.players[i].hit))audio.current?.(124)
 else if(next.players.some((b,i)=>b.jump>old.players[i].jump))audio.current?.(620)
 else if(next.players.some((b,i)=>b.boost>next.t&&old.players[i].boost<=old.t))audio.current?.(840)
 previous.current=next;connect(true);paint(next)
 }
 events.onerror=()=>connect(false)
 return()=>events.close()
 },[g.epoch])
 const finished=ended||frame.done
 const win=people[frame.winner]
 const ranked=frame.players.map((b,i)=>({i,progress:b.progress})).sort((a,b)=>b.progress-a.progress)
 const best=win||(ranked[0].progress>ranked[1].progress?people[ranked[0].i]:undefined)
 const skin=(i:number)=>s.skins?.[s.ids[i]]??i%8
 const stopped=useRef(false)
 useEffect(()=>{
 if(host&&frame.done&&!ended&&!stopped.current){stopped.current=true;void go('stop')}
 },[frame.done,ended,host])
 return <section className="circuitTV">
 <div className="courseTop"><strong><Flag/>Cloud Circuit</strong><span>{!linked?'Connecting…':finished?'Finish':seconds+'s'}</span>
 {audioToggle&&<button onClick={audioToggle}>{audible?'Mute':'Enable sound'}</button>}
 {host&&!finished&&<button onClick={()=>go('stop')}>End race</button>}</div>
 <div className="dashStrip">{people.map((who,i)=><div key={who.id}><Icon n={skin(i)}/><span>#{i+1} {who.name}<i style={{width:Math.round(frame.players[i].progress/3*100)+'%',background:paints[skin(i)]}}/></span></div>)}</div>
 <svg className="skyMap" viewBox="0 0 1200 640" aria-label="Shared obstacle course">
 <Track/>
 {bumpers.map(([x],i)=><g key={x} transform={'translate('+x+' '+bumperY(i,frame.t)+')'}>
 <ellipse rx="31" ry="22" cy="13" fill="#29245166"/><circle r="27" fill="#ed387d" stroke="#a92464" strokeWidth="4"/><circle cy="-6" r="25" fill="#ff6691" stroke="#ffbbd3" strokeWidth="3"/><path d="M-13-10l26 0M0-23v26" transform={'rotate('+frame.t*160+')'} stroke="white" strokeWidth="8" strokeLinecap="round"/></g>)}
 {frame.players.map((b,i)=><g key={i} transform={'translate('+b.x+' '+b.y+')'}>
 <ellipse rx={21-b.z*.1} ry="9" cy="6" opacity=".33" fill="#161043"/>
 {b.boost>frame.t&&<path d={'M0 0l'+(-b.dx*.18)+' '+(-b.dy*.18)} stroke="#ffef88" strokeWidth="13" strokeLinecap="round"/>}
 <g transform={'translate(0 '+(-12-b.z)+')'}>
 <g transform={'scale('+b.side+' 1) rotate('+(b.stun>frame.t?frame.t*600:Math.sin(frame.t*20)*Math.min(8,Math.hypot(b.dx,b.dy)*.04))+')'}><Critter n={skin(i)}/></g>
 <rect x="-15" y="9" width="30" height="22" rx="9" fill="#192355" stroke="white" strokeWidth="1.5"/>
 <text y="26" fontSize="17" textAnchor="middle" fill="white">{i+1}</text>
 {b.stun>frame.t&&<text x="-18" y="-30" fontSize="25">💥</text>}
 </g></g>)}
 </svg>
 {finished&&<div className="dashResult"><strong>{best?best.name+(win?' wins!':' is ahead!'):'Race over'}</strong>
 {win&&<Confetti/>}
 {host?<div>
 {best&&<button className="yellow" onClick={()=>go('award',{pid:best.id,round:g.round})}>Confirm win · +3</button>}
 <button onClick={()=>go('skip')}>No points</button><button onClick={()=>go('replay')}>Race again</button><button onClick={()=>go('close')}>Game menu</button>
 </div>:<span>Waiting for the host</span>}</div>}
 </section>
}
export function Circuit(props:Props){
 return props.self?<Remote {...props} self={props.self}/>:<CourseTV {...props}/>
}
