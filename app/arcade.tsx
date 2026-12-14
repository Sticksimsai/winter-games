import {useEffect,useRef,useState} from 'react'
import {current,Game,Player,streets} from './game'
import {Face} from './art'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
const colors=['#ff9b9f','#70dcff','#ffc74b','#84e8a9']
export function Arcade({g,self,go,ended}:{ended:boolean}&Props){
 const s=g.session!,b=s.board!,id=current(b)
 const player=g.players.find(p=>p.id===id)!
 const names=b.sides.map((side,i)=>g.names?.[i]||g.players.find(p=>p.id===side[0])!.name)
 const [busy,lock]=useState(false)
 const enabled=!busy&&!ended&&self?.id===id
 async function tap(index:number){
 if(!enabled)return
 lock(true)
 try{await go('move',{index,moves:b.moves})}finally{lock(false)}
 }
 const mark=(i:number)=>i<0?'':i===0?'×':'○'
 const result=b.winners
 return <div className="arcade">
 <div className="actions">{names.map((name,i)=><b key={i} style={{background:colors[i]}}>{s.kind==='grid'?mark(i):i+1} {name}{s.kind!=='grid'&&' · '+b.points[i]}</b>)}</div>
 <strong role="status">{result?<><Confetti/>{result.length===1?names[result[0]]+' wins!':'Tie · '+result.map(i=>names[i]).join(' & ')}</>:ended?'Round closed':self?.id===id?'Your turn!':player.name+'’s turn'}</strong>
 {s.kind==='grid'?<div className="tiles">{b.cells.slice(0,9).map((v,i)=>
 <button key={i} aria-label={'Square '+(i+1)+' '+mark(v)} style={{background:colors[v]}} disabled={!enabled||v!==-1} onClick={()=>tap(i)}>{mark(v)}</button>)}</div>
 :s.kind==='dots'?<>
 <div className="links">{Array.from({length:25},(_,i)=>{
 const x=i%5,y=Math.floor(i/5)
 if(!(x%2||y%2))return <i key={i}/>
 if(x%2&&y%2){const v=b.boxes[y-1+(x-1)/2];return <b key={i} style={{background:colors[v]}}>{mark(v)}</b>}
 const k=x%2?y+(x-1)/2:6+(y-1)*1.5+x/2
 return <button key={i} aria-label={'Edge '+(k+1)} disabled={!enabled||b.cells[k]!==-1} onClick={()=>tap(k)}><span style={{background:colors[b.cells[k]]}}/></button>
 })}</div><span>Tap a line. Close a box to score and go again.</span></>
 :<>
 <div className="market">{streets.map((name,i)=><div key={name} style={{gridArea:([1,2,3,4,8,12,16,15,14,13,9,5].map(n=>Math.ceil(n/4)+' / '+((n-1)%4+1)))[i],background:colors[b.cells[i]]}}>
 {name}<div>{b.positions.map((v,j)=>v===i?<b key={j} style={{background:colors[j]}}>{j+1}</b>:null)}</div></div>)}
 <section>Turn {Math.min(b.moves+1,6*names.length)} / {6*names.length}
 {self&&!ended&&<button disabled={!enabled} onClick={()=>tap(0)}>Roll die</button>}</section></div>
 <strong>{b.log||'Six rolls each · Most coins wins'}</strong>
 <small>Claim shops for 3 coins. Pay 2 on rivals’ shops. Earn 4 for upgrades or completing a lap.</small></>}
 </div>
}
export function RoundPicker({g,go}:Props){
 const s=g.session!,board=s.board
 const sides=g.names?.length?g.teams:s.ids.map(id=>[id])
 const [pick,set]=useState('')
 const names=sides.map((t,i)=>g.names?.[i]||g.players.find(p=>p.id===t[0])?.name)
 return <section className="roundPicker">
 <strong>Who won round {g.round}?</strong>
 <div className="actions">{sides.map((t,i)=><button key={i} aria-pressed={pick===t[0]} onClick={()=>set(t[0])}>
 {t.includes(g.winner)?'⚡ ':board?.winners?.includes(i)?'★ ':''}{names[i]}</button>)}
 <button aria-pressed={pick==='draw'} onClick={()=>set('draw')}>Draw</button></div>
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
 const team=(id:string)=>g.names?.[g.teams.findIndex(t=>t.includes(id))]
 async function judge(act:string,pid:string){
 if(busy)return
 lock(true)
 try{await go(act,{pid,round:g.round})}finally{lock(false)}
 }
 return <div className="arena">
 <div className="spotlight" aria-live="polite">
 {current?<div className="onMic" key={current.id}>
 <Face n={current.face}/>
 <div><b>⚡ #{passed+1} · {current.id===self?.id?'YOUR TURN':'ANSWERING'}</b>
 <strong>{current.name}</strong>{team(current.id)}</div></div>:
 <div className="onMic"><div><b>{ended?'BUZZERS CLOSED':'● LIVE'}</b><strong>{ended?'No more answers':passed?'Who’s next?':'Buzz in!'}</strong></div></div>}
 {host&&current&&<div className="judges">
 <button disabled={busy} className="miss" onClick={()=>judge('incorrect',current.id)}>✕ Incorrect</button>
 <button disabled={busy} className="hit" onClick={()=>judge('award',current.id)}>✓ Correct · +3</button>
 </div>}
 {host&&ended&&!current&&<div className="actions"><button disabled={busy} onClick={()=>judge('award','draw')}>Draw · +1 each</button><button className="yellow" disabled={busy} onClick={()=>go('close')}>No points</button></div>}
 </div>
 <div className="order"><h3>Buzz order <span>{ids.length} / {s.ids.length}</span></h3>
 <ol ref={queue}>{ids.map((id,i)=>{
 const p=player(id)
 return <li key={id} className={i<passed?'missed':i===passed?'now':''}>
 <b>{i+1}</b><Face n={p.face}/><strong>{p.id===self?.id?'You':p.name}</strong>
 <small>{i<passed?'Incorrect':i===passed?'Answering':i===passed+1?'Up next':'Waiting'}</small>
 </li>
 })}</ol>
 {!ids.length&&<p>{ended?'Nobody buzzed in.':'Waiting for the first buzz…'}</p>}
 </div>
 </div>
}
