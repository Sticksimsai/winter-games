import {useEffect,useRef,useState} from 'react'
import {Game,Player,topHands} from './game'
import {Face} from './art'
import {mascot} from './teams'
type Props={g:Game,self?:Player,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
export function RoundPicker({g,go}:Props){
 const s=g.session!,board=s.board
 const dealt=s.party?.hands?.every(h=>h.cards.every(n=>n>=0))
 const suggested=s.party?.champions|| (s.party?.hands?dealt?topHands(s.party.hands):[]:s.party?.solver?[s.party.solver]:board?.winners?.flatMap(i=>board.sides[i])||[])
 const sides=g.names?.length?g.teams:s.ids.map(id=>[id])
 const [pick,set]=useState('')
 const names=sides.map((t,i)=>g.names?.[i]||g.players.find(p=>p.id===t[0])?.name)
 return <section className="roundPicker">
 <strong>Who won round {g.round}?</strong>
 {!!s.party?.champions?.length&&!g.names?.length&&<button className="yellow" onClick={()=>go('record',{round:g.round,results:Object.fromEntries(s.ids.map(id=>[id,suggested.includes(id)?suggested.length>1&&!s.party?.stage?'D':'W':'L']))})}>Confirm {suggested.length>1&&!s.party.stage?'tie · +1 each':'winners · +3 each'}</button>}
 {dealt&&!g.names?.length&&suggested.length>1&&<button className="yellow" onClick={()=>go('record',{round:g.round,results:Object.fromEntries(s.ids.map(id=>[id,suggested.includes(id)?'D':'L']))})}>Give tied winners 1 point each</button>}
 {sides.length>6?<select aria-label="Round winner" value={pick} onChange={e=>set(e.target.value)}>
 <option value="">Choose winner…</option>
 {sides.map((t,i)=><option key={t[0]} value={t[0]}>{t.some(id=>suggested.includes(id))?'★ ':''}{names[i]}</option>)}
 <option value="draw">Draw</option></select>:<div className="actions">{sides.map((t,i)=><button key={i} aria-pressed={pick===t[0]} onClick={()=>set(t[0])}>
 {t.includes(g.winner)?'⚡ ':t.some(id=>suggested.includes(id))?'★ ':''}{names[i]}</button>)}
 <button aria-pressed={pick==='draw'} onClick={()=>set('draw')}>Draw</button></div>}
 {pick&&pick!=='draw'&&<span>{names[sides.findIndex(t=>t[0]===pick)]} wins · Others get 0</span>}
 {pick&&<button className="yellow"  onClick={()=>go('award',{pid:pick,round:g.round})}>{pick==='draw'?'Give everyone 1 point':'Confirm win · +3'}</button>}
 </section>
}
export function BuzzQueue({g,self,go,ended,host}:Props&{ended:boolean,host:boolean}){
 const s=g.session!,ids=s.submitted,passed=s.passed||0
 const [busy,lock]=useState(false)
 const player=(id:string)=>g.players.find(p=>p.id===id)!
 const current=player(ids[passed])
 const queue=useRef<HTMLOListElement>(null)
 useEffect(()=>{
 const list=queue.current,line=list?.children[passed] as HTMLElement|undefined
 if(list&&line)list.scrollTop=Math.max(0,line.offsetTop-list.offsetTop-12)
 },[passed,current?.id])
 const team=(id:string)=>{const i=g.teams.findIndex(t=>t.includes(id)),name=g.names?.[i];return name?mascot(name,i)+' '+name:undefined}
 async function judge(act:string,pid:string){
 if(busy)return
 lock(true)
 try{await go(act,{pid,round:g.round})}finally{lock(false)}
 }
 if(self){
 const place=ids.indexOf(self.id)
 return <strong className="myBuzz" role="status">{place>=0&&place<passed?'Incorrect · Wait for the next question':current?.id===self.id?'Your turn to answer!':place>=0?place===passed+1?'You’re next':(place-passed)+' ahead of you':ended?'Buzzers closed':current?current.name+' is answering':'Ready to buzz'}</strong>
 }
 return <div className="arena buzzStage">
 <div className="spotlight" aria-live="polite">
 {current?<div className="onMic" key={current.id}>
 <Face n={current.face}/>
 <div><b>⚡ #{passed+1} · ANSWERING</b>
 <strong>{current.name}</strong>{team(current.id)}</div></div>:
 <div className="onMic"><div><b>{ended?'BUZZERS CLOSED':'● LIVE'}</b><strong>{ended?'No more answers':passed?'Who’s next?':'Buzz in!'}</strong></div></div>}
 {host&&current&&<div className="judges">
 <button disabled={busy} className="miss" onClick={()=>judge('incorrect',current.id)}>✕ Incorrect</button>
 <button disabled={busy} className="hit" onClick={()=>judge('award',current.id)}>✓ Correct · +3</button>
 </div>}
 {host&&ended&&!current&&<div className="actions"><button disabled={busy} onClick={()=>judge('award','draw')}>Draw · +1 each</button><button className="yellow" disabled={busy} onClick={()=>go('skip')}>No points</button></div>}
 </div>
 <div className="order"><h3>Buzz order <span>{ids.length} / {s.ids.length-(s.party?.lead?1:0)}</span></h3>
 <ol ref={queue}>{ids.map((id,i)=>{
 const p=player(id)
 return <li key={id} className={i<passed?'missed':i===passed?'now':''}>
 <b>{i+1}</b><Face n={p.face}/><strong>{p.name}</strong>
 <small>{i<passed?'Incorrect':i===passed?'Answering':i===passed+1?'Up next':'Waiting'}</small>
 </li>
 })}</ol>
 {!ids.length&&<p>{ended?'Nobody buzzed in.':'Waiting for the first buzz…'}</p>}
 </div>
 </div>
}
