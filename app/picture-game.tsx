import {useEffect,useRef,useState} from 'react'
import type {Game,Player} from './game'
import {Face} from './art'
import {PlayerButton} from './player-menu'
import {Timer,Trophy} from 'lucide-react'

type Props={g:Game,self?:Player,seconds:number,host:boolean,online:boolean,go:(a:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void}
export function PictureGame({g,self,seconds,host,go,online,tone}:Props){
 const s=g.session!,memory=s.kind==='memory',report=s.report
 const study=memory&&seconds>30&&!report,remaining=study?seconds-30:seconds
 const id=self?.id||'',saved=s.answers[id]||''
 const [draft,setDraft]=useState(saved),[busy,setBusy]=useState(false)
 const seq=useRef(s.edits?.[id]||0),sending=useRef(false)
 const active=seconds>0&&!report&&!study
 const send=useRef(go)
 send.current=go
 // One autosave at a time, with the latest text sent after the previous save.
 const latest=useRef(draft)
 latest.current=draft
 const pending=memory&&active&&!!self&&draft!==saved
 useEffect(()=>{
 if(!pending||!online)return
 async function flush(){
 if(sending.current)return
 sending.current=true
 try{await send.current('remember',{answer:latest.current,index:++seq.current})}finally{sending.current=false}
 }
 const interval=setInterval(flush,350)
 const first=setTimeout(flush,90)
 return()=>{clearInterval(interval);clearTimeout(first)}
 },[online,pending])
 useEffect(()=>{if(study||report||remaining===3||remaining===2||remaining===1||memory&&remaining===30)tone?.(report?880:study?660:440)},[study,!!report,remaining<=3?remaining:remaining===30?30:0])
 const name=(pid:string)=>g.players.find(p=>p.id===pid)?.name
 const hits=report?.scores.find(x=>x.id===id)?.hits||[]
 const draw=report&&report.leaders.length>1
 const title=memory?'Memory Tray':'Say What You See'
 const count=draft.split(/[,;\n]/).filter(x=>x.trim()).length
 const list=report?.scores.filter(x=>!self||x.id===id)
 const next=(s.leg||1)<(s.rounds||1)
 return <section className={'picturePlay'+(self?' onPhone':'')+(report?' pictureFinal':'')}>
 <div className="pictureTop"><strong>{title}</strong>{!report&&<b className={remaining<=3?'rush':''}><Timer/>{remaining}s</b>}{self&&<PlayerButton compact/>}</div>
 {!report&&<div className="pictureTime"><i style={{width:100*remaining/(study?10:memory?30:s.duration)+'%'}}/></div>}
 {report?<><h2>{!report.leaders.length?'No correct answers':draw?'Joint leaders':name(report.leaders[0])+' wins!'}</h2>
 {!memory&&<strong className="pictureWord">{report.labels[0]}</strong>}
 <div className="pictureResults">{list?.map(({id,hits})=>{
 const p=g.players.find(p=>p.id===id)!
 return <div key={id} className={report.leaders.includes(id)?'picWinner':''}><Face n={p.face}/><strong>{p.name}</strong>{report.leaders.includes(id)&&<Trophy size={20}/>}<b>{memory?hits.length+'/24':hits.length?'✓':'✗'}</b></div>
 })}</div>
 {self&&!memory&&<div>Your guess · {saved||'No answer'}</div>}
 {host&&<div className="actions">
 {!!report.leaders.length&&<button className="yellow" onClick={()=>go('pictureScore',{round:g.round})}>{draw?'Award 1 pt each':'Award 3 pts'}{next?' & continue':''}</button>}
 <button onClick={()=>go('replay')}>New {memory?'tray':'puzzle'}</button>
 <button onClick={()=>go(next?'skip':'close')}>{next?'Skip round':'Game menu'}</button></div>}
 {memory&&<div className="pictureKey">{report.labels.map((x,i)=><div key={x} className={hits.includes(i)?'hit':''}>{s.options[i]} {x}{hits.includes(i)?' ✓':''}</div>)}</div>}
 </>:<>
 <h2>{study?'Remember these 24 objects':memory?'What was on the tray?':'What word or phrase is this?'}</h2>
 {(study||!memory)&&<div className={memory?'pictureTray':'picturePuzzle'}>{s.options.map((icon,i)=><div key={i}>{icon}</div>)}</div>}
 {study?<div>Look closely · The pictures will disappear</div>:!active?<b>Checking answers…</b>:self?memory?
 <div className="memoryInput">
 <label htmlFor="recall">Separate items with commas or new lines.</label>
 <textarea id="recall" rows={5} maxLength={700} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type your list here…" autoComplete="off"/>
 <strong>{count>24?'Only the first 24 count':count+' / 24'} · {!online?'Reconnecting…':pending?'Saving…':draft?'Saved ✓':'Saves automatically'}</strong>
 <button className="yellow" disabled={!draft.trim()||/[,;\n]\s*$/.test(draft)||count>=24} onPointerDown={e=>e.preventDefault()} onClick={()=>{setDraft(draft.trimEnd()+'\n');document.getElementById('recall')?.focus()}}>+ Next item</button>
 </div>:saved?<b>Guess locked in · {saved}</b>:<form className="memoryInput" onSubmit={async e=>{e.preventDefault();if(busy||!draft.trim())return;setBusy(true);try{await go('answer',{answer:draft.trim()})}finally{setBusy(false)}}}>
 <input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={100} aria-label="Your guess" placeholder="Your guess" autoComplete="off"/>
 <button className="yellow" disabled={busy||!online||!draft.trim()}>Lock in guess</button></form>:
 <><strong>{s.submitted.length} of {s.ids.length} {memory?'writing lists':'locked in'}</strong>
 <div className="pictureResults">{s.ids.map(pid=><div key={pid}><Face n={g.players.find(p=>p.id===pid)!.face}/><strong>{name(pid)}</strong><b>{s.submitted.includes(pid)?'✓':'…'}</b></div>)}</div></>}
 {host&&<div className="actions"><button onClick={()=>go('stop')}>End round</button></div>}
 </>}
 </section>
}
