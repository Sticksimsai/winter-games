import {playerKey,timedRequest} from './connection'
import {kartCards,kartColors,kartNames,paintSlot} from './garage'
import {PlayerButton} from './player-menu'
import {memo,useEffect,useRef,useState} from 'react'
import {ChevronsUp,Flag,Gamepad2,Flame,HelpCircle,X,Move} from 'lucide-react'
import {tracks,type TrackMap,bumperY,rotation,rows,paints,runners,spawn,type Frame} from './course'
import {bindStick} from './stick'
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
 {n===0&&<path d="M-13 16Q-39 20-28-5Q-27 10-16 4" fill={c}/>}
 {n===7&&<path d="M-17 4L-33 0L-26 10L-33 14L-19 17M17 4L33 0L26 10L33 14L19 17" fill="#ffccf2"/>}
 <g className="skyFeet" fill="#292852"><ellipse cx="-10" cy="18" rx="7" ry="5"/><ellipse cx="10" cy="18" rx="7" ry="5"/></g>
 <path d="M-17 0Q-36-7-26 10L-16 13M17 0Q34-7 26 10L16 13" fill={c}/>
 <path d="M-14 8L-17 20Q0 26 17 20L14 8" fill="#272148"/>
 <path d="M-11 16L0 21L11 16" fill="none" stroke={c} strokeWidth="4"/>
 <rect x="-20" y="-16" width="40" height="34" rx="15"/>
 <path d="M-19 1Q-18 19 0 17T19 0Q9 15-19 1" fill="#18113c45" stroke="none"/>
 {n===0&&<path d="M-13-14L-17-21L-7-15M12-14L17-21L8-15" fill="#ffb088" stroke="none"/>}
 {n===1&&<path d="M-16-16L-10-10L-6-16M6-16L10-10L16-16" fill="#166673" stroke="none"/>}
 {n===2&&<path d="M-8-19V-26M8-19V-26" stroke="#ffcbd9" strokeWidth="4"/>}
 {n===3&&<path d="M0-16L10-23M0-16L-10-21" stroke="#14695b"/>}
 {n===4&&<path d="M-21-7H-25V4H-21M21-7H25V4H21" fill="#ffee59"/>}
 {n===6&&<path d="M-16-14Q0-8 16-14" stroke="#ed4c38" strokeWidth="4" fill="none"/>}
 {n===7&&<path d="M0-24L2-20L8-19L4-16L5-11L0-14L-5-11L-4-16L-8-19L-2-20Z" fill="#fff579" strokeWidth="1"/>}
 <path d="M-14-8Q-9-14 1-12" fill="none" stroke="#fff9" strokeWidth="3"/>
 <rect x="-16" y="-8" rx="10" width="32" height="21" fill={n===4?'#292958':'#fff6df'} stroke="none"/>
 {[-1,1].map(x=><g key={x} transform={'translate('+x*8+' 0)'} stroke="none">
 {n===5&&<circle r="6" fill="#302751"/>}
 <ellipse className="skyEyes" rx="3.2" ry="4.5" fill={n===4?'#6affff':n===5?'white':'#211933'}/><circle cx=".8" cy="-1.7" r="1.3" fill={n===5?'#342548':'white'}/><ellipse cy="6" rx="3" ry="1.6" fill="#ff9285"/></g>)}
 {n===6&&<path d="M-4 3L0 1L5 3L0 8Z" fill="#ff9123" strokeWidth="1"/>}
 {(n===1||n===5)&&<path d="M-3 2H3L0 5Z" fill="#292852" strokeWidth="1"/>}
 <path d="M-3 4q3 4 6 0" fill="none" stroke={n===4?'white':'#211933'}/>
 </g>
})
function Icon({n}:{n:number}){return <svg aria-hidden="true" viewBox="-32 -35 64 64"><Critter n={n}/></svg>}
export function Outfits({chosen,choose,kart}:{kart?:boolean,chosen:number,choose:(n:number)=>Promise<void>}){
 const [busy,set]=useState(false)
 if(kart)return <section className="kartGarage" aria-label="Choose your kart">
 <h2>Choose your kart</h2>
 <div className="paintChoices">{kartNames.map((name,n)=>
 <button type="button" key={name} disabled={busy} style={{'--livery':kartColors[n]} as React.CSSProperties}
 aria-pressed={paintSlot(chosen)===n} onClick={async()=>{if(busy)return;set(true);try{await choose(n)}finally{set(false)}}}>
 <small>0{n+1}</small>{paintSlot(chosen)===n&&<b aria-hidden="true">✓</b>}
 <img src={kartCards[n]} alt="" width="360" height="240" draggable={false}/>
 <span>{name}</span></button>)}</div>
 <p>Auto-drive · Steer left or right · Pull down to brake</p>
 </section>
 return <div className="costumes"><strong>Choose your racer</strong><div>{runners.map((name,n)=>
 <button key={name} disabled={busy} aria-pressed={chosen===n} onClick={async()=>{set(true);try{await choose(n)}finally{set(false)}}}><Icon n={n}/>{name}</button>)}</div>
 <small>Watch the TV. Steer with your thumb and tap Jump with the other hand.</small></div>
}
export function CourseGuide({kart=false,racing=false}:{kart?:boolean,racing?:boolean}){
 const [open,show]=useState(false)
 return <><button type="button" className="yellow guideButton" aria-label="How to play" onClick={()=>show(true)}><HelpCircle/><span>How to play</span></button>{open&&<RaceHelp kart={kart} ready={!racing} close={()=>show(false)}/>}</>
}
function RaceHelp({close,ready=false,kart=false}:{close:()=>void,ready?:boolean,kart?:boolean}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=box.current!;el.showModal();return()=>el.close()},[])
 return <dialog className="skyGuide" ref={box} onCancel={close} aria-label="How to play">
 <button aria-label="Close guide" onClick={close}><X/></button>
 <h2>How to play</h2>
 {kart?<><p>Neon Grand Prix · 3 laps at MIKS Indoor</p>
 <div><Move/><b>Steer</b>Drag the left stick sideways. The kart accelerates and follows the bends automatically.</div>
 <div><ChevronsUp/><b>Brake</b>Pull down to brake hard.</div>
 <div><Flame/><b>Gas and flames</b>Hold Gas with your other thumb to drive. Let go to slow down. Drive over a flame pad for a boost.</div>
 <div><Flag/><b>Win</b>Take the inside line and follow close behind a rival for a tow. Finish three laps first or lead when time runs out.</div>
 <small>Adapted models · <a href="https://sketchfab.com/3d-models/security-breach-gokarts-408e61b274b54fa1826f660d8996bbe1" target="_blank" rel="noreferrer">GoKarts</a> by spikye09 · <a href="https://sketchfab.com/3d-models/racer-df57ef51606047e5aa8cbf39be7dd6ca" target="_blank" rel="noreferrer">Racer</a> by Burhan · <a href="https://sketchfab.com/3d-models/miks-karting-2022-indoor-karting-race-track-f06cbb40be674b26962c4c08b395d5af" target="_blank" rel="noreferrer">MIKS Karting 2022</a> by Nikita Teploukhov · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>
 </>:<><p>Find your name. Follow the arrows from bottom left to the flag at the top left.</p>
 <div><Move/><b>Steer</b>Drag the left stick. Let go to brake.</div>
 <div><ChevronsUp/><b>Jump</b>Tap before a pink hurdle, bouncing drum or spinning arm. Keep steering.</div>
 <div><Flame/><b>Dash</b>Get a short burst of speed. Recharges in 4 seconds.</div>
 <div><Flag/><b>Finish</b>Yellow arrows boost you. Reach 100% first or lead when time runs out.</div></>}
 {!ready&&<small>The race keeps running while this guide is open.</small>}
 </dialog>
}
export function Remote({g,self,ended,seconds,tone,kart=false,armed=true}:Props&{self:Player,kart?:boolean,armed?:boolean}){
 const s=g.session!,i=s.ids.indexOf(self.id),skin=s.skins?.[self.id]??i%8
 const [help,guide]=useState(false),[cool,wait]=useState(0)
 const dashId=useRef(0),lastDash=useRef(-5000),gas=useRef(false),[down,hold]=useState(false)
 const stick=useRef({x:0,y:0}),pad=useRef<HTMLDivElement>(null),seq=useRef(0),lastJump=useRef(-1000),jumpId=useRef(0)
 const lastSent=useRef(-100),dirty=useRef(false),pending=useRef(0)
 const [link,status]=useState('Connecting…')
 const socket=useRef<WebSocket|null>(null),ack=useRef(0)
 function send(jump=false,urgent=true){
 if(ended)return
 const ws=socket.current
 const live=ws?.readyState===1&&performance.now()-ack.current<700
 if(!urgent&&(performance.now()-lastSent.current<(live?16:85)||(live?ws!.bufferedAmount>512:pending.current>=2)))return
 dirty.current=false;lastSent.current=performance.now()
 const at=seq.current=Math.max(Date.now(),seq.current+1)
 if(jump)jumpId.current=at
 const {x,y}=stick.current
 const body=JSON.stringify({key:playerKey(),epoch:g.epoch,x,y,seq:at,gas:kart&&gas.current,dash:performance.now()-lastDash.current<350?dashId.current:0,jump:performance.now()-lastJump.current<350?jumpId.current:0})
 if(live&&ws.bufferedAmount<1024){
 ws.send(body);return
 }
 pending.current++
 timedRequest('/controls',{method:'POST',headers:{'content-type':'application/json'},body},1800,async r=>r)
 .then(r=>{if(r.ok)status('Connected');else if(seq.current===at)status('Syncing…')}).catch(()=>{if(at===seq.current)status('Reconnecting…')}).finally(()=>{pending.current--})
 }
 useEffect(()=>{
 if(ended||help||!pad.current)return
 return bindStick(pad.current,(x,y,urgent)=>{
 // Diagonal steering should not apply the brake while cornering.
 if(kart){
 x=Math.abs(x)<.09?0:Math.sign(x)*Math.pow((Math.min(1,Math.abs(x))-.09)/.91,1.35)
 y=y>.65&&y>Math.abs(x)+.15?1:0
 }
 const prev=stick.current
 if(!urgent&&x===prev.x&&y===prev.y)return
 stick.current={x,y};dirty.current=true
 send(false,urgent&&(x!==prev.x||y!==prev.y))
 })
 },[ended,help,g.epoch])
 useEffect(()=>{
 if(ended)return
 let disposed=false,retry=0,lastLabel=0
 function connectStick(){
 if(disposed||!window.WebSocket)return
 const ws=socket.current=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/stick')
 ws.onopen=()=>{if(disposed)return;ack.current=performance.now();send()}
 ws.onmessage=e=>{
 const {ok,seq}=JSON.parse(e.data)
 ack.current=performance.now()
 if(ack.current-lastLabel>500){
 status(ok?Math.max(0,Date.now()-seq)+' ms':'Syncing…');lastLabel=ack.current
 }
 }
 ws.onclose=()=>{if(!disposed)retry=window.setTimeout(connectStick,650)}
 }
 connectStick()
 send()
 let previousCool=0
 const timer=setInterval(()=>{
 const now=performance.now(),left=Math.max(0,Math.ceil((lastDash.current+4000-now)/1000))
 if(previousCool!==left){previousCool=left;wait(left)}
 const ws=socket.current
 if(ws?.readyState===1&&now-ack.current>1500)ws.close()
 const active=kart||stick.current.x!==0||stick.current.y!==0
 if(dirty.current||now-lastSent.current>=(active?85:550))send(false,false)
 },16)
 return()=>{disposed=true;clearTimeout(retry);socket.current?.close();clearInterval(timer)}
 },[ended,g.epoch])
 function burst(){
 if(ended||kart||performance.now()-lastDash.current<4000)return
 lastDash.current=performance.now();dashId.current=Date.now();wait(4);send();tone?.(930)
 try{navigator.vibrate?.([20,25,20])}catch{}
 }
 function throttle(on:boolean){
 if(gas.current===on)return
 gas.current=on&&!ended;hold(gas.current);send()
 if(on){tone?.(520);try{navigator.vibrate?.(14)}catch{}}
 }
 const pedal=useRef<number|null>(null)
 function release(id?:number){
 if(id!==undefined&&pedal.current!==id)return
 pedal.current=null;throttle(false)
 }
 useEffect(()=>{
 if(!kart)return
 if(ended||help)release()
 const lift=(e:PointerEvent)=>release(e.pointerId)
 const clear=()=>release()
 const hide=()=>{if(document.hidden)clear()}
 window.addEventListener('pointerup',lift,true)
 window.addEventListener('pointercancel',lift,true)
 window.addEventListener('blur',clear)
 window.addEventListener('pagehide',clear)
 document.addEventListener('visibilitychange',hide)
 return ()=>{
 window.removeEventListener('pointerup',lift,true)
 window.removeEventListener('pointercancel',lift,true)
 window.removeEventListener('blur',clear)
 window.removeEventListener('pagehide',clear)
 document.removeEventListener('visibilitychange',hide)
 }
 },[ended,help,kart,g.epoch])
 function leap(){
 if(ended||performance.now()-lastJump.current<520)return
 lastJump.current=performance.now();send(true);tone?.(742)
 try{navigator.vibrate?.(24)}catch{}
 }
 return <div className={kart?"kartRemote":"dashRemote"}>
 {!kart&&<div className="remoteTag"><Icon n={skin}/><span>{self.name}<small>{runners[skin]} · {ended?'Finished':link}</small></span><b>{seconds}s</b><PlayerButton compact/><button className="remoteGuide" aria-label="How to play" onClick={()=>guide(true)}><HelpCircle/></button></div>}
 {help&&<RaceHelp close={()=>guide(false)}/>}
 <div className="padsArea">
 <div className="dashStick" ref={pad} aria-label={kart?'Drag sideways to steer, down to brake':'Move in any direction'} onContextMenu={e=>e.preventDefault()}>{kart&&<b>BRAKE</b>}<i/></div>
 {kart?<button type="button" className={'turbo gas'+(down?' held':'')} aria-label="Gas. Hold to drive" aria-pressed={down} disabled={ended} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.preventDefault();pedal.current=e.pointerId;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{};throttle(true)}} onLostPointerCapture={e=>{if(!e.buttons)release(e.pointerId)}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter')throttle(true)}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter')release()}} onBlur={()=>{if(pedal.current===null)release()}}><ChevronsUp strokeWidth={4}/>{armed?'GAS':'WAIT'}</button>:<div className="skyButtons">
 <button className={cool===4?'skyDash ignited':'skyDash'} disabled={ended||cool>0} onPointerDown={e=>{e.preventDefault();burst()}} onClick={e=>{if(!e.detail)burst()}}><Flame fill="currentColor"/>{cool?cool+'s':'Dash'}</button>
 <button disabled={ended} className="leap" onPointerDown={e=>{e.preventDefault();leap()}} onClick={e=>{if(!e.detail)leap()}}><ChevronsUp strokeWidth={4}/>Jump</button></div>}
 </div>
 {!kart&&<div className="remoteHelp"><Gamepad2/>{ended?'Look at the TV for results':'Turn sideways · Watch the TV'}</div>}
 </div>
}

