import {PlayerButton} from './player-menu'
import {useEffect,useRef,useState} from 'react'
import {Camera,Flag,Volume2,VolumeX} from 'lucide-react'
import {createTrack} from './island'
import {kartStart,lap,road,finishLine,laps,lineup,grid,pads,type RaceFrame} from './kart'
import {partyNames} from './game'
import {kartColors as paints,paintSlot} from './garage'
import {Remote,CourseGuide} from './circuit-ui'
import {Confetti} from './festive'
import type {Game,Player} from './game'

const outline=Array.from({length:512},(_,i)=>{const p=road(i*lap/512);return p.x+','+p.z}).join(' ')
type Props={g:Game,self?:Player,ended:boolean,host:boolean,seconds:number,tone?:(n:number)=>void,go:(act:string,data?:Record<string,unknown>)=>Promise<void>,audioToggle?:()=>void,audible?:boolean}
export function Rally(props:Props){
 const {g,self,ended,host,seconds,go,audible,audioToggle}=props,s=g.session!,people=s.ids.map(id=>g.players.find(p=>p.id===id)!)
 const skins=s.ids.map((id,i)=>paintSlot(s.skins?.[id]??i)),me=s.ids.indexOf(self?.id||'')
 const [frame,paint]=useState<RaceFrame>(()=>({players:skins.map((_,i)=>kartStart(i)),t:0,winner:-1,done:false}))
 const [camera,change]=useState(self?me:-1),[reverse,face]=useState(false),[ready,link]=useState(false),[failed,fail]=useState(false)
 const map=failed||camera===-2,i=camera<0?Math.floor(frame.t/6)%people.length:camera
 const f=useRef(frame),target=useRef(i),back=useRef(false),canvas=useRef<HTMLCanvasElement>(null),sound=useRef(props.tone)
 target.current=i;back.current=reverse;sound.current=props.tone
 useEffect(()=>{
 const feed=new EventSource('/circuit?epoch='+g.epoch)
 let last=-1000
 feed.onmessage=event=>{
 const next:RaceFrame=JSON.parse(event.data)
 if(next.players.length!==skins.length)return
 const j=target.current,a=f.current.players[j],b=next.players[j]
 if(Math.floor(b.d/lap)>Math.floor(a.d/lap)&&b.d>=lap)sound.current?.(1200)
 if(b.boost>a.boost)sound.current?.(800)
 // Three beeps for the lights, one long note for lights out.
 const tick=Math.floor(next.t)
 if(tick>Math.floor(f.current.t)&&tick>=lineup&&tick<=grid)sound.current?.(tick===grid?990:495)
 if(next.winner>=0&&!f.current.done)sound.current?.(1000)
 f.current=next
 if(next.done||performance.now()-last>(skins.length>=8?105:68)){paint(next);last=performance.now();link(true)}
 }
 feed.onerror=()=>link(false)
 return()=>feed.close()
 },[g.epoch])
 useEffect(()=>{
 if(map)return
 const el=canvas.current!
 let engine:ReturnType<typeof createTrack>
 try{engine=createTrack(el,skins)}catch{fail(true);return}
 if(!engine){fail(true);return}
 const lost=()=>fail(true)
 el.addEventListener('webglcontextlost',lost)
 let raf=0
 function render(t:number){
 engine!.draw(f.current,target.current,back.current,t)
 raf=requestAnimationFrame(render)
 }
 raf=requestAnimationFrame(render)
 return()=>{cancelAnimationFrame(raf);el.removeEventListener('webglcontextlost',lost);engine?.dispose()}
 },[map,g.epoch])
 const done=frame.done||ended
 useEffect(()=>{if(host&&frame.done&&!ended)void go('stop')},[host,frame.done,ended])
 const order=frame.players.map((k,j)=>({d:k.d,j})).sort((a,b)=>b.d-a.d)
 const k=frame.players[i],best=frame.winner>=0?frame.winner:order[0].d>Math.max(0,order[1]?.d??0)?order[0].j:-1
 const boosted=k.boost>frame.t
 const tags:number[][]=[]
 return <section className={'rally '+(self?'pilot':'broadcast')+(boosted?' burning':'')+(map?' atlas':'')}>
 {!map&&<canvas ref={canvas} aria-label="MIKS Indoor 3D race"/>}
 {!map&&people.map((who,j)=><span className="kartLabel" key={who.id} hidden style={{borderColor:paints[skins[j]]}}>{who.name}</span>)}
 {!map&&boosted&&<div className="slipstream"/>}
 <div className="raceBar"><PlayerButton compact/>
 <strong><Flag size={20} fill="#ffdf39"/>{self?self.name:partyNames.kart}</strong>
 <CourseGuide kart racing/>
 <span>{ready?done?'Finish':seconds+'s':'Connecting…'}</span>
 {!self&&<><button aria-pressed={camera===-1} onClick={()=>change(-1)}>Auto</button>
 <button aria-pressed={camera===-2} onClick={()=>change(-2)}>Map</button>
 <button onClick={()=>{change(i);face(!reverse)}}><Camera size={18}/> {reverse?'Chase':'Front'}</button>
 {audioToggle&&<button aria-label="Sound" onClick={audioToggle}>{audible?<Volume2/>:<VolumeX/>}</button>}
 {host&&!done&&<button onClick={()=>go('stop')}>End race</button>}</>}
 </div>
 <svg className="kartMap" viewBox="-136 -88 272 176" aria-label="Indoor circuit positions">
 <polygon points={outline} fill="none" stroke="#100f29" strokeLinejoin="round" strokeWidth="11"/>
 <polygon points={outline} fill="none" stroke="#6cdafa" strokeLinejoin="round" strokeWidth="7"/>
 <polygon points={outline} fill="none" stroke="#2d285d" strokeLinejoin="round" strokeWidth="4"/>
 <path d="M-38 54v13" stroke="white" strokeWidth="3"/>
 {pads.map((p,j)=>{const q=road(p.d,p.lane);return <circle key={j} cx={q.x} cy={q.z} r="2.6" fill="#ffb21c" stroke="#fff3a6" strokeWidth="1"/>})}
 {order.slice().reverse().map(({j,d})=>{
 const p=road(d,frame.players[j].lane)
 const labelY=p.z+(j%2?15:-9),width=people[j].name.length*6+6
 const showLabel=map&&Math.abs(p.x)+width/2<134&&Math.abs(labelY)<84&&!tags.some(([x,y,w])=>Math.abs(x-p.x)<(w+width)/2&&Math.abs(y-labelY)<14)
 if(showLabel)tags.push([p.x,labelY,width])
 return <g key={j} transform={'translate('+p.x+' '+p.z+')'}>
 <circle r={map?4:j===i?9:5} fill={paints[skins[j]]} stroke={i===j?'white':'#121133'} strokeWidth={map?1.5:2.5}/>
 {showLabel&&<text y={j%2?15:-9} fontSize="9" textAnchor="middle" fill="white" stroke="#161a3a" strokeWidth="3" paintOrder="stroke">{people[j].name}</text>}</g>
 })}
 </svg>
 {!self&&<div className="kartRank">{order.map(({j,d},rank)=><button key={j} aria-pressed={!map&&i===j} onClick={()=>change(j)}><b style={{background:paints[skins[j]]}}>{rank+1}</b>{people[j].name}<small>{Math.max(0,Math.floor(100*d/finishLine))}%</small></button>)}</div>}
 {!map&&<div className="telemetry">
 <b>#{order.findIndex(r=>r.j===i)+1}</b>
 {!self&&<strong>{people[i].name}</strong>}
 <span>Lap {Math.max(1,Math.min(laps,1+Math.floor(k.d/lap)))}/{laps}</span><span>{Math.round(k.v*3.6)} km/h</span></div>}
 {!done&&ready&&<div className="raceNotice" key={Math.floor(k.d/lap)+'-'+k.boost}>{frame.t<grid?'':frame.t<grid+1.3?'LIGHTS OUT!':boosted?'BOOST!':k.d>=lap&&k.d%lap<35?k.d>=lap*2?'FINAL LAP':'LAP 2':k.draft?'SLIPSTREAM':''}</div>}
 {!done&&ready&&frame.t<lineup&&<div className="gridCard"><strong>Starting grid</strong><ol>{people.map((who,j)=><li key={who.id} style={{animationDelay:Math.min(j*110,1400)+'ms'}}><b style={{background:paints[skins[j]]}}>{j+1}</b>{who.name}</li>)}</ol></div>}
 {!done&&ready&&frame.t>=lineup&&frame.t<grid+1.3&&<div className={'startLights n'+Math.min(3,Math.floor(frame.t-lineup))} role="status" aria-label={frame.t<grid?'Starting in '+Math.ceil(grid-frame.t):'Go'}>
 <div>{[0,1,2,3,4].map(n=><i key={n}/>)}</div><b key={Math.floor(frame.t)}>{frame.t<grid?Math.ceil(grid-frame.t):'GO!'}</b></div>}
 {self&&!done&&<Remote {...props} self={self} kart armed={ready&&frame.t>=grid}/>}
 {failed&&<div className="kartWarning">3D unavailable · Enable WebGL for the chase camera</div>}
 {done&&<div className="dashResult">
 {frame.winner>=0&&<Confetti/>}
 <strong>{best<0?'Race over':people[best].name+' wins!'}</strong>
 {host?<div>{best>=0&&<button className="yellow" onClick={()=>go('award',{pid:people[best].id,round:g.round})}>Confirm win · +3</button>}<button onClick={()=>go('skip')}>No points</button><button onClick={()=>go('replay')}>Race again</button><button onClick={()=>go('close')}>Game menu</button></div>:<span>Waiting for the host</span>}
 </div>}
 </section>
}
