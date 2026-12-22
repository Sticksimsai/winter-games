import {useEffect,useRef,useState} from 'react'
import {ArrowUp,ArrowDown,Star,Diamond,Heart,Zap,Lock,Check,Crown} from 'lucide-react'
import {Face} from './art'
import {Clue} from './clue'
import {PlayerButton} from './player-menu'
import {Confetti} from './festive'
import {playerKey,timedRequest} from './connection'
import {beat,target,move} from './pulse'
import {ToyTV} from './block-party'
import {Lanes} from './tap-race'
import type {Game,Player} from './game'
import type {Run} from './arena'

type Runner=Run&{seq:number,beat:number,delta:number,locked:boolean,vote?:number}
type Event={seq:number,key:number,ms:number}
type Frame={epoch:number,version:number,now:number,start:number,until:number,kind:'price'|'race'|'bash',phase:'play'|'reveal'|'final',round:number,seed:number,
 runs:Runner[],rank:{i:number,n:number,ids:string[]}[],items?:{img:string,name:string,price?:number}[]}
type Props={g:Game,self?:Player,host:boolean,online:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void}
const money=(n:number)=>'£'+n.toLocaleString('en-GB')
const shapes=[Star,Heart,Diamond,Zap],names=['Star','Heart','Diamond','Bolt']
const titles={race:'Shape Rush',bash:'Tug of War',price:'Price Panic'}
const send=(epoch:number,data:object)=>timedRequest('/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:playerKey(),epoch,...data})},2600,async r=>await r.json() as Frame|null)

function Pad({f,me,now,sendEvents,tone}:{f:Frame,me:Runner,now:()=>number,sendEvents:(events:Event[])=>Promise<Frame|null>,tone:Props['tone']}){
 const queue=useRef<Event[]>([]),running=useRef(false),latest=useRef(me)
 const [,draw]=useState(0)
 if(me.seq>=latest.current.seq)latest.current=me
 function preview(){
 const r={...latest.current}
 for(const e of queue.current)if(e.seq===r.seq)move(f.kind,f.seed,r,e)
 return r
 }
 async function flush(){
 if(running.current||!queue.current.length)return
 running.current=true
 const events=queue.current.slice()
 try{
 const result=await sendEvents(events)
 const ack=result?.runs.find(r=>r.id===me.id)
 if(ack&&ack.seq>=latest.current.seq)latest.current=ack
 queue.current=queue.current.filter(e=>e.seq>=latest.current.seq&&now()-f.start-e.ms<1800)
 if(queue.current.length&&queue.current[0].seq!==latest.current.seq)queue.current=[]
 }catch{if(now()-f.start-events[0].ms>1800)queue.current=[]}
 finally{running.current=false;draw(i=>i+1)}
 }
 useEffect(()=>{
 const t=setInterval(()=>{void flush()},100)
 return()=>clearInterval(t)
 },[])
 const ms=now()-f.start,r=preview(),b=beat(ms),p=target(f.seed,r.seq)
 const tug=f.kind==='bash',spent=r.beat===b.index
 const feedback=r.delta>0?'+'+r.delta:r.delta===0?'Miss!':'−3'
 function hit(key:number){
 const a=preview(),time=now()-f.start
 if(time<0||time-a.at<70||now()>=f.until||queue.current.length>=20||(!tug&&a.n>=100)||tug&&a.beat===beat(time).index)return
 const input={seq:a.seq,key,ms:time}
 move(f.kind,f.seed,a,input)
 queue.current.push(input)
 draw(i=>i+1)
 tone?.(a.delta<=0?130:a.delta===5?990:530)
 try{navigator.vibrate?.(a.delta>0?12:45)}catch{}
 void flush()
 }
 const Icon=shapes[p.slot]
 return <div className="studioPad">
 <div className="studioStats"><b>{r.n}{tug?' power':' / 100'}</b><span>{r.chain} streak</span><b key={r.seq}>{r.seq?feedback:'Ready'}</b></div>
 {tug?<><strong>{spent?r.delta===5?'Perfect!':r.delta?'Good pull!':'Off beat!':'Hit the gold zone'}</strong>
 <div className="pullBeat"><i style={{left:b.center*100+'%'}}/><b style={{left:b.position*100+'%'}}/></div>
 <button className="pullKey" disabled={spent} onPointerDown={e=>{e.preventDefault();hit(0)}} onClick={e=>{if(!e.detail)hit(0)}}>{spent?'WAIT':'PULL'}</button>
 <small>One pull per sweep · Green 2 · Gold 5</small></>:<>
 <div className="shapeCall" data-shape={p.slot} key={r.seq}><Icon fill="currentColor"/>{r.n===100?'Finished!':names[p.slot]}</div>
 <div className="shapeKeys">{Array.from({length:p.count},(_,i)=>{
 const slot=(i+p.rotate)%p.count,Symbol=shapes[slot]
 return <button key={i} disabled={r.n===100} data-shape={slot} aria-label={names[slot]} onPointerDown={e=>{e.preventDefault();hit(slot)}} onClick={e=>{if(!e.detail)hit(slot)}}><Symbol fill="currentColor"/></button>
 })}</div><small>{r.seq>=25?'Watch for swaps!':'Match the shape'} · Every fifth hit earns 5</small></>}
 </div>
}

function Shop({f,me,submit}:{f:Frame,me?:Runner,submit:(vote:number)=>Promise<boolean>}){
 const [choice,set]=useState<number>(),[busy,lock]=useState(false),[error,warn]=useState(false)
 const last=f.round===8,open=f.phase==='play',items=f.items!,locked=me?.locked||choice!==undefined
 async function vote(n:number){
 if(busy||locked)return
 lock(true);warn(false)
 try{if(await submit(n))set(n);else warn(true)}catch{warn(true)}finally{lock(false)}
 }
 return <div className="shop">
 <div className="shopPrompt">{last?'Closest price wins 4 stars':open?'Is the second price higher or lower?':items[1].price!>items[0].price!?'Higher!':'Lower!'}</div>
 <div className="shopWindow">{items.map(({img,name,price},i)=><div key={img} className="shopItem">
 <div><Clue src={'/clue-'+img[0]+'.webp#'+img.slice(1)}/></div>
 <b>{name}</b><strong className={i===0&&!last?'known':''} key={String(price)}>{price===undefined?'£ ?':money(price)}</strong></div>)}</div>
 {me&&open&&(locked?<div className="shopLocked"><Lock/>Locked in {choice!==undefined?(last?money(choice):choice?'Higher':'Lower'):''}</div>:last?
 <form className="studioButtons" onSubmit={e=>{e.preventDefault();void vote(Number(new FormData(e.currentTarget).get('bid')))}}><input name="bid" type="number" aria-label="Price in pounds" min="0" max="9999" inputMode="numeric" placeholder="£" required/><button disabled={busy}>Lock price</button></form>:
 <div className="studioButtons"><button disabled={busy} onClick={()=>vote(1)}><ArrowUp/>Higher</button><button disabled={busy} onClick={()=>vote(0)}><ArrowDown/>Lower</button></div>)}
 {error&&open&&!locked&&<b role="alert">Please try again</b>}
 {me&&!open&&<strong>{me.vote===undefined?'Time ran out':(last?'You guessed '+money(me.vote):me.vote?'You chose higher':'You chose lower')+' · '+(me.delta?'+'+me.delta+' ★':'No stars')}</strong>}
 {!me&&<b>{f.runs.filter(x=>x.locked).length} / {f.runs.length} locked in · {last?'Final bid':f.round<4?'1 star':'Double stars'}</b>}
 </div>
}

export function Studio({g,self,host,go,tone}:Props){
 const [f,set]=useState<Frame>(),[busy,lock]=useState(false),[,tick]=useState(0)
 const skew=useRef(0),version=useRef(-1),sound=useRef(tone)
 sound.current=tone
 const now=()=>Date.now()+skew.current
 function receive(next:Frame|null){
 if(!next||next.epoch!==g.epoch||next.version<version.current)return
 if(version.current<0||Math.abs(next.now-now())>500)skew.current=next.now-Date.now()
 version.current=next.version;set(next)
 }
 useEffect(()=>{
 let active=true,seen=0,pending=false
 const stream=typeof EventSource==="undefined"?undefined:new EventSource('/studio?epoch='+g.epoch)
 if(stream)stream.onmessage=e=>{seen=Date.now();receive(JSON.parse(e.data))}
 const fallback=setInterval(async()=>{
 if(pending||Date.now()-seen<2100)return
 pending=true
 try{const result=await send(g.epoch,{read:true});if(active)receive(result)}catch{}finally{pending=false}
 },900)
 return()=>{active=false;clearInterval(fallback);stream?.close()}
 },[g.epoch])
 useEffect(()=>{
 if(f?.phase==='final')return
 const t=setInterval(()=>tick(x=>x+1),self&&f?.kind==='bash'?24:130)
 return()=>clearInterval(t)
 },[f?.kind,f?.phase])
 useEffect(()=>{
 if(!f||self)return
 const notes=f.phase==='final'?[523,659,784,1046]:f.phase==='reveal'?[392,660,880]:[525]
 const timers=notes.map((n,i)=>setTimeout(()=>sound.current?.(n),i*105))
 return()=>timers.forEach(clearTimeout)
 },[f?.phase,f?.round])
 const exit=host&&<button disabled={busy} onClick={()=>go('close')}>Game menu</button>
 if(!f)return <section className="studio">Connecting to the stage…{exit}</section>
 return <StudioBoard {...{g,self,host,go,tone,f,busy,lock,now,receive}}/>
}
export function StudioBoard({g,self,host,go,tone,f,busy,lock,now,receive}:Omit<Props,'online'>&{
 f:Frame,busy:boolean,lock:(v:boolean)=>void,now:()=>number,receive:(value:Frame|null)=>void
}){
 const exit=host&&<button disabled={busy} onClick={()=>go('close')}>Game menu</button>
 const me=f.runs.find(r=>r.id===self?.id),ended=f.phase==='final',price=f.kind==='price'
 const person=(id:string)=>g.players.find(x=>x.id===id)
 const name=(side:Frame['rank'][number])=>g.names?.[side.i]||person(side.ids[0])?.name
 const leaders=f.rank.filter(x=>x.n===f.rank[0].n),top=leaders.flatMap(x=>x.ids)
 const result=!f.rank[0]?.n?'No score':leaders.length===1?name(leaders[0])+' wins!':'Draw · '+leaders.map(name).join(' · ')
 const seconds=Math.max(0,Math.ceil((f.until-now())/1000))
 if(self&&!me||f.runs.some(r=>!person(r.id)))return <section className="studio">Updating players…{exit}</section>
 const copy={...g,session:{...g.session!,party:{...g.session!.party,runs:f.runs,summary:result}}}
 const record=async()=>{
 lock(true)
 try{await go('record',{round:g.round,results:Object.fromEntries(f.runs.map(r=>[r.id,top.includes(r.id)?leaders.length===1?'W':'D':'L']))})}finally{lock(false)}
 }
 return <section className={'studio '+(self?'hand':'stage')+' '+f.kind}>
 <div className="studioHead"><b>{titles[f.kind]}</b>{!price&&g.session?.rounds!>1&&<span>Round {g.session!.leg} / {g.session!.rounds}</span>}{self&&<span>{self.name}</span>}{price&&<span>{f.round+1} / 9</span>}<b>{ended?'Final':seconds+'s'}</b>{self&&<PlayerButton compact/>}</div>
 {ended&&<div className="studioWinner"><Crown/>{result}{!!f.rank[0]?.n&&(!self||top.includes(self.id))&&<Confetti/>}</div>}
 {price?<div className="shopLayout">
 <Shop f={f} me={me} key={f.round} submit={async vote=>{const next=await send(g.epoch,{vote,round:f.round});receive(next);return !!next?.runs.find(x=>x.id===self?.id)?.locked}}/>
 {!self&&<div className="shopScores">{f.runs.slice().sort((a,b)=>b.n-a.n).map(r=><div key={r.id} className={f.phase==='play'?r.locked?'voted':'':r.delta?'scored':''}><Face n={person(r.id)?.face||0}/><span>{person(r.id)?.name}</span>
 <b>{f.phase==='play'?r.locked?<Check/>:'…':r.vote===undefined?'–':f.round===8?money(r.vote):r.vote?'↑':'↓'}</b><strong>{r.n} ★</strong></div>)}</div>}
 </div>:self&&me?!ended&&<Pad f={f} me={me} now={now} tone={tone} sendEvents={async events=>{const next=await send(g.epoch,{events});receive(next);return next}}/>:
 f.kind==='bash'?<ToyTV g={copy} ended={ended} tone={tone}/>:<Lanes g={copy} ended={ended}/>}
 {self&&me&&(price||ended)&&<strong>Your score · {me.n}{price?' ★':' · Best streak '+me.best}</strong>}
 {!!g.names?.length&&<div className="studioTeams">{f.rank.map(side=><span key={side.i}>{name(side)} · {Number(side.n.toFixed(2))} avg</span>)}</div>}
 {host&&<div className="studioButtons">{ended?<><button disabled={busy||!f.rank[0]?.n} onClick={record}>Save league result</button><button onClick={()=>go('replay')}>Play again</button><button onClick={()=>go('skip')}>Skip scoring</button></>:!price&&<button onClick={()=>go('stop')}>End round</button>}{exit}</div>}
 </section>
}
