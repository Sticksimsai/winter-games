import {PlayerButton} from './player-menu'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Check,Eye,EyeOff,Trash2,Undo2,Redo2,Eraser,PaintBucket,Volume2,Brush,Zap} from 'lucide-react'
import {Game,Player,Stroke,pictures} from './game'
import {Face} from './art'

type Props={g:Game,self?:Player,host:boolean,ended:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
const paints=['#172846','#e84459','#ff9700','#15895d','#2867ee','#8e4acb','#ffda24','#fb68ae','#77462d','#62d8f8','#98e241','#ffffff']
const labels=['Navy','Red','Orange','Green','Blue','Purple','Yellow','Pink','Brown','Sky','Lime','White']
const papers=[11,9,6,10,7,0,1,2,3,4,5,8]
type Snapshot={ink:Stroke[],paper:number}
function Paper({g,self,ended,go}:Props){
 const p=g.session!.party!,artist=self?.id===p.lead
 const [ink,set]=useState<Stroke[]>(p.ink||[]),[color,pick]=useState(0)
 const [size,resize]=useState(22),[fill,bucket]=useState(false)
 const [paper,tint]=useState(p.paper||0),bg=useRef(paper)
 const undo=useRef<Snapshot[]>([]),redo=useRef<Snapshot[]>([])
 const lines=useRef(ink),revision=useRef(p.revision||0),pointer=useRef<number|null>(null),timer=useRef(0)
 const pending=useRef(false),dirty=useRef(false),disposed=useRef(false)
 const [retry,showRetry]=useState(false)
 const active=artist&&!ended
 const [trace,guide]=useState(false)
 const picture=active&&p.secret&&pictures[p.secret]
 const full=ink.length>=140||JSON.stringify(ink).length>=12600
 function save(){
 undo.current=[...undo.current.slice(-29),{ink:lines.current,paper:bg.current}]
 redo.current=[]
 }
 function restore(back:boolean){
 const next=(back?undo:redo).current.pop()
 if(!next)return
 const stack=back?redo:undo
 stack.current.push({ink:lines.current,paper:bg.current})
 bg.current=next.paper;tint(next.paper);update(next.ink)
 }
 useEffect(()=>{
 disposed.current=false
 return()=>{disposed.current=true;clearTimeout(timer.current)}
 },[])
 useEffect(()=>{
 showRetry(false)
 const t=setTimeout(()=>showRetry(revision.current>(p.revision||0)),1800)
 return()=>clearTimeout(t)
 },[p.revision,ink])
 async function flush(){
 timer.current=0
 if(pending.current||disposed.current)return
 dirty.current=false;pending.current=true
 try{await go('sketch',{ink:lines.current,paper:bg.current,index:++revision.current})}
 finally{
 pending.current=false
 if(dirty.current&&!timer.current&&!disposed.current)void flush()
 }
 }
 function update(next:Stroke[]){
 // Keep long scribbles under the live message limit, retaining the endpoints.
 if(JSON.stringify(next).length>12300){
 next=next.map(line=>line.points.length<9?line:{...line,points:line.points.filter((_,i,a)=>i%2===0||i===a.length-1)})
 }
 lines.current=next;set(next)
 dirty.current=true
 if(!timer.current)timer.current=window.setTimeout(flush,150)
 }
 function draw(e:PointerEvent<SVGSVGElement>,start:boolean){
 if(!active||!e.isPrimary||e.button>0)return
 const matrix=e.currentTarget.getScreenCTM()
 if(!matrix)return
 const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
 const x=Math.max(0,Math.min(999,Math.round(pos.x)))
 const y=Math.max(0,Math.min(699,Math.round(pos.y)))
 const pt=x*1000+y
 if(start){
 if(full||pointer.current!==null)return
 save()
 e.currentTarget.setPointerCapture(e.pointerId);pointer.current=e.pointerId
 update([...lines.current,{color,width:color===12?Math.max(size,50):size,points:[pt]}])
 }else if(e.pointerId===pointer.current){
 const list=lines.current,last=list.at(-1)
 if(!last||JSON.stringify(list).length>=12600)return
 const old=last.points.at(-1)!
 if(Math.hypot(Math.floor(old/1000)-x,old%1000-y)<6)return
 // Discard near-collinear samples to leave room for longer doodles.
 const a=last.points.at(-2)
 const dx=a===undefined?0:Math.floor(a/1000)-x,dy=a===undefined?0:a%1000-y
 const length=Math.hypot(dx,dy)
 const straight=length>0&&length<75&&Math.abs(dx*(old%1000-y)-dy*(Math.floor(old/1000)-x))<1.8*length&&Math.hypot(Math.floor(old/1000)-x,old%1000-y)<length
 const pts=straight?last.points.slice(0,-1):last.points
 update([...list.slice(0,-1),{...last,points:[...pts,pt]}])
 }
 }
 const background=paints[papers[active?paper:p.paper||0]]
 const visible=active?ink:p.ink||[]
 return <div className="sketch">
 <svg style={{background}} className={active?'paper pencil':'paper'} viewBox="0 0 1000 700" aria-label={active?'Draw with your finger':'Live drawing'} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e,false)} onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null}>
 {picture&&trace&&<text x="500" y="350" textAnchor="middle" dominantBaseline="central" fontSize="460" opacity=".24" pointerEvents="none">{picture}</text>}
 {(!visible.length&&!(picture&&trace))&&<text x="500" y="370" textAnchor="middle" fill="#7d91af" fontSize="46">{active?'Draw here':'Waiting for a sketch…'}</text>}
 {visible.map((l,i)=><path key={i} stroke={l.color===12?background:paints[l.color]} strokeWidth={l.width||12} strokeLinecap="round" strokeLinejoin="round" fill="none" d={'M'+l.points.map(n=>Math.floor(n/1000)+','+n%1000).join(' L')+' l.1 .1'}/>)}
 </svg>
 {active&&<><div className="crayons">{paints.map((c,i)=><button key={c} aria-label={(fill?'Paper ':'')+labels[i]} aria-pressed={fill?papers[paper]===i:color===i} style={{background:c,color:[6,9,10,11].includes(i)?'#15284a':'white'}} onClick={()=>{
 if(fill){save();bg.current=papers.indexOf(i);tint(bg.current);update(lines.current);bucket(false)}
 else pick(i)
 }}>{(fill?papers[paper]===i:color===i)&&<Check/>}</button>)}</div>
 <div className="brushes">
 {[8,22,50,90].map((w,i)=><button key={w} aria-label={['Thin','Regular','Thick','Jumbo'][i]} aria-pressed={!fill&&size===w} onClick={()=>{resize(w);bucket(false)}}><i style={{width:6+i*6,background:paints[color]||'#263653'}}/></button>)}
 <button aria-label="Eraser" aria-pressed={color===12&&!fill} onClick={()=>{pick(color===12?0:12);bucket(false)}}><Eraser/></button>
 <button aria-label="Paper colour" aria-pressed={fill} onClick={()=>bucket(!fill)}><PaintBucket/></button>
 <button aria-label="Undo" disabled={!undo.current.length} onClick={()=>restore(true)}><Undo2/></button>
 <button aria-label="Redo" disabled={!redo.current.length} onClick={()=>restore(false)}><Redo2/></button>
 <button aria-label="Clear" disabled={!ink.length} onClick={()=>{save();update([])}}><Trash2/></button></div>
 {picture&&<button className="traceToggle" aria-pressed={trace} onClick={()=>guide(!trace)}>{trace?<EyeOff/>:<Eye/>}{trace?'Hide tracing picture':'Trace the picture'}</button>}
 {fill&&<strong>Choose a background colour</strong>}
 {full&&<b>Canvas full · Undo a stroke or clear to keep drawing</b>}
 {retry&&<button className="resend" onClick={()=>update(lines.current)}>Resend drawing</button>}</>}
 </div>
}
export function Drawing(props:Props&{online:boolean,seconds:number,listen?:(slot:number)=>void}){
 const {g,self,go,host,ended,online,seconds,listen}=props,s=g.session!,p=s.party!
 const [hidden,hide]=useState(false),[busy,lock]=useState(false)
 const player=(id:string)=>g.players.find(x=>x.id===id)!
 const artist=player(p.lead!),mine=self?.id===p.lead
 const current=s.submitted[s.passed||0],place=self?s.submitted.indexOf(self.id)+1:0
 const clock=ended?'Round closed':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 async function send(act:string,pid?:string){
 if(busy)return
 lock(true)
 try{await go(act,{pid,round:g.round})}finally{lock(false)}
 }
 const message=!online?'Reconnecting…':current?current===self?.id?'Your turn to guess!':player(current).name+' is guessing':ended?'Buzzers closed':'Buzz when you know it!'
 const answer=p.revealed&&<b className="paintAnswer">It was {p.secret}!</b>
 if(self)return <section className="paintPhone">
 <div className="paintLine"><Face n={self.face}/>{self.name}<PlayerButton compact/><b>{clock}</b></div>
 {mine&&!p.revealed?<button className="paintClue" aria-pressed={!hidden} onClick={()=>hide(!hidden)}>
 {hidden?<><Eye/>Show clue</>:<><span>{pictures[p.secret||'']}</span>{p.secret}<EyeOff/></>}</button>:answer||<strong>{artist.name} is drawing</strong>}
 <Paper {...props}/>
 {!mine&&!place&&!ended&&<button className="paintBuzz" disabled={busy||!online} onClick={()=>send('buzz')}><Zap fill="white"/> BUZZ!</button>}
 <b role="status">{place?'#'+place+' · ':''}{mine&&!current&&!ended&&online?'Draw with your finger':message}</b>
 </section>
 function rail(side:number){
 const ids=s.ids.filter((_,i)=>i%2===side)
 return <div className={'paintRail'+(ids.length>4?' smallRail':'')+(ids.length>7?' packed':'')}>
 {ids.map(id=>{
 const who=player(id),index=s.submitted.indexOf(id),active=id===current,passed=index>=0&&index<(s.passed||0)
 return <button type="button" key={id} className={active?'speaking':passed?'wasWrong':index>=0?'queued':id===artist.id?'artistSeat':''}
 aria-label={'Play '+who.name+'’s buzzer'} onClick={()=>listen?.(g.players.indexOf(who))}>
 <span className="paintPortrait"><Face n={who.face}/><small>{who.score} pts</small></span>
 <strong>{who.name}</strong>
 <span key={index+'-'+active}>{id===artist.id?<><Brush/>Drawing</>:passed?'Passed':active?<><Zap/>#{index+1} Guess!</>:index>=0?'#'+(index+1)+' Waiting':<><Volume2/>Buzzer</>}</span>
 </button>
 })}
 </div>
 }
 return <section className="paintShow">
 {rail(0)}
 <div className="paintCentre">
 <div className="paintLine"><span>Round {s.leg||1}/{s.rounds||1}</span><strong>{artist.name} is drawing</strong><b>{clock}</b></div>
 <Paper {...props}/>
 <div className="paintInfo" aria-live="polite">{answer}<span key={current}>{message}</span></div>
 {host&&<div className="paintJudge">
 {current?<><button disabled={busy} onClick={()=>send('incorrect',current)}>Incorrect</button><button className="paintHit" disabled={busy} onClick={()=>send('award',current)}>Correct · +3</button></>:ended&&<><button onClick={()=>send('award','draw')}>Draw · +1 each</button><button onClick={()=>send('skip')}>No points</button></>}
 {!p.revealed&&<button className="yellow" onClick={()=>send('reveal')}>{ended?'Reveal':'Close & reveal'}</button>}
 {!ended?<button onClick={()=>send('stop')}>Close buzzers</button>:<><button onClick={()=>send('replay')}>Next artist</button><button onClick={()=>send('close')}>Game menu</button></>}
 </div>}
 </div>
 {rail(1)}
 </section>
}