function Scenery({id}:{id:number}){
 if(!id)return <><circle cx="1410" cy="372" r="206" fill="#fff096"/>
 <rect width="1800" height="870" fill="url(#city)" opacity=".42"/>
 <g className="airTaxi" transform="translate(700 521)"><path d="M-35 0H35L12 13H-30Z" fill="#ffdf44"/><path d="M-18 0Q0-25 19 0Z" fill="#58efff" stroke="#322864" strokeWidth="3"/><path d="M-37 4H-78M-39 10H-66" stroke="white" strokeWidth="4"/></g></>
 if(id===1)return <>
 <path d="M0 745L180 320L346 480L640 229L900 573L1190 297L1320 420L1600 209L1800 450V880H0Z" fill="#4175ae"/>
 <path d="M1450 322L1600 209L1773 418L1611 335L1544 391Z" fill="#e1ffff"/>
 {Array.from({length:29},(_,i)=><g key={i} transform={'translate('+((i*311)%1830)+' '+(i*113%640+245)+')'}><path d="M-55 80L0-66L56 80Z" fill="#1d5576"/><path d="M-31 14L0-66L30 14L0 0Z" fill="#d2ffff"/></g>)}
 <g className="skySnow">{Array.from({length:110},(_,i)=><circle key={i} cx={i*79%1810} cy={i*117%860} r={2+i%5} fill="white"/>)}</g></>
 if(id===2)return <>
 <circle cx="1480" cy="470" r="184" fill="#ffed84"/>
 {Array.from({length:28},(_,i)=><g key={i} transform={'translate('+(i*391%1800)+' '+(i*117%612+194)+')'}>
 <path d="M-17 200Q15 70 0 0" fill="none" stroke="#72452e" strokeWidth="19"/>
 <g className="fronds">{[0,60,120,180,240,300].map(angle=><path key={angle} transform={'rotate('+angle+')'} d="M0 0Q58-88 130-18Q64-28 0 0" fill={angle%120?'#087457':'#44af52'} stroke="#0c694e" strokeWidth="4"/>)}</g></g>)}
 <path d="M0 790Q158 623 293 803T610 792V880H0" fill="#08856b"/>
 </>
 return <>
 {Array.from({length:138},(_,i)=><path key={i} transform={'translate('+(i*401%1800)+' '+(i*73%870)+') scale('+(i%3+1)+')'} d="M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z" fill="#b1fcff"/>)}
 <g transform="translate(1546 504) rotate(-25)"><circle r="124" fill="#fc609b"/><path d="M-115-28Q-30 55 119-34M-110 55Q-33 110 110 58" stroke="#832aa7" strokeWidth="21" fill="none"/>
 <path d="M-118-21C-456 47 440 38 118-21" fill="none" stroke="#ffc080" strokeWidth="22"/></g>
 <path className="comet" d="M0 0L98-17L10 7Z" fill="#95ffff"/></>
}

