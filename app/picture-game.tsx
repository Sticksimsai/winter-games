import {useEffect,useRef,useState} from 'react'
import type {Game,Player} from './game'
import {Face} from './art'
import {PlayerButton} from './player-menu'
import {BuzzQueue} from './arcade'
import {Timer,Trophy,Zap} from 'lucide-react'

type Props={g:Game,self?:Player,seconds:number,host:boolean,online:boolean,go:(a:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void}

// Vary each band's width and stagger the centres. Bounding boxes never intersect.
function Scatter({urls,seed}:{urls:string[],seed:number}){
 let state=seed+29
 function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const rows=[5,7,6,6]
 for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 let i=0
 return <div className="photoCloud">{rows.map((n,r)=>Array.from({length:n},(_,j)=>{
 const src=urls[i++],w=(72+random()*20)/n,h=18+4*random()
 const left=(j*100+(100-w*n)*random())/n,top=r*25+(25-h)*random()
 return <img key={i} alt="" draggable={false} src={src} style={{left:left+'%',top:top+'%',width:w+'%',height:h+'%'}}/>
 }))}</div>
}
function PhotoBuzz({g,self,seconds,host,online,go}:Props){
 const s=g.session!,place=self?s.submitted.indexOf(self.id):-1,ended=!!s.stopped||seconds<=0
 const [busy,lock]=useState(false)
 return <section className={'photoBuzz '+(self?'handset':'studioBoard')}>
 <div className="photoHeader"><strong>Say What You See</strong><b><Timer/>{seconds}s</b>{self&&<PlayerButton compact/>}</div>
 <div className="photoTriplet">{s.options.map((url,i)=><figure key={i}><img src={url} alt={'Clue '+(i+1)}/><figcaption>{i+1}</figcaption></figure>)}</div>
 {s.solution&&<h2>{s.solution}</h2>}
 {self&&place<0&&!ended&&<button className="photoBell" disabled={busy||!online} onClick={async()=>{if(busy)return;lock(true);try{await go('buzz')}finally{lock(false)}}}><Zap fill="currentColor"/>{busy?'Sending…':online?'BUZZ!':'Offline'}</button>}
 {place>=0&&<strong>Buzzed in · #{place+1}</strong>}
 <BuzzQueue g={g} self={self} ended={ended} host={host} go={go}/>
 {host&&<div className="actions">{!ended?<button onClick={()=>go('stop')}>Close buzzers</button>:<button onClick={()=>go('replay')}>New puzzle</button>}<button onClick={()=>go('close')}>Game menu</button></div>}
 </section>
}
export function PictureGame(props:Props){
 if(props.g.session!.kind==='rebus')return <PhotoBuzz {...props}/>
 return <Memory {...props}/>
}
function Memory({g,self,seconds,host,go,online,tone}:Props){
 const s=g.session!,report=s.report
 const study=seconds>60&&!report,remaining=study?seconds-60:seconds
 const id=self?.id||'',saved=s.answers[id]||''
 const [draft,setDraft]=useState(saved),[reviewing,review]=useState('')
 const seq=useRef(s.edits?.[id]||0),sending=useRef(false)
 const active=seconds>0&&!report&&!study
 const send=useRef(go)
 send.current=go
 const latest=useRef(draft)
 latest.current=draft
 const pending=active&&!!self&&draft!==saved
 useEffect(()=>{
 if(!pending||!online)return
 async function flush(){
 if(sending.current)return
 sending.current=true
 try{await send.current('remember',{answer:latest.current,index:++seq.current})}finally{sending.current=false}
 }
 const interval=setInterval(flush,320)
 const first=setTimeout(flush,60)
 return()=>{clearInterval(interval);clearTimeout(first)}
 },[online,pending])
 useEffect(()=>{if(study||report||remaining<=3||remaining===60)tone?.(report?880:study?660:440)},[study,!!report,remaining<=3?remaining:remaining===60?60:0])
 const player=(pid:string)=>g.players.find(p=>p.id===pid)!
 const next=(s.leg||1)<(s.rounds||1)
 const selected=report?.scores.find(x=>x.id===(id||reviewing))
 const draw=report&&report.leaders.length>1
 if(study)return <section className="memoryWhite"><div className="photoHeader"><strong>Memory Tray</strong><span>Remember all 24</span><b><Timer/>{remaining}s</b></div>
 <Scatter seed={g.epoch} urls={s.options}/></section>
 return <section className={'picturePlay'+(self?' onPhone':'')+(report?' pictureFinal':'')}>
 <div className="pictureTop"><strong>Memory Tray</strong>{!report&&<b className={remaining<=5?'rush':''}><Timer/>{remaining}s</b>}{self&&<PlayerButton compact/>}</div>
 {!report&&<div className="pictureTime"><i style={{width:100*remaining/60+'%'}}/></div>}
 {report?<><h2>{!report.leaders.length?'No matches yet':draw?'Joint leaders':player(report.leaders[0]).name+' wins!'}</h2>
 {host&&<strong>Choose a player to review their list.</strong>}
 <div className="pictureResults">{report.scores.filter(x=>!self||x.id===id).map(({id,hits})=>
 <button key={id} disabled={!host} aria-pressed={selected?.id===id} onClick={()=>review(reviewing===id?'':id)} className={report.leaders.includes(id)?'picWinner':''}><Face n={player(id).face}/><strong>{player(id).name}</strong>{report.leaders.includes(id)&&<Trophy size={20}/>}<b>{hits.length}/24</b></button>)}</div>
 {selected&&<div className="photoReview"><strong>{player(selected.id).name} · {selected.hits.length} counted</strong>
 <div>{selected.review.map(({guess,item},i)=><span key={i}>{guess}{item>=0?' → '+report.labels[item]:' ?'}</span>)}{!selected.review.length&&'No list received'}</div>
 {host&&<p>Tap a photo below to add or remove credit. Each photo counts once.</p>}</div>}
 {host&&!selected&&<div className="actions">
 {!!report.leaders.length&&<button className="yellow" onClick={()=>go('pictureScore',{round:g.round})}>{draw?'Award 1 pt each':'Award 3 pts'}{next?' & continue':''}</button>}
 <button onClick={()=>go('replay')}>New tray</button>
 <button onClick={()=>go(next?'skip':'close')}>{next?'Skip round':'Game menu'}</button></div>}
 {host&&selected&&<button className="yellow" onClick={()=>review('')}>Finish review</button>}
 <div className="pictureKey">{report.labels.map((x,i)=>{
 const hit=!!selected?.hits.includes(i)
 return <button type="button" key={x} disabled={!host||!selected} aria-pressed={hit} onClick={()=>go('reviewItem',{pid:selected?.id,index:i,easy:hit})}><img alt="" src={s.options[i]}/>{x}{hit?' ✓':''}</button>
 })}</div>
 </>:<>
 <h2>What was on the tray?</h2>
 {!active?<b>Checking answers…</b>:self?<div className="memoryInput">
 <label htmlFor="recall">Type one item per line or separate with commas.</label>
 <textarea id="recall" rows={6} maxLength={700} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type your list here…" autoComplete="off"/>
 <strong role="status">{!online?'Reconnecting…':pending?'Saving…':draft?'Saved ✓':'Saves automatically'}</strong>
 <button className="yellow" disabled={!draft.trim()||/[,;\n]\s*$/.test(draft)} onPointerDown={e=>e.preventDefault()} onClick={()=>{setDraft(draft.trimEnd()+'\n');document.getElementById('recall')?.focus()}}>+ Next item</button>
 </div>:<><strong>{s.submitted.length} of {s.ids.length} writing lists</strong>
 <div className="pictureResults">{s.ids.map(pid=><div key={pid}><Face n={player(pid).face}/><strong>{player(pid).name}</strong><b>{s.submitted.includes(pid)?'✓':'…'}</b></div>)}</div></>}
 {host&&<div className="actions"><button onClick={()=>go('stop')}>End round</button></div>}
 </>}
 </section>
}
