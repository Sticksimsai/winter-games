import {PlayerButton} from './player-menu'
import {useEffect,useRef,useState} from 'react'
import {Camera,Flag,Volume2,VolumeX} from 'lucide-react'
import {createTrack} from './island'
import {kartStart,lap,road,items,type RaceFrame} from './kart'
import {paints,runners} from './course'
import {Remote} from './circuit-ui'
import {Confetti} from './festive'
import type {Game,Player} from './game'

const outline=Array.from({length:160},(_,i)=>{const p=road(i*5);return p.x+','+p.z}).join(' ')
type Props={g:Game,self?:Player,ended:boolean,host:boolean,seconds:number,tone?:(n:number)=>void,go:(act:string,data?:Record<string,unknown>)=>Promise<void>,audioToggle?:()=>void,audible?:boolean}
export function Rally(props:Props){
 const {g,self,ended,host,seconds,go,audible,audioToggle}=props,s=g.session!,people=s.ids.map(id=>g.players.find(p=>p.id===id)!)
 const skins=s.ids.map((id,i)=>s.skins?.[id]??i%8),me=s.ids.indexOf(self?.id||'')
 const [frame,paint]=useState<RaceFrame>(()=>({players:skins.map((_,i)=>kartStart(i)),t:0,winner:-1,done:false}))
 const [camera,change]=useState(self?me:-1),[reverse,face]=useState(false),[ready,link]=useState(false),[failed,fail]=useState(false)
 const map=failed||camera===-2,i=camera<0?Math.floor(frame.t/6)%people.length:camera
 const f=useRef(frame),target=useRef(i),back=useRef(false),canvas=useRef<HTMLCanvasElement>(null),sound=useRef(props.tone)
 target.current=i;back.current=reverse;sound.current=props.tone
 useEffect(()=>{
 const feed=new EventSource('/circuit?epoch='+g.epoch)
 let last=-1000
 feed.onmessage=event=>{
 const next:RaceFrame=JSON.parse(event.data),j=target.current,a=f.current.players[j],b=next.players[j]
 if(b.pick!==a.pick)sound.current?.(1200)
 if(b.boost>a.boost)sound.current?.(800)
 if(b.hit>a.hit)sound.current?.(150)
 if(next.winner>=0&&!f.current.done)sound.current?.(1000)
 f.current=next
 if(next.done||performance.now()-last>68){paint(next);last=performance.now();link(true)}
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
 {!map&&<canvas ref={canvas} aria-label="Coral Key 3D race"/>}
 {!map&&people.map((who,j)=><span className="kartLabel" key={who.id} hidden style={{borderColor:paints[skins[j]]}}>{who.name}</span>)}
 {!map&&boosted&&<div className="slipstream"/>}
 <div className="raceBar"><PlayerButton compact/>
 <strong><Flag size={20} fill="#ffdf39"/>{self?self.name:'Sunburst Rally'}</strong>
 <span>{ready?done?'Finish':seconds+'s':'Connecting…'}</span>
 {!self&&<><button aria-pressed={camera===-1} onClick={()=>change(-1)}>Auto</button>
 <button aria-pressed={camera===-2} onClick={()=>change(-2)}>Map</button>
 <button onClick={()=>{change(i);face(!reverse)}}><Camera size={18}/> {reverse?'Chase':'Front'}</button>
 {audioToggle&&<button aria-label="Sound" onClick={audioToggle}>{audible?<Volume2/>:<VolumeX/>}</button>}
 {host&&!done&&<button onClick={()=>go('stop')}>End race</button>}</>}
 </div>
 <svg className="kartMap" viewBox="-180 -145 360 290" aria-label="Coral Key track positions">
 <polygon points={outline} fill="#0c8577" stroke="#92d845" strokeWidth="26"/>
 <polygon points={outline} fill="none" stroke="#222946" strokeWidth="17"/>
 <polygon points={outline} fill="none" stroke="#c8efff" strokeDasharray="5 5" strokeWidth="1.3"/>
 <path d="M0 -108V-77" stroke="white" strokeWidth="4"/>
 {map&&items.map((p,j)=>{const a=road(p.d,p.lane);return <circle key={j} cx={a.x} cy={a.z} r={2} fill={p.kind==='cone'?'#ff6464':p.kind==='pad'?'#ffdb23':'#6affff'}/>})}
 {map&&<text x="0" y="5" textAnchor="middle" fill="white" fontSize="19">Coral Key</text>}
 {order.slice().reverse().map(({j,d})=>{
 const p=road(d,frame.players[j].lane)
 const labelY=p.z+(j%2?15:-9),width=people[j].name.length*6+6
 const showLabel=map&&Math.abs(p.x)+width/2<179&&Math.abs(labelY)<140&&!tags.some(([x,y,w])=>Math.abs(x-p.x)<(w+width)/2&&Math.abs(y-labelY)<14)
 if(showLabel)tags.push([p.x,labelY,width])
 return <g key={j} transform={'translate('+p.x+' '+p.z+')'}>
 <circle r={map?5:j===i?14:10} fill={paints[skins[j]]} stroke={i===j?'white':'#121133'} strokeWidth={map?1.5:4}/>
 {showLabel&&<text y={j%2?15:-9} fontSize="9" textAnchor="middle" fill="white" stroke="#161a3a" strokeWidth="3" paintOrder="stroke">{people[j].name}</text>}</g>
 })}
 </svg>
 {!self&&<div className="kartRank">{order.map(({j,d},rank)=><button key={j} aria-pressed={!map&&i===j} onClick={()=>change(j)}><b style={{background:paints[skins[j]]}}>{rank+1}</b>{people[j].name}<small>{Math.max(0,Math.floor(50*d/lap))}%</small></button>)}</div>}
 {!map&&<div className="telemetry">
 <b>#{order.findIndex(r=>r.j===i)+1}</b>
 <strong>{self?runners[skins[i]]:people[i].name}</strong>
 <span>Lap {k.d>=lap?2:1}/2</span><span>{Math.round(k.v*3.6)} km/h</span></div>}
 {!map&&!done&&<div className="raceNotice" key={k.pick+'-'+k.boost+'-'+k.hit}>{k.hit>frame.t?'Cone!':boosted?'BOOST!':k.pick>=0&&k.d-k.pick<24?'+1 BOOST':k.draft?'SLIPSTREAM':''}</div>}
 {self&&!done&&frame.t<5&&<span className="kartTip">Steer left or right · Pull back to brake</span>}
 {self&&!done&&<Remote {...props} self={self} fuel={boosted?0:k.fuel}/>}
 {failed&&<div className="kartWarning">3D unavailable · Enable WebGL for the chase camera</div>}
 {done&&<div className="dashResult">
 {frame.winner>=0&&<Confetti/>}
 <strong>{best<0?'Race over':people[best].name+' wins!'}</strong>
 {host?<div>{best>=0&&<button className="yellow" onClick={()=>go('award',{pid:people[best].id,round:g.round})}>Confirm win · +3</button>}<button onClick={()=>go('skip')}>No points</button><button onClick={()=>go('replay')}>Race again</button><button onClick={()=>go('close')}>Game menu</button></div>:<span>Waiting for the host</span>}
 </div>}
 </section>
}