function Jet({dx,dy,t}:{dx:number,dy:number,t:number}){
 const speed=Math.hypot(dx,dy)
 const length=Math.min(165,speed*.42)
 return <g transform={'rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
 <ellipse rx="41" ry="37" fill="#ffec6970" stroke="#fffaac" strokeWidth="4" strokeDasharray="18 10" transform={'rotate('+t*300+')'}/>
 {speed>20&&<g transform={'scale('+length/140+' 1)'}>
 <path d="M0-23L-130-14L-76-7L-168 3L-84 8L-124 20L0 24Z" fill="#ff5122" opacity=".85"/>
 <path d="M0-17L-107-11L-68-4L-147 3L-51 7L-95 12L0 18Z" fill="#ffd529"/>
 <path d="M0-11L-100 0L0 12Z" fill="#fffde1"/>
 {[0,1,2,3,4,5].map(j=>{
 const u=(t*2.9+j*.167)%1
 return <path key={j} d={'M'+(-32-u*135)+' '+((j%2?-1:1)*(20+u*14))+'h-18'} stroke={j%2?'#fff':'#ffdf47'} opacity={1-u} strokeWidth="5" strokeLinecap="round"/>
 })}</g>}</g>
}
function Labels({frame,people,skin}:{frame:Frame,people:Player[],skin:(i:number)=>number}){
 const used:{x:number,y:number,w:number}[]=[]
 return <g pointerEvents="none">{frame.players.map((b,i)=>{
 const name=people[i].name,w=Math.min(184,Math.max(68,27+name.length*12))
 const cy=Math.max(218,b.y-9-b.z*.72)
 let x=0,y=0,found=false
 // Prefer a close label on either side before stacking into other lanes.
 const gap=w/2+38
 const spots=[[0,-58],[0,52],[gap,0],[-gap,0],[gap,-35],[-gap,-35],[gap,35],[-gap,35]]
 for(let ring=1;ring<=6&&!found;ring++){
 if(ring>1)for(const sign of [1,-1]){
 for(let j=0;j<ring;j++)for(const dy of (j?[1,-1]:[1]))spots.push([sign*(gap+(ring-1-j)*(w+6)),dy*j*34])
 spots.push([0,sign*(57+(ring-1)*34)])
 }
 for(const [dx,dy] of spots){
 x=Math.max(w/2+4,Math.min(1796-w/2,b.x+dx))
 y=cy+dy
 if(y<190||y>852||used.some(r=>Math.abs(x-r.x)<(w+r.w)/2+4&&Math.abs(y-r.y)<32))continue
 if(frame.players.some(a=>Math.abs(x-a.x)<w/2+27&&Math.abs(y-Math.max(218,a.y-9-a.z*.72))<45))continue
 found=true;break
 }
 spots.length=0
 }
 if(!found)return null
 used.push({x,y,w})
 const color=paints[skin(i)]
 return <g key={people[i].id}>
 <path d={'M'+x+' '+y+'L'+(b.x+Math.sign(x-b.x)*Math.min(25,Math.abs(x-b.x)))+' '+(cy+Math.sign(y-cy)*Math.min(24,Math.abs(y-cy)))} stroke={color} strokeWidth="3" opacity=".88"/>
 <rect x={x-w/2} y={y-14} width={w} height="28" rx="12" fill="#111536" stroke={color} strokeWidth="2.5"/>
 <text x={x} y={y+7} fill="white" textAnchor="middle" fontSize="20" fontFamily="Fred,sans-serif" textLength={name.length>12?w-14:undefined} lengthAdjust="spacingAndGlyphs">{name}</text></g>
 })}</g>
}

const Track=memo(function Track({map}:{map:TrackMap}){
 const {route,posts,gates,pads,sweepers,bumpers,sky,road}=map
 return <>
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor={sky[0]}/><stop offset=".55" stopColor={sky[1]}/><stop offset="1" stopColor={sky[2]}/></linearGradient>
 <linearGradient id="runway" x1="0" x2="1" y2=".15"><stop stopColor={road[0]}/><stop offset=".54" stopColor={road[1]}/><stop offset="1" stopColor={road[2]}/></linearGradient>
 <linearGradient id="pinkRoll"><stop stopColor="#ab1649"/><stop offset=".24" stopColor="#ff4781"/><stop offset=".52" stopColor="#ffacc9"/><stop offset=".75" stopColor="#fc336d"/><stop offset="1" stopColor="#9c0c54"/></linearGradient>
 <linearGradient id="goldBar" x2="0" y2="1"><stop stopColor="#fff3a9"/><stop offset=".35" stopColor="#ffce41"/><stop offset="1" stopColor="#ef5b12"/></linearGradient>
 <radialGradient id="bumpGloss" cx=".32" cy=".17" r=".89"><stop stopColor="#ffc4da"/><stop offset=".32" stopColor="#ff5a9a"/><stop offset=".75" stopColor="#e01872"/><stop offset="1" stopColor="#8a0b5d"/></radialGradient>
 <pattern id="checks" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="white"/><path d="M0 0h14v14H0ZM14 14h14v14H14Z" fill="#191638"/></pattern>
 <pattern id="foam" width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="11" height="32" fill="#fff9"/></pattern>
 <pattern id="city" width="206" height="168" patternUnits="userSpaceOnUse"><path d="M0 168V40h48v128M53 168V6h36v162M92 168V70h64v98M158 168V28h44v140" fill="#452876"/><path d="M16 55v110m16 0V55m39-35v135m42-65v64m23-64v64m45-115v125" stroke="#ffe883" strokeWidth="8" strokeDasharray="9 13"/></pattern>
 </defs>
 <rect width="1800" height="870" fill="url(#sky)"/>
 <Scenery id={map.id}/>
 <g fill="none" strokeLinejoin="round" strokeLinecap="round">
 <path d={route} stroke="#291b5a" strokeWidth="150" transform="translate(0 12)"/>
 <path d={route} stroke="#aa4488" strokeWidth="146" transform="translate(0 8)"/>
 <path d={route} stroke="#fff9e4" strokeWidth="144"/>
 <path d={route} stroke={map.rail} strokeWidth="141" strokeDasharray="28 28"/>
 <path d={route} stroke="#172456" strokeWidth="129"/>
 <path d={route} stroke="url(#runway)" strokeWidth="122"/>
 <path d={route} stroke="#9ce6ff44" strokeWidth="105"/>
 <path d={route} stroke="#fff5" strokeWidth="4" strokeDasharray="14 14"/>
 </g>
 {rows.map((y,i)=><g key={y}>
 {Array.from({length:9},(_,j)=>map.spans[i][0]+(j+1)*(map.spans[i][1]-map.spans[i][0])/10).filter(x=>![...pads,...bumpers,...gates,...sweepers].some(([a,b])=>y===b&&Math.abs(a-x)<86)).map(x=>
 <path key={x+'-'+y} transform={'translate('+x+' '+y+') scale('+(i%2?-1:1)+' 1)'} d="M-19-19L0 0-19 19M2-19L21 0 2 19" fill="none" stroke="#ccf7ffb0" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>)}
 </g>)}
 {posts.map(([x,y],i)=><g key={y}><path d={'M'+x+' '+(y+108)+'v-79q0-29 '+(i%2?29:-29)+'-29h'+(i%2?24:-24)} stroke="#c7fafc" strokeWidth="11" fill="none"/><path d={'M'+(x+(i%2?62:-62))+' '+y+'l'+(i%2?-28:28)+' -22v44Z'} fill="#fff"/>
 <path d={'M'+x+' '+(y+61)+'l-18 22h36Z'} fill="#fff"/></g>)}
 {pads.map(([x,y])=><g key={x+'-'+y} transform={'translate('+x+' '+y+') rotate('+(rows.indexOf(y)%2?180:0)+')'}>
 <rect x="-36" y="-41" width="72" height="90" rx="16" fill="#a43813"/>
 <rect x="-36" y="-46" width="72" height="90" rx="16" fill="url(#goldBar)" stroke="#ffefa0" strokeWidth="4"/>
 <path className="boostArrow" d="M-22-24L-4 0-22 24M1-24L19 0 1 24" fill="none" stroke="#fff" strokeWidth="10"/></g>)}
 {gates.map(([x,y])=><g key={x+'-'+y} transform={'translate('+x+' '+y+')'}>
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
function Hazards({t,map}:{t:number,map:TrackMap}){
 const {bumpers,sweepers}=map
 return <>
 {bumpers.map(([x,y],i)=><g key={x+'-'+y} transform={'translate('+x+' '+bumperY(i,t,bumpers[i][1])+')'}>
 <ellipse rx="36" ry="25" cy="15" fill="#18154873"/><ellipse rx="31" ry="27" cy="6" fill="#871559"/>
 <circle cy="-5" r="30" fill="url(#bumpGloss)" stroke="#ffc1ce" strokeWidth="3"/>
 <g transform={'translate(0 -6) rotate('+t*165+')'}><circle r="20" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="17 14.4"/><circle r="9" fill="#fff"/></g></g>)}
 {sweepers.map(([x,y],i)=><g key={x+'-'+y} transform={'translate('+x+' '+y+')'}>
 <circle r="62" fill="#2d0c601c" stroke="#fff6" strokeDasharray="6 7" strokeWidth="2"/>
 <g transform={'translate(4 8) rotate('+rotation(i,t)*180/Math.PI+')'}><rect x="-68" y="-13" width="136" height="26" rx="13" fill="#15244f88"/></g>
 <g transform={'rotate('+rotation(i,t)*180/Math.PI+')'}><rect x="-68" y="-13" width="136" height="26" rx="13" fill="url(#goldBar)" stroke="#8b3849" strokeWidth="3"/><rect x="-66" y="-11" width="132" height="22" rx="11" fill="url(#foam)"/>
 <circle cx="-55" r="13" fill="url(#bumpGloss)"/><circle cx="55" r="13" fill="url(#bumpGloss)"/></g>
 <circle r="22" fill="#392b69" stroke="#201553" strokeWidth="3"/><circle cy="-4" r="16" fill="#7d78e6" stroke="#bfbaff" strokeWidth="4"/><circle cy="-4" r="6" fill="white"/></g>)}
 </>
}
function CourseTV({g,host,seconds,ended,go,tone,audioToggle,audible}:Props){
 const s=g.session!,people=s.ids.map(id=>g.players.find(x=>x.id===id)!)
 const map=tracks[s.track??0]
 const [frame,paint]=useState<Frame>(()=>({players:s.ids.map((_,i)=>spawn(i)),t:0,winner:-1,done:false}))
 const [help,guide]=useState(false)
 const [linked,connect]=useState(false)
 const previous=useRef(frame),audio=useRef(tone)
 audio.current=tone
 useEffect(()=>{
 const events=new EventSource('/circuit?epoch='+g.epoch)
 let start=0,raf=0,from=previous.current,shown=previous.current
 function animate(now:number){
 raf=0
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
 from=shown;start=performance.now()-16
 previous.current=next;connect(true);if(!raf)raf=requestAnimationFrame(animate)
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
 <div className="courseTop"><PlayerButton compact/><strong><Flag/>Skyline Scramble <small>{map.name}</small></strong><span>{!linked?'Connecting…':finished?'Finish':seconds+'s'}</span>
 <button onClick={()=>guide(true)}><HelpCircle size={18}/>How to play</button>
 {audioToggle&&<button onClick={audioToggle}>{audible?'Mute':'Enable sound'}</button>}
 {host&&!finished&&<button onClick={()=>go('stop')}>End race</button>}</div>
 <div className="dashStrip">{people.map((who,i)=>{
 const pct=frame.winner===i?100:Math.min(99,Math.floor(frame.players[i].progress))
 const rank=1+ranked.filter(r=>r.progress>frame.players[i].progress).length
 return <div key={who.id} className={rank===1&&pct?'frontRunner':''}><b key={rank}>{rank}{rank===1||rank===21?'st':rank===2||rank===22?'nd':rank===3||rank===23?'rd':'th'}</b><Icon n={skin(i)}/><span>{who.name}<i style={{width:pct+'%',background:paints[skin(i)]}}/></span><em>{pct}%</em></div>
 })}</div>
 <svg className="skyMap" viewBox="0 173 1800 697" aria-label="Shared obstacle course">
 <Track map={map}/>
 <Hazards t={frame.t} map={map}/>
 {frame.players.map((b,i)=><g key={i} transform={'translate('+b.x+' '+b.y+')'}>
 <ellipse rx={21-b.z*.1} ry="9" cy="6" opacity=".33" fill="#161043"/>
 {b.boost>frame.t&&<Jet dx={b.dx} dy={b.dy} t={frame.t}/>}
 {frame.t-b.jump>=.62&&frame.t-b.jump<.92&&<ellipse rx={20+(frame.t-b.jump-.62)*104} ry="12" fill="none" stroke="white" strokeWidth="4" opacity={Math.max(0,(.92-frame.t+b.jump)*3)}/>}
 <g transform={'translate(0 '+Math.max(222-b.y,-9-b.z*.72)+')'}>
 <g className={b.z>0?'airborne':Math.hypot(b.dx,b.dy)>20?'sprinting':'atRest'} transform={'scale('+b.side*1.16+' 1.16) rotate('+(b.stun>frame.t?frame.t*600:0)+')'}><Critter n={skin(i)}/></g>
 {b.stun>frame.t&&<g className="bonkStars">{[0,120,240].map(a=><path key={a} transform={'rotate('+a+') translate(0 -36)'} d="M0-10L3-3L11 0L3 3L0 10L-3 3L-11 0L-3-3Z" fill="#ffeb55" stroke="#ae5829" strokeWidth="2"/>)}</g>}
 </g></g>)}
 <Labels frame={frame} people={people} skin={skin}/>
 </svg>
 {help&&!finished&&<RaceHelp close={()=>guide(false)}/>}
 {finished&&<div className="dashResult"><strong>{best?best.name+(win?' wins!':' is ahead!'):'Race over'}</strong>
 {win&&<Confetti/>}
 {host?<div>
 {best&&<button className="yellow" onClick={()=>go('award',{pid:best.id,round:g.round})}>Confirm win · +3</button>}
 <button onClick={()=>go('skip')}>No points</button><button onClick={()=>go('replay')}>Next map</button><button onClick={()=>go('close')}>Game menu</button>
 </div>:<span>Waiting for the host</span>}</div>}
 </section>
}
export function Circuit(props:Props){
 return props.self?<Remote {...props} self={props.self}/>:<CourseTV {...props}/>
}
