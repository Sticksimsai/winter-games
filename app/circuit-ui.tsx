import {memo,useEffect,useRef,useState,type PointerEvent} from 'react'
import {ChevronsUp,Flag,Gamepad2,Flame,HelpCircle,X,Move} from 'lucide-react'
import {bumpers,bumperY,rotation,rows,sweepers,gates,pads,paints,posts,runners,spawn,type Frame} from './course'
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
export function CourseGuide(){
 const [open,show]=useState(false)
 return <><button type="button" className="yellow" onClick={()=>show(true)}><HelpCircle/>How to play</button>{open&&<RaceHelp ready close={()=>show(false)}/>}</>
}
function RaceHelp({close,ready=false}:{close:()=>void,ready?:boolean}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=box.current!;el.showModal();return()=>el.close()},[])
 return <dialog className="skyGuide" ref={box} onCancel={close} aria-label="How to play">
 <button aria-label="Close guide" onClick={close}><X/></button>
 <h2>How to play</h2>
 <p>Find your number. Follow the arrows from bottom left to the flag at the top left.</p>
 <div><Move/><b>Steer</b>Drag the left stick. Let go to brake.</div>
 <div><ChevronsUp/><b>Jump</b>Tap before a pink hurdle, bouncing drum or spinning arm. Keep steering.</div>
 <div><Flame/><b>Dash</b>Get a short burst of speed. Recharges in 4 seconds.</div>
 <div><Flag/><b>Finish</b>Yellow arrows boost you. Reach 100% first or lead when time runs out.</div>
 {!ready&&<small>The race keeps running while this guide is open.</small>}
 </dialog>
}
function Remote({g,self,ended,seconds,tone}:Props&{self:Player}){
 const s=g.session!,i=s.ids.indexOf(self.id),skin=s.skins?.[self.id]??i%8
 const [help,guide]=useState(false),[cool,wait]=useState(0)
 const dashId=useRef(0),lastDash=useRef(-5000)
 const stick=useRef({x:0,y:0}),finger=useRef<number|null>(null),seq=useRef(0),lastJump=useRef(-1000),jumpId=useRef(0)
 const [pos,move]=useState(stick.current),[link,status]=useState('Connecting…')
 const socket=useRef<WebSocket|null>(null),ack=useRef(0)
 function send(jump=false){
 if(ended)return
 const at=seq.current=Math.max(Date.now(),seq.current+1)
 if(jump)jumpId.current=at
 const {x,y}=stick.current
 const body=JSON.stringify({key:localStorage.aminPlayer,epoch:g.epoch,x,y,seq:at,dash:performance.now()-lastDash.current<350?dashId.current:0,jump:performance.now()-lastJump.current<350?jumpId.current:0})
 const ws=socket.current
 if(ws?.readyState===1&&ws.bufferedAmount<4096&&performance.now()-ack.current<900){
 ws.send(body);return
 }
 fetch('/controls',{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(1800)})
 .then(r=>{if(r.ok)status('Connected');else if(seq.current===at)status('Syncing…')}).catch(()=>status('Reconnecting…'))
 }
 function release(){
 finger.current=null;stick.current={x:0,y:0};move(stick.current);send()
 }
 function steer(e:PointerEvent<HTMLDivElement>){
 if(ended||help||finger.current!==e.pointerId)return
 const r=e.currentTarget.getBoundingClientRect()
 const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=Math.hypot(dx,dy)
 const scale=Math.max(len,r.width*.32)
 const v=len<r.width*.06?{x:0,y:0}:{x:dx/scale,y:dy/scale}
 const change=Math.hypot(v.x-stick.current.x,v.y-stick.current.y)
 stick.current=v;move(v)
 if(change>.33||len<r.width*.06&&change>0)send()
 }
 useEffect(()=>{
 if(ended)return
 let disposed=false,retry=0,lastLabel=0
 function connectStick(){
 if(disposed||!window.WebSocket)return
 const ws=socket.current=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/stick')
 ws.onopen=()=>{ack.current=performance.now();send()}
 ws.onmessage=e=>{
 const {ok,seq}=JSON.parse(e.data)
 ack.current=performance.now()
 if(ack.current-lastLabel>500){
 status(ok?Math.max(0,Date.now()-seq)+' ms':'Syncing…');lastLabel=ack.current
 }
 }
 ws.onclose=()=>{if(!disposed)retry=window.setTimeout(connectStick,3000)}
 }
 connectStick()
 send()
 let tick=0
 const timer=setInterval(()=>{wait(Math.max(0,Math.ceil((lastDash.current+4000-performance.now())/1000)));const ws=socket.current
 if(ws?.readyState===1&&performance.now()-ack.current>1800)ws.close()
 tick++
 if(finger.current!==null?(ws?.readyState===1||tick%3===0):tick%24===0)send()},33)
 window.addEventListener('blur',release)
 return()=>{disposed=true;clearTimeout(retry);socket.current?.close();clearInterval(timer);window.removeEventListener('blur',release)}
 },[ended])
 function burst(){
 if(ended||performance.now()-lastDash.current<4000)return
 lastDash.current=performance.now();dashId.current=Date.now();wait(4);send();tone?.(930)
 try{navigator.vibrate?.([20,25,20])}catch{}
 }
 function leap(){
 if(ended||performance.now()-lastJump.current<520)return
 lastJump.current=performance.now();send(true);tone?.(742)
 try{navigator.vibrate?.(24)}catch{}
 }
 return <div className="dashRemote">
 <div className="remoteTag"><Icon n={skin}/><span>#{i+1} {self.name}<small>{runners[skin]} · {ended?'Finished':link}</small></span><b>{seconds}s</b><button className="remoteGuide" aria-label="How to play" onClick={()=>{release();guide(true)}}><HelpCircle/></button></div>
 {help&&<RaceHelp close={()=>guide(false)}/>}
 <div className="padsArea">
 <div className="dashStick" aria-label="Move in any direction" onPointerDown={e=>{
 if(finger.current!==null||ended)return
 e.currentTarget.setPointerCapture(e.pointerId);finger.current=e.pointerId;steer(e)
 }} onPointerMove={steer} onPointerUp={e=>{if(finger.current===e.pointerId)release()}} onPointerCancel={e=>{if(finger.current===e.pointerId)release()}} onLostPointerCapture={e=>{if(finger.current===e.pointerId)release()}}>
 <span>▲</span><span>▶</span><span>▼</span><span>◀</span><i style={{transform:'translate('+pos.x*73+'%,'+pos.y*73+'%)'}}/>
 </div>
 <div className="skyButtons">
 <button className="skyDash" disabled={ended||cool>0} onPointerDown={e=>{e.preventDefault();burst()}} onClick={e=>{if(!e.detail)burst()}}><Flame fill="currentColor"/>{cool?cool+'s':'Dash'}</button>
 <button disabled={ended} className="leap" onPointerDown={e=>{e.preventDefault();leap()}} onClick={e=>{if(!e.detail)leap()}}><ChevronsUp strokeWidth={4}/>Jump</button></div>
 </div>
 <div className="remoteHelp"><Gamepad2/>{ended?'Look at the TV for results':'Turn sideways · Watch the TV'}</div>
 </div>
}

