import {Arcade} from './boards'
import {BuzzQueue,RoundPicker} from './arcade'
import {Format,Teams} from './teams'
import {useState,useEffect} from 'react'
import {BellRing,Check,Gamepad2,Hourglass,Keyboard,LayoutGrid,Timer,Zap,Grid3x3,Waypoints,Store} from 'lucide-react'
import {Face} from './art'
import {Game,Player,PlayKind,arcade} from './game'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,host:boolean,online:boolean,offset:number,go:(action:string,data?:Record<string,unknown>)=>Promise<void>}
const kinds=[['buzz','Buzzer',BellRing],['text','Type answer',Keyboard],['choice','A B C D',LayoutGrid],['grid',arcade.grid,Grid3x3],['dots',arcade.dots,Waypoints],['market',arcade.market,Store]] as const
const letters=['A','B','C','D']
function Setup({g,go,online}:Props){
 const [kind,pick]=useState<PlayKind>('buzz'),[duration,time]=useState('60'),[excluded,skip]=useState<string[]>([])
 const paired=g.players.filter(p=>p.key)
 const ids=g.names?.length?g.teams.flat():paired.filter(p=>!excluded.includes(p.id)).map(p=>p.id)
 const mini=kind in arcade,count=g.names?.length||ids.length
 const invalid=mini&&(count<2||count>(kind==='market'?4:2))
 return <form className="setup"  onSubmit={e=>{
 e.preventDefault()
 const fields=new FormData(e.currentTarget)
 go('start',{ids,kind,duration:Number(duration),question:fields.get('question')||'',options:letters.map(l=>fields.get(l)||'')})
 }}>
 <h2>{g.names?.length?'Team game':'Individual waiting room'}</h2>
 <div className="actions"><button type="button" onClick={()=>go('mode',{mode:2})}>Change format</button>
 {!!g.names?.length&&<button type="button" onClick={()=>go('draft')}>Back to wheel</button>}</div>
 <Teams g={g}/>
 {!!g.names?.length&&paired.length>ids.length&&<p>More players joined. Return to the wheel to include them.</p>}
 <div className="kind">{kinds.map(([id,label,Icon])=><button type="button" key={id} data-game={id} aria-pressed={kind===id} onClick={()=>{pick(id)}}><Icon/>{label}</button>)}</div>
 {mini?<strong>{kind==='market'?'2–4':'2'} {g.names?.length?'teams':'players'} · {kind==='grid'?'Get three in a row':kind==='dots'?'Complete the most boxes':'Roll, claim shops and collect rent'}</strong>:<label>Question or instruction<input name="question" maxLength={200} placeholder="Optional if you’re reading it aloud"/></label>}
 {kind==='choice'&&<div className="opt">{letters.map(l=><input key={l} name={l} maxLength={60} aria-label={'Option '+l} placeholder={l+' · Optional answer'}/>)}</div>}
 <label>Round time in seconds<input aria-label="Round time in seconds" type="number" inputMode="numeric" min="5" max="300" required value={duration} onChange={e=>time(e.target.value)}/></label>
 <b>Players · {ids.length} selected</b>
 {g.names?.length?null:paired.length?<div className="people">{paired.map(p=><button key={p.id} type="button" aria-pressed={ids.includes(p.id)} onClick={()=>skip(ids.includes(p.id)?[...excluded,p.id]:excluded.filter(x=>x!==p.id))}><Face n={p.face}/>{p.name}{ids.includes(p.id)&&<Check size={16}/>}</button>)}</div>:<p>Waiting for players to scan the QR code and pick a name.</p>}
 {invalid&&<b role="alert">Select {kind==='market'?'2–4':'exactly 2'} {g.names?.length?'teams in Change format':'players above by tapping their names'}.</b>}
 <button className="yellow" disabled={invalid||!ids.length||!online}><Gamepad2/>Start game</button>
 </form>
}
function People({players,g,host}:{players:Player[],g:Game,host:boolean}){
 const s=g.session
 return <div className="roster"><b>{players.length} {players.length===1?'player':'players'} {s?'in this game':'in the waiting room'}</b>
 <div className="people">{players.map(p=>{
 const reply=s?.answers[p.id]
 return <div key={p.id} className={g.winner===p.id||s?.submitted.includes(p.id)?'answered':''}><Face n={p.face}/><span>{p.name}{!!g.names?.length&&<small>{g.names[g.teams.findIndex(t=>t.includes(p.id))]}</small>}{host&&reply&&<small>{reply}</small>}</span>{(g.winner===p.id||s?.submitted.includes(p.id))&&<Check/>}</div>
 })}</div></div>
}
export function Play(props:Props){
 const {g,self,host,go,online,offset}=props,s=g.session
 const [now,tick]=useState(Date.now),[busy,lock]=useState(false)
 useEffect(()=>{
 if(!s||s.stopped)return
 const t=setInterval(()=>tick(Date.now()),200)
 return()=>clearInterval(t)
 },[s?.ends,s?.stopped])
 const joined=g.players.filter(p=>p.key)
 if(!s&&host)return g.names?<Setup {...props}/>:<Format go={go} online={online}/>
 const playing=joined.filter(p=>!s||s.ids.includes(p.id))
 if(!s||self&&!s.ids.includes(self.id))return <section className="play lobby">
 <div className="emblem">{self?<Face n={self.face}/>:<Hourglass size={52}/>}</div>
 <h2>{self?'You’re in, '+self.name+'!':'Waiting room'}</h2>
 <p>{!online?'Reconnecting…':s?'You’re sitting out this game. Wait for the next one.':'Waiting for the host to start the game…'}</p>
 <Teams g={g} self={self?.id}/>
 <People players={playing} g={g} host={false}/>
 {self&&<button className="flat" onClick={()=>go('leave')}>Switch player</button>}
 </section>
 const ms=Math.max(0,s.ends-(now+offset)),seconds=Math.ceil(ms/1000)
 const ended=!!s.stopped||!seconds||!g.open
 const place=self?s.submitted.indexOf(self.id)+1:0
 const answer=self?s.answers[self.id]:undefined
 const disabled=ended||!online||busy||!!answer
 async function send(value?:string){
 if(disabled)return
 lock(true)
 try{await go(value===undefined?'buzz':'answer',{answer:value})}finally{lock(false)}
 }
 return <section className={s.kind==='buzz'?'play liveBuzz':s.board?'play gaming':'play'}>
 {self&&!s.board&&<div className="identity"><Face n={self.face}/>{self.name}</div>}
 <div className={'countdown'+(seconds<=5&&!ended?' urgent':'')} role="timer"><Timer/>{ended&&s.kind==='buzz'&&g.winner?'Judging':ended?(seconds===0&&!s.stopped?'Time’s up!':'Round closed'):Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}</div>
 <div className="track"><div style={{width:ended?0:Math.min(100,100*ms/(s.duration*1000))+'%'}}/></div>
 <h2>{s.kind==='buzz'?'Question '+(g.buzzNumber||1)+(s.question?' · '+s.question:''):s.question||({...arcade,text:'Type your answer',choice:'Choose your answer'})[s.kind]}</h2>
 {!online&&<p role="alert">Reconnecting…</p>}
 {s.board?<Arcade g={g} self={self} ended={ended||!online} go={go}/>
 :s.kind==='buzz'?<>
 {self&&place>0?<div className="buzzReceipt" role="status"><Check/>Buzzed in · #{place}</div>
 :self&&!ended&&<button className="strike" disabled={disabled} aria-busy={busy} onClick={()=>send()}><Zap fill="white"/>{busy?'Sending…':'BUZZ!'}</button>}
 <BuzzQueue g={g} self={self} ended={ended} host={host} go={go}/>
 </>
 :<>
 {s.kind==='choice'&&<div className="options">{letters.map((l,i)=><button key={l} className={'pick'+i} disabled={!self||disabled} aria-pressed={answer===l} onClick={()=>send(l)}><b>{l}</b>{s.options[i]&&<span>{s.options[i]}</span>}</button>)}</div>}
 {s.kind==='text'&&self&&!ended&&!answer&&<form className="reply" onSubmit={e=>{e.preventDefault();const v=String(new FormData(e.currentTarget).get('answer')).trim();if(v)send(v)}}><input name="answer" required maxLength={140} aria-label="Your answer" placeholder="Your answer" autoComplete="off"/><button disabled={disabled} className="yellow">Send answer</button></form>}
 {self?<p role="status">{answer?'Answer locked in · '+answer:ended?'No answer submitted':s.kind==='choice'?'Tap once to lock in your choice.':''}</p>:<b>{s.submitted.length} of {playing.length} answered</b>}
 </>}
 {host&&s.kind!=='buzz'&&<RoundPicker g={g} go={go}/>}
 {host&&<div className="actions">{!ended?<button className="red" onClick={()=>go('stop')}>{s.kind==='buzz'?'Close buzzers':'End round'}</button>:<><button onClick={()=>go('replay')}>Play again</button><button className="yellow" onClick={()=>go('close')}>{s.board?'Next game':'Next question'}</button><button onClick={()=>go('mode',{mode:2})}>New game</button></>}</div>}
 {ended&&self&&s.kind!=='buzz'&&<p>Waiting for the host…</p>}
 {s.kind!=='buzz'&&!s.board&&<Teams g={g} self={self?.id}/>}
 {s.kind!=='buzz'&&!s.board&&<People players={playing} g={g} host={host&&ended}/>}
 </section>
}
