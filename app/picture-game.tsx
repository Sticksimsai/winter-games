import {photoURL,retryPhoto} from './photo-source'
import {Fragment,useEffect,useRef,useState} from 'react'
import type {CSSProperties,ReactNode} from 'react'
import type {Game,Player} from './game'
import {Face} from './art'
import {PlayerButton} from './player-menu'
import {Timer,Trophy,Zap,Eye,EyeOff,Lightbulb,Check,X,Plus,Users,ChevronLeft,ChevronRight,RefreshCw,ArrowLeft,Image as Picture} from 'lucide-react'

type Props={g:Game,self?:Player,seconds:number,host:boolean,online:boolean,go:(a:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void}
const delay=(i:number)=>({animationDelay:Math.min(i*42,600)+'ms'})
function Clock({n,total}:{n:number,total:number}){
 return <b className={'pxClock'+(n<=5?' rush':'')} style={{'--time':(n/total*360)+'deg'} as CSSProperties}><Timer/>{n}s</b>
}
function Shell({game,children,phase,clock}:{game:Props,children:ReactNode,phase:string,clock?:ReactNode}){
 const {g,self}=game,s=g.session!
 return <section className={'pxShow '+(self?'pxPhone':'pxTV')}>
 <header><span><Picture/>{s.kind==='rebus'?'Say What You See':'Memory Tray'}</span>
 <small>{phase} · {s.leg||1}/{s.rounds||1}</small>
 {clock}{self&&<PlayerButton compact/>}</header>{children}</section>
}
// Vary each band's width and stagger the centres. Bounding boxes never intersect.
function Scatter({urls,seed}:{urls:string[],seed:number}){
 let state=seed+29
 function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const [portrait,orient]=useState(false)
 useEffect(()=>{const resize=()=>orient(window.innerWidth<window.innerHeight);resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[])
 const rows=portrait?[4,3,5,4,3,5]:[5,7,6,6],band=100/rows.length
 for(let i=rows.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 let i=0
 return <div className="photoCloud">{rows.map((n,r)=>Array.from({length:n},(_,j)=>{
 const src=urls[i++],w=(72+random()*20)/n,h=band*(.72+.18*random())
 const left=(j*100+(100-w*n)*random())/n,top=r*band+(band-h)*random()
 return <img key={i} alt="" draggable={false} src={src} style={{animationDelay:(i%6)*28+'ms',left:left+'%',top:top+'%',width:w+'%',height:h+'%'}}/>
 }))}</div>
}
function PhotoBuzz(props:Props){
 const {g,self,seconds,host,online,go,tone}=props,s=g.session!
 const queue=s.submitted,at=s.passed||0,current=queue[at],place=self?queue.indexOf(self.id):-1
 const ended=!!s.stopped||seconds<=0,player=(id:string)=>g.players.find(p=>p.id===id)!
 const [busy,lock]=useState(false),[peek,show]=useState(false),[zoom,enlarge]=useState(-1)
 const focus=useRef<HTMLTableRowElement>(null)
 useEffect(()=>{focus.current?.scrollIntoView?.({block:'nearest'})},[at])
 const reveal=!!s.solution&&(peek||ended&&!current)
 async function act(action:string,pid?:string){
 if(busy||!online)return
 lock(true)
 try{await go(action,{pid,round:g.round})}finally{lock(false)}
 }
 const word=s.solution||''
 const half=Math.ceil(s.duration/2),hintIn=Math.max(0,seconds-half),asked=useRef(false)
 // The host screen asks for the hint once, at half time, so nobody has to remember to.
 useEffect(()=>{
 if(!host||ended||s.hint||!online||seconds<=0||seconds>half||asked.current)return
 asked.current=true
 go('letterHint',{round:g.round}).catch(()=>{asked.current=false})
 },[host,ended,s.hint,online,seconds<=half])

 const state=place<0?ended?'Closed':'Ready':place<at?'Passed':place===at?'Your turn':place===at+1?'Up next':'Waiting'
 return <Shell game={props} phase={'Level '+(s.level||1)} clock={<Clock n={seconds} total={s.duration}/>}>
 <div className="pxStage"><div className="pxPuzzle">
 <p className="pxHow">{s.takes?'Take the marked letters from each picture’s name, then join them up.':'Say each picture out loud, left to right, then squash the words together.'}</p>
 <div className="pxSum">{s.options.map((src,i)=><Fragment key={src+i}>{i>0&&<i className="pxOp" aria-hidden="true">+</i>}<figure style={delay(i)}>
 <button aria-label={'Enlarge clue '+(i+1)} onClick={()=>enlarge(i)}><img src={photoURL(src)} onError={e=>retryPhoto(e.currentTarget,src)} alt={'Photo '+(i+1)}/></button>
 {s.labels?.[i]&&<b className="pxName">{s.labels[i]}</b>}
 {s.takes&&<figcaption className="take">{(s.takes[i]>0?'first ':'last ')+Math.abs(s.takes[i])+(Math.abs(s.takes[i])===1?' letter':' letters')}</figcaption>}</figure></Fragment>)}</div>
 {zoom>=0&&<button className="pxZoom" aria-label="Close enlarged photo" onClick={()=>enlarge(-1)}><img alt="Enlarged clue" src={photoURL(s.options[zoom])}/><X/></button>}
 <div className="pxAnswerRow"><i className="pxOp" aria-hidden="true">=</i><div className={'pxLetters'+(reveal?' solved':'')} aria-label={reveal?word:(s.letters||0)+' letters'} aria-live="polite">
 {Array.from({length:s.letters||0},(_,i)=><b style={delay(i)} key={i+':'+reveal}>{reveal?word[i]:i===0&&s.initial||''}</b>)}</div></div>
 {!ended&&!reveal&&(s.hint?<b className="pxHint on"><Lightbulb/>Hint: {s.initial?'it starts with '+s.initial:'check the picture names'}</b>:<b className="pxHint"><Lightbulb/>{hintIn?'Hint in '+hintIn+'s':'Hint coming…'}</b>)}
 {self?<><div className="pxIdentity"><Face n={self.face}/>{self.name}<b>{state}</b></div>
 {place<0&&!ended?<button className="pxBell" disabled={busy||!online} onClick={()=>act('buzz')}><Zap fill="currentColor"/>{busy?'Sending…':online?'BUZZ!':'Offline'}</button>:
 <div className="pxReceipt" key={state} role="status">{place>=0&&<b>#{place+1}</b>}{place<0?'Buzzers closed':place<at?'Good try!':place===at?'Say your word aloud!':place===at+1?'You’re next!':(place-at)+' ahead of you'}</div>}</>:
 <div className="pxJudge">
 {current?<div className="pxMic" key={current}><Face n={player(current).face}/><span><small>Answering now</small>{player(current).name}</span></div>:<strong>{ended?'Round closed':at?'Who’s next?':'Buzz when you know!'}</strong>}
 {host&&current&&<div className="pxActions"><button className="pxNo" disabled={busy} onClick={()=>act('incorrect',current)}><X/>Incorrect</button><button className="pxYes" disabled={busy} onClick={()=>act('award',current)}><Check/>Correct +3</button></div>}
 </div>}
 </div>
 {!self&&<div className="pxQueue">
 <h3>Buzz order <span>{queue.length} / {s.ids.length}</span></h3>
 <div className="pxScroll"><table><thead><tr><th>#</th><th>Player</th><th>Status</th></tr></thead><tbody>
 {[...queue,...s.ids.filter(id=>!queue.includes(id))].map((id,i)=>{
 const p=player(id),buzz=i<queue.length
 return <tr key={id+(buzz?'in':'out')} className={current===id?'on':i<at?'out':''} ref={current===id?focus:undefined}>
 <td>{buzz?i+1:'–'}</td><td><div><Face n={p.face}/>{p.name}</div></td>
 <td>{!buzz?ended?'Closed':'Ready':i<at?'Passed':i===at?'On mic':i===at+1?'Next':'Queued'}</td></tr>
 })}</tbody></table></div></div>}
 </div>
 {host&&<footer className="pxActions">
 {!ended&&<button onClick={()=>act('letterHint')} disabled={busy||!!s.hint}><Lightbulb/>{s.hint?'Hint shown':'First letter'}</button>}
 {s.solution&&(!ended||current)&&<button className="pxGold" aria-pressed={peek} onClick={()=>{show(!peek);tone?.(660)}}>{peek?<EyeOff/>:<Eye/>}{peek?'Hide answer':'Show answer here'}</button>}
 {!ended?<button onClick={()=>act('stop')}>Close buzzers</button>:<><button onClick={()=>act('skip')}>No points</button><button onClick={()=>act('replay')}><RefreshCw/>New puzzle</button></>}
 <button onClick={()=>act('close')}>Game menu</button>
 {s.solution&&(!ended||current)&&<small>Mirroring? Everyone will see the answer here.</small>}</footer>}
 </Shell>
}
export function PictureGame(props:Props){
 return props.g.session!.kind==='rebus'?<PhotoBuzz {...props}/>:<Memory {...props}/>
}
// Each sample occupies four URL-safe characters. A dot starts a stroke.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
function point(v:number){
 const n=Math.max(0,Math.min(4095,Math.round(v*4095)))
 return alphabet[n>>6]+alphabet[n%64]
}
function Ink({ink,write}:{ink:string,write?:React.Dispatch<React.SetStateAction<string>>}){
 const paper=useRef<SVGSVGElement>(null)
 useEffect(()=>{
 const pad=paper.current
 if(!pad||!write)return
 let pointer:number|null=null
 function sample(e:PointerEvent){
 if(!pad||!write||pointer!==e.pointerId)return
 // Do not paint a hover if the window missed the release.
 if(e.type==='pointermove'&&e.pointerType==='mouse'&&e.buttons===0)return
 const rect=pad.getBoundingClientRect()
 const start=e.type==='pointerdown'
 const samples=e.type==='pointermove'?e.getCoalescedEvents?.():undefined
 const points=(samples?.length?[...samples,e]:[e]).map(v=>point((v.clientX-rect.left)/rect.width)+point((v.clientY-rect.top)/rect.height))
 write(previous=>{
 let next=previous
 for(const pair of points){
 if(!start&&next.endsWith(pair))continue
 const value=next+(start&&next?'.':'')+pair
 if(value.length>12000)break
 next=value
 }
 return next
 })
 }
 function begin(e:PointerEvent){
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 pointer=e.pointerId
 try{pad?.setPointerCapture(pointer)}catch{}
 sample(e)
 }
 function finish(e:PointerEvent){
 if(pointer!==e.pointerId)return
 if(e.type==='pointerup')sample(e)
 reset()
 }
 function reset(){pointer=null}
 // A device can drop capture during a scroll or layout change.
 pad.addEventListener('pointerdown',begin)
 window.addEventListener('pointermove',sample,true)
 window.addEventListener('pointerup',finish,true)
 window.addEventListener('pointercancel',finish,true)

 return()=>{
 pad.removeEventListener('pointerdown',begin)
 window.removeEventListener('pointermove',sample,true)
 window.removeEventListener('pointerup',finish,true)
 window.removeEventListener('pointercancel',finish,true)

 }
 },[write])
 function decode(line:string,i:number){return 64*alphabet.indexOf(line[i])+alphabet.indexOf(line[i+1])}
 return <svg aria-label="Handwriting pad" className="trayPaper" viewBox="0 0 4096 4096" style={{touchAction:write?'none':'auto'}}
 ref={paper}>
 {ink.split('.').filter(Boolean).map((line,j)=>{
 let path='M'
 for(let i=0;i+3<line.length;i+=4)path+=decode(line,i)+' '+decode(line,i+2)+' '
 return <path pointerEvents="none" key={j} d={path+'l.1 0'} fill="none" stroke="#17285b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="24"/>
 })}</svg>
}
function Memory(props:Props){
 const {g,self,seconds,host,go,online,tone}=props
 const s=g.session!,report=s.report
 const study=seconds>60&&!report,remaining=study?seconds-60:seconds
 const id=self?.id||'',saved=s.answers[id]||''
 const [value,setDraft]=useState(saved),[ink,write]=useState(s.notes?.[id]||''),[pen,mode]=useState(!!s.notes?.[id])
 const seq=useRef(s.edits?.[id]||0),sending=useRef(false)
 const active=seconds>0&&!report&&!study
 const send=useRef(go)
 send.current=go
 const latest=useRef({answer:value,note:ink})
 latest.current={answer:value,note:ink}
 const pending=active&&!!self&&(value!==saved||ink!==(s.notes?.[id]||''))
 useEffect(()=>{
 if(!pending||!online)return
 async function flush(){
 if(sending.current)return
 sending.current=true
 try{await send.current('remember',{...latest.current,index:++seq.current})}finally{sending.current=false}
 }
 const interval=setInterval(flush,320)
 const first=setTimeout(flush,60)
 return()=>{clearInterval(interval);clearTimeout(first)}
 },[online,pending])
 useEffect(()=>{if(study||report||remaining<=3||remaining===60)tone?.(report?880:study?660:440)},[study,!!report,remaining<=3?remaining:remaining===60?60:0])
 if(study)return <section className="memoryWhite"><div className="photoHeader"><strong>Memory Tray</strong><span>Remember all 24</span><Clock n={remaining} total={30}/></div>
 <Scatter seed={g.epoch} urls={s.options}/></section>
 if(report)return <Review {...props}/>
 return <Shell game={props} phase="Recall" clock={<Clock n={remaining} total={60}/>}>
 <div className="pxRail"><i style={{width:remaining/60*100+'%'}}/></div>
 <h2>{active?'What was on the tray?':'Checking answers…'}</h2>
 {active&&self?<div className="pxWrite">
 <div className="trayTools">
 <button aria-pressed={!pen} onClick={()=>mode(false)}>Type</button>
 <button aria-pressed={pen} onClick={()=>mode(true)}>✎ Pen</button>
 {pen&&<button disabled={!ink} onClick={()=>write(ink.split('.').slice(0,-1).join('.'))}>↶ Undo</button>}</div>
 <div className="pxSave"><b>{pen?ink.length>11995?'Pad full · switch to Type':'Write or draw':'One item per line'}</b><span role="status">{!online?'Reconnecting…':pending?'Saving…':value||ink?'Saved ✓':'Auto-save'}</span></div>
 {pen?<Ink ink={ink} write={write}/>:<textarea aria-label="Things you remember" className="trayPaper" id="recall" placeholder="I remember…" maxLength={700} value={value} onChange={e=>setDraft(e.target.value)} autoComplete="off"/>}
 </div>:active&&<><strong>{s.submitted.length} of {s.ids.length} players have started</strong>
 <div className="pxRoll">{s.ids.map(pid=>{
 const p=g.players.find(p=>p.id===pid)!,writing=s.submitted.includes(pid)
 return <div key={pid+String(writing)} className={writing?'writing':''}><Face n={p.face}/>{p.name}{writing?<Check/>:<span>…</span>}</div>
 })}</div></>}
 {host&&<div className="pxActions"><button onClick={()=>go('stop')}>End round</button></div>}
 </Shell>
}

function Review(props:Props){
 const {g,self,host,go,tone}=props,s=g.session!,report=s.report!
 const {leaders,scores,labels}=report
 const [reviewing,review]=useState(''),[focus,inspect]=useState(-1),[rare,sort]=useState(false)
 const selected=scores.find(x=>x.id===(self?.id||reviewing))
 const next=(s.leg||1)<(s.rounds||1)
 const player=(id:string)=>g.players.find(p=>p.id===id)!
 const hits=labels.map((_,i)=>scores.filter(x=>x.hits.includes(i)))
 const order=labels.map((_,i)=>i)
 if(rare)order.sort((a,b)=>hits[a].length-hits[b].length)
 function pick(i:number){inspect(i);tone?.(400+hits[i].length*30)}
 function select(id:string){review(id);inspect(-1)}
 return <Shell game={props} phase="Results">
 <div className="pxSummary"><h2>{self?'You remembered '+(selected?.hits.length||0)+' of 24':!leaders.length?'Check the lists':leaders.length>1?'Joint leaders · '+scores[0].hits.length+'/24':player(leaders[0]).name+' leads · '+scores[0].hits.length+'/24'}</h2>
 <button onClick={()=>sort(!rare)} aria-pressed={rare}>{rare?'Tray order':'Hardest first'}</button></div>
 <div className="pxReview">
 {!self&&<div className="pxSide">{selected?<><button onClick={()=>select('')}><ArrowLeft/>All players</button>
 <h3>{player(selected.id).name} · {selected.hits.length}/24</h3>
 <small>Tap a photo to correct the score.</small>
 <div className="pxScroll">{s.notes?.[selected.id]&&<Ink ink={s.notes[selected.id]}/>}{selected.review.map(({guess,item},i)=><div className="pxGuess" key={i}><span>{guess}</span><b>{item>=0&&selected.hits.includes(item)?labels[item]+' ✓':'Check'}</b></div>)}{!selected.review.length&&!s.notes?.[selected.id]&&'No list received'}</div></>:
 <><h3><Trophy/>Scores</h3>{host&&<small>Pick a player to check their list.</small>}
 <div className="pxScroll">{scores.map(({id,hits},i)=><button className={'pxScore'+(leaders.includes(id)?' leading':'')} key={id} disabled={!host} onClick={()=>select(id)}><span>{scores.findIndex(x=>x.hits.length===hits.length)+1}</span><Face n={player(id).face}/>{player(id).name}{s.notes?.[id]?' ✎':''}<b>{hits.length}</b>{host&&<ChevronRight size={15}/>}</button>)}</div></>}</div>}
 <div className="pxGallery">{order.map((i,j)=>{
 const found=selected?.hits.includes(i),n=hits[i].length
 return <button key={labels[i]} style={delay(j)} className={'pxItem'+(found?' found':'')} aria-label={labels[i]+', '+n+' of '+scores.length+' remembered'+(found?', counted':'')} onClick={()=>{
 if(host&&selected){go('reviewItem',{pid:selected.id,index:i,easy:!!found});return}
 pick(i)
 }}>
 <img alt="" src={s.options[i]}/><span>{labels[i]}</span>
 <b><Users size={14}/>{n}/{scores.length}</b>{found&&<i><Check size={16}/></i>}
 <em style={{width:100*n/scores.length+'%'}}/>
 </button>
 })}</div>
 </div>
 {focus>=0&&<div className="pxShade" onClick={()=>inspect(-1)}><div className="pxSpot" role="dialog" aria-label={labels[focus]} onClick={e=>e.stopPropagation()}>
 <button className="pxExit" aria-label="Close" onClick={()=>inspect(-1)}><X/></button>
 <img key={focus} alt={labels[focus]} src={s.options[focus]}/><h2>{labels[focus]}</h2>
 <strong>{hits[focus].length} of {scores.length} remembered it</strong>
 <div className="pxNames">{hits[focus].map(({id})=><span key={id}><Face n={player(id).face}/>{player(id).name}</span>)}</div>
 <div className="pxActions"><button aria-label="Previous item" onClick={()=>pick(order[(order.indexOf(focus)+order.length-1)%order.length])}><ChevronLeft/></button>
 <b>{order.indexOf(focus)+1} / {order.length}</b><button aria-label="Next item" onClick={()=>pick(order[(order.indexOf(focus)+1)%order.length])}><ChevronRight/></button></div>
 </div></div>}
 {host&&<div className="pxActions">{selected?<button className="pxGold" onClick={()=>select('')}>Finish review</button>:<>
 {!!leaders.length&&<button className="pxGold" onClick={()=>go('pictureScore',{round:g.round})}><Trophy/>{leaders.length>1?'Award 1 pt each':'Award 3 pts'}{next?' & continue':''}</button>}
 <button onClick={()=>go('replay')}>New tray</button><button onClick={()=>go(next?'skip':'close')}>{next?'Skip round':'Game menu'}</button></>}</div>}
 {self&&<small>Green ticks show your matches. Tap a photo to see who got it.</small>}
 </Shell>
}