const Track=memo(function Track(){
 const route='M110 782H1690V609H110V436H1690V263H110'
 return <>
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#6857da"/><stop offset=".55" stopColor="#ff96bf"/><stop offset="1" stopColor="#ffc881"/></linearGradient>
 <linearGradient id="runway" x1="0" x2="1" y2=".15"><stop stopColor="#0465b9"/><stop offset=".54" stopColor="#178ed1"/><stop offset="1" stopColor="#5851bc"/></linearGradient>
 <linearGradient id="pinkRoll"><stop stopColor="#ab1649"/><stop offset=".24" stopColor="#ff4781"/><stop offset=".52" stopColor="#ffacc9"/><stop offset=".75" stopColor="#fc336d"/><stop offset="1" stopColor="#9c0c54"/></linearGradient>
 <linearGradient id="goldBar" x2="0" y2="1"><stop stopColor="#fff3a9"/><stop offset=".35" stopColor="#ffce41"/><stop offset="1" stopColor="#ef5b12"/></linearGradient>
 <radialGradient id="bumpGloss" cx=".32" cy=".17" r=".89"><stop stopColor="#ffc4da"/><stop offset=".32" stopColor="#ff5a9a"/><stop offset=".75" stopColor="#e01872"/><stop offset="1" stopColor="#8a0b5d"/></radialGradient>
 <pattern id="checks" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="white"/><path d="M0 0h14v14H0ZM14 14h14v14H14Z" fill="#191638"/></pattern>
 <pattern id="foam" width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="11" height="32" fill="#fff9"/></pattern>
 <pattern id="city" width="206" height="168" patternUnits="userSpaceOnUse"><path d="M0 168V40h48v128M53 168V6h36v162M92 168V70h64v98M158 168V28h44v140" fill="#452876"/><path d="M16 55v110m16 0V55m39-35v135m42-65v64m23-64v64m45-115v125" stroke="#ffe883" strokeWidth="8" strokeDasharray="9 13"/></pattern>
 </defs>
 <rect width="1800" height="870" fill="url(#sky)"/>
 <circle cx="1410" cy="372" r="206" fill="#fff096"/>
 <rect width="1800" height="870" fill="url(#city)" opacity=".42"/>
 <g fill="none" strokeLinejoin="round" strokeLinecap="round">
 <path d={route} stroke="#291b5a" strokeWidth="150" transform="translate(0 12)"/>
 <path d={route} stroke="#aa4488" strokeWidth="146" transform="translate(0 8)"/>
 <path d={route} stroke="#fff9e4" strokeWidth="144"/>
 <path d={route} stroke="#ffb324" strokeWidth="141" strokeDasharray="28 28"/>
 <path d={route} stroke="#172456" strokeWidth="129"/>
 <path d={route} stroke="url(#runway)" strokeWidth="122"/>
 <path d={route} stroke="#9ce6ff44" strokeWidth="105"/>
 <path d={route} stroke="#fff5" strokeWidth="4" strokeDasharray="14 14"/>
 </g>
 {rows.map((y,i)=><g key={y}>
 {Array.from({length:9},(_,j)=>248+j*159).filter(x=>![...pads,...bumpers,...gates,...sweepers].some(([a,b])=>y===b&&Math.abs(a-x)<86)).map(x=>
 <path key={x} transform={'translate('+x+' '+y+') scale('+(i%2?-1:1)+' 1)'} d="M-19-19L0 0-19 19M2-19L21 0 2 19" fill="none" stroke="#ccf7ffb0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>)}
 </g>)}
 {posts.map(([x,y],i)=><g key={y}><path d={'M'+x+' '+(y+108)+'v-79q0-29 '+(i%2?29:-29)+'-29h'+(i%2?24:-24)} stroke="#c7fafc" strokeWidth="11" fill="none"/><path d={'M'+(x+(i%2?62:-62))+' '+y+'l'+(i%2?-28:28)+' -22v44Z'} fill="#fff"/>
 <path d={'M'+x+' '+(y+61)+'l-18 22h36Z'} fill="#fff"/></g>)}
 {pads.map(([x,y])=><g key={x} transform={'translate('+x+' '+y+') rotate('+(rows.indexOf(y)%2?180:0)+')'}>
 <rect x="-36" y="-41" width="72" height="90" rx="16" fill="#a43813"/>
 <rect x="-36" y="-46" width="72" height="90" rx="16" fill="url(#goldBar)" stroke="#ffefa0" strokeWidth="4"/>
 <path className="boostArrow" d="M-22-24L-4 0-22 24M1-24L19 0 1 24" fill="none" stroke="#fff" strokeWidth="10"/></g>)}
 {gates.map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}>
 <rect x="-12" y="-53" width="44" height="124" rx="16" fill="#29135477"/>
 <rect x="-18" y="-64" width="36" height="120" rx="10" fill="url(#pinkRoll)" stroke="#9e165a" strokeWidth="3"/>
 <rect x="-18" y="-64" width="36" height="120" rx="10" fill="url(#foam)"/>
 {[-60,54].map(y=><ellipse key={y} cy={y} rx="21" ry="11" fill="url(#bumpGloss)" stroke="#9e165a" strokeWidth="3"/>)}
 </g>)}
 <rect x="93" y="202" width="35" height="122" fill="url(#checks)"/>
 <text x="40" y="278" fontSize="42">🏁</text>
 <text x="184" y="793" textAnchor="middle" fontSize="24" fill="white">GO!</text>
 </>
})
function Hazards({t}:{t:number}){
 return <>
 {bumpers.map(([x],i)=><g key={x} transform={'translate('+x+' '+bumperY(i,t)+')'}>
 <ellipse rx="36" ry="25" cy="15" fill="#18154873"/><ellipse rx="31" ry="27" cy="6" fill="#871559"/>
 <circle cy="-5" r="30" fill="url(#bumpGloss)" stroke="#ffc1ce" strokeWidth="3"/>
 <g transform={'translate(0 -6) rotate('+t*165+')'}><circle r="20" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="17 14.4"/><circle r="9" fill="#fff"/></g></g>)}
 {sweepers.map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+')'}>
 <circle r="62" fill="#2d0c601c" stroke="#fff6" strokeDasharray="6 7" strokeWidth="2"/>
 <g transform={'translate(4 8) rotate('+rotation(i,t)*180/Math.PI+')'}><rect x="-68" y="-13" width="136" height="26" rx="13" fill="#15244f88"/></g>
 <g transform={'rotate('+rotation(i,t)*180/Math.PI+')'}><rect x="-68" y="-13" width="136" height="26" rx="13" fill="url(#goldBar)" stroke="#8b3849" strokeWidth="3"/><rect x="-66" y="-11" width="132" height="22" rx="11" fill="url(#foam)"/>
 <circle cx="-55" r="13" fill="url(#bumpGloss)"/><circle cx="55" r="13" fill="url(#bumpGloss)"/></g>
 <circle r="22" fill="#392b69" stroke="#201553" strokeWidth="3"/><circle cy="-4" r="16" fill="#7d78e6" stroke="#bfbaff" strokeWidth="4"/><circle cy="-4" r="6" fill="white"/></g>)}
 </>
}
function CourseTV({g,host,seconds,ended,go,tone,audioToggle,audible}:Props){
 const s=g.session!,people=s.ids.map(id=>g.players.find(x=>x.id===id)!)
 const [frame,paint]=useState<Frame>(()=>({players:s.ids.map((_,i)=>spawn(i)),t:0,winner:-1,done:false}))
 const [help,guide]=useState(false)
 const [linked,connect]=useState(false)
 const previous=useRef(frame),audio=useRef(tone)
 audio.current=tone
 useEffect(()=>{
 const events=new EventSource('/circuit?epoch='+g.epoch)
 let start=0,raf=0,from=previous.current,shown=previous.current
 function animate(now:number){
 const target=previous.current
 const f=Math.min(1,Math.max(0,(now-start)/32))
 shown=target.done||f>=1?target:{...target,players:target.players.map((b,i)=>{
 const a=from.players[i]
 return {...b,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}
 })}
 paint(shown)
 if(f<1&&!target.done)raf=requestAnimationFrame(animate)
 }
 events.onmessage=e=>{
 const next=JSON.parse(e.data) as Frame
 if(next.players.length!==s.ids.length)return
 const old=previous.current
 if(!old.done&&next.done)audio.current?.(988)
 else if(next.players.some((b,i)=>b.hit>old.players[i].hit))audio.current?.(124)
 else if(next.players.some((b,i)=>b.jump>old.players[i].jump))audio.current?.(620)
 else if(next.players.some((b,i)=>b.boost>next.t&&old.players[i].boost<=old.t))audio.current?.(840)
 from=shown;start=performance.now()-10
 previous.current=next;connect(true);cancelAnimationFrame(raf);raf=requestAnimationFrame(animate)
 }
 events.onerror=()=>connect(false)
 return()=>{events.close();cancelAnimationFrame(raf)}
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
 <div className="courseTop"><strong><Flag/>Skyline Scramble</strong><span>{!linked?'Connecting…':finished?'Finish':seconds+'s'}</span>
 <button onClick={()=>guide(true)}><HelpCircle size={18}/>How to play</button>
 {audioToggle&&<button onClick={audioToggle}>{audible?'Mute':'Enable sound'}</button>}
 {host&&!finished&&<button onClick={()=>go('stop')}>End race</button>}</div>
 <div className="dashStrip">{people.map((who,i)=>{
 const pct=frame.winner===i?100:Math.min(99,Math.floor(frame.players[i].progress))
 const rank=1+ranked.filter(r=>r.progress>frame.players[i].progress).length
 return <div key={who.id} className={rank===1&&pct?'frontRunner':''}><b key={rank}>{rank}{rank===1||rank===21?'st':rank===2||rank===22?'nd':rank===3||rank===23?'rd':'th'}</b><Icon n={skin(i)}/><span>#{i+1} {who.name}<i style={{width:pct+'%',background:paints[skin(i)]}}/></span><em>{pct}%</em></div>
 })}</div>
 <svg className="skyMap" viewBox="0 173 1800 697" aria-label="Shared obstacle course">
 <Track/>
 <Hazards t={frame.t}/>
 {frame.players.map((b,i)=><g key={i} transform={'translate('+b.x+' '+b.y+')'}>
 <ellipse rx={21-b.z*.1} ry="9" cy="6" opacity=".33" fill="#161043"/>
 {b.boost>frame.t&&<path d={'M0 0l'+(-b.dx*.18)+' '+(-b.dy*.18)} stroke="#ffef88" strokeWidth="13" strokeLinecap="round"/>}
 <g transform={'translate(0 '+Math.max(217-b.y,-10-b.z*.75)+')'}>
 <g transform={'scale('+b.side+' 1) rotate('+(b.stun>frame.t?frame.t*600:Math.sin(frame.t*20)*Math.min(8,Math.hypot(b.dx,b.dy)*.04))+')'}><Critter n={skin(i)}/></g>
 <rect x="-15" y="9" width="30" height="22" rx="9" fill="#192355" stroke="white" strokeWidth="1.5"/>
 <text y="26" fontSize="17" textAnchor="middle" fill="white">{i+1}</text>
 {b.stun>frame.t&&<text x="-18" y="-30" fontSize="25">💥</text>}
 </g></g>)}
 </svg>
 {help&&!finished&&<RaceHelp close={()=>guide(false)}/>}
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
