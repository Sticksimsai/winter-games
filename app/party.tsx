import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Check,Eye,EyeOff,Trash2,Undo2,Drama,LockKeyhole,Spade,Trophy} from 'lucide-react'
import {Game,Player,Stroke,total,topHands} from './game'
import {Face} from './art'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
const paints=['#172846','#e84459','#ff9700','#15895d','#2867ee','#8e4acb']
function Paper({g,self,ended,go}:Props){
 const p=g.session!.party!,artist=self?.id===p.lead
 const [ink,set]=useState<Stroke[]>(p.ink||[]),[color,pick]=useState(0)
 const lines=useRef(ink),revision=useRef(p.revision||0),pointer=useRef<number|null>(null),timer=useRef(0)
 const pending=useRef(false),dirty=useRef(false),disposed=useRef(false)
 const [retry,showRetry]=useState(false)
 const active=artist&&!ended
 const full=ink.length>=140||JSON.stringify(ink).length>=12600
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
 try{await go('sketch',{ink:lines.current,index:++revision.current})}
 finally{
 pending.current=false
 if(dirty.current&&!timer.current&&!disposed.current)void flush()
 }
 }
 function update(next:Stroke[]){
 lines.current=next;set(next)
 dirty.current=true
 if(!timer.current)timer.current=window.setTimeout(flush,150)
 }
 function draw(e:PointerEvent<SVGSVGElement>,start:boolean){
 if(!active||!e.isPrimary||e.button>0)return
 const rect=e.currentTarget.getBoundingClientRect()
 const x=Math.max(0,Math.min(999,Math.round((e.clientX-rect.left)*1000/rect.width)))
 const y=Math.max(0,Math.min(699,Math.round((e.clientY-rect.top)*700/rect.height)))
 const pt=x*1000+y
 if(start){
 if(full)return
 e.currentTarget.setPointerCapture(e.pointerId);pointer.current=e.pointerId
 update([...lines.current,{color,points:[pt]}])
 }else if(e.pointerId===pointer.current){
 const list=lines.current,last=list.at(-1)
 if(!last||JSON.stringify(list).length>=12600)return
 const old=last.points.at(-1)!
 if(Math.hypot(Math.floor(old/1000)-x,old%1000-y)<6)return
 update([...list.slice(0,-1),{...last,points:[...last.points,pt]}])
 }
 }
 return <div className="sketch">
 <svg className={active?'paper pencil':'paper'} viewBox="0 0 1000 700" aria-label={active?'Draw with your finger':'Live drawing'} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e,false)} onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null}>
 {(!(artist?ink:p.ink)?.length)&&<text x="500" y="370" textAnchor="middle" fill="#7d91af" fontSize="46">{active?'Draw here':'Waiting for a sketch…'}</text>}
 {(artist?ink:p.ink||[]).map((l,i)=><path key={i} stroke={paints[l.color]} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" d={'M'+l.points.map(n=>Math.floor(n/1000)+','+n%1000).join(' L')+' l.1 .1'}/>)}
 </svg>
 {active&&<><div className="palette">{paints.map((c,i)=><button key={c} aria-label={['Navy','Red','Orange','Green','Blue','Purple'][i]} aria-pressed={color===i} style={{background:c}} onClick={()=>pick(i)}>{color===i&&<Check/>}</button>)}
 <button aria-label="Undo stroke" disabled={!ink.length} onClick={()=>update(ink.slice(0,-1))}><Undo2/></button>
 <button aria-label="Clear drawing" disabled={!ink.length} onClick={()=>update([])}><Trash2/></button></div>
 {full&&<b>Canvas full · Undo a stroke or clear to keep drawing</b>}
 {retry&&<button className="resend" onClick={()=>update(lines.current)}>Resend drawing</button>}</>}
 </div>
}
export function Clue(props:Props){
 const {g,self,host,ended,go}=props,p=g.session!.party!,drawing=g.session!.kind==='draw'
 const lead=g.players.find(x=>x.id===p.lead)!,mine=self?.id===lead.id
 const [hide,flip]=useState(false)
 return <div className={'clueStage '+(drawing?'drawing':'acting')}>
 {!ended&&<b className="gameFlash">{mine?drawing?'Time to draw!':'Act it out!':'Get ready to buzz!'}</b>}
 <div className="performer"><Face n={lead.face}/><div><strong>{mine?'Your turn':lead.name+(drawing?' is drawing':' is acting')}</strong>
 <small>{mine?(drawing?'No letters or numbers':'No talking or pointing at objects'):'Buzz in and say your guess aloud'}</small></div></div>
 {mine&&!p.revealed&&<button className="privateClue" aria-pressed={!hide} onClick={()=>flip(!hide)}>
 <small><LockKeyhole/>Only on your phone</small><strong>{hide?'Tap to show':p.secret||'Getting clue…'}</strong>{hide?<Eye/>:<EyeOff/>}</button>}
 {p.revealed&&<div className="revealWord">The answer was <strong>{p.secret}</strong></div>}
 {drawing?<Paper {...props}/>:!mine&&!p.revealed&&<div className="mime"><Drama/><b>Watch closely!</b></div>}
 {host&&!p.revealed&&<button className="revealBtn" onClick={()=>go('reveal')}><Eye/>{ended?'Reveal clue':'Close buzzers & reveal'}</button>}
 </div>
}
export function Hangman({g,self,ended,go}:Props){
 const s=g.session!,p=s.party!,letters=p.letters||'',miss=p.misses||0
 const active=g.players.find(x=>x.id===s.ids[p.turn||0])!,solver=g.players.find(x=>x.id===p.solver)
 const [busy,lock]=useState(false)
 const mine=self?.id===active.id
 const parts=['M100 60 a14 14 0 1 0 .01 0','M100 88v34','M100 95L79 110','M100 95l21 15','M100 122l-16 24','M100 122l16 24']
 const latest=letters.at(-1)
 return <div className="hangGame">
 {mine&&!ended&&<b key={letters} className="gameFlash">Pick a letter!</b>}
 <div className="hangHero">
 <svg viewBox="0 0 145 170" aria-label={miss+' mistakes'} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
 <path d="M10 158h65 M32 158V30h68v27 M32 60l30-30" stroke="#7289d6"/>
 {parts.slice(0,miss).map(path=><path key={path} d={path} stroke="#ffcc61" pathLength="1"/>)}
 </svg>
 <div><div className="performer"><Face n={(solver||active).face}/><strong>{solver?solver.name+' solved it!':ended?'Word revealed':mine?'Your turn!':active.name+'’s turn'}</strong></div>
 <div className="chances" aria-label={6-miss+' chances left'}>{Array.from({length:6},(_,i)=><i key={i} className={i<6-miss?'safe':''}/>)}</div>
 <b key={letters} className="partyNote">{ended?p.secret:latest?latest+(p.mask?.includes(latest)?' is in the word!':' missed · '+(6-miss)+' left'):'Guess a letter · 6 chances'}</b></div>
 </div>
 {solver&&<Confetti/>}
 <div className="mask">{Array.from((ended?p.secret:undefined)||p.mask||'',(v,i)=><b key={i+v} className={v==='_'?'blankLetter':''}>{v==='_'?'':v}</b>)}</div>
 <div className="keys">{['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(row=><div key={row}>{Array.from(row,l=>
 <button key={l} disabled={busy||!mine||ended||letters.includes(l)} className={letters.includes(l)?p.mask?.includes(l)?'yes':'no':''} onClick={async()=>{
 lock(true);try{await go('letter',{letter:l,index:letters.length})}finally{lock(false)}
 }}>{l}</button>)}</div>)}</div>
 </div>
}
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
function Card({n}:{n:number}){
 if(n<0)return <span className="playingCard back" aria-label="Face down"><Spade/></span>
 const suit=Math.floor(n/13),symbol=['♠','♥','♦','♣'][suit],rank=ranks[n%13]
 return <span className={'playingCard'+(suit===1||suit===2?' ruby':'')} aria-label={rank+symbol}>
 <b>{rank}</b><strong>{symbol}</strong><b>{rank}</b></span>
}
export function TwentyOne({g,self,ended,go}:Props){
 const s=g.session!,hands=s.party!.hands!,mine=hands.find(h=>h.id===self?.id)
 const [busy,lock]=useState(false)
 const revealed=hands.every(h=>h.cards.every(n=>n>=0))&&ended
 const best=revealed?topHands(hands):[]
 const name=(id:string)=>g.players.find(p=>p.id===id)!
 async function play(act:string){
 if(!mine||busy||mine.done||ended)return
 lock(true);try{await go(act,{index:mine.cards.length})}finally{lock(false)}
 }
 return <div className="casino">
 <b className="gameFlash" key={revealed?'end':mine?.cards.length+'-'+mine?.done}>{revealed?'Showdown!':mine?.done?total(mine.cards)>21?'Bust!':total(mine.cards)===21?'Perfect 21!':'Standing!':mine&&mine.cards.length>2?'New card!':'Cards dealt!'}</b>
 <div className="shoe"><div><Card n={-1}/></div>
 <div><strong>{revealed?best.length?best.map(id=>name(id).name).join(' & ')+(best.length>1?' tie!':' wins!'):'Everyone went bust':ended?'Revealing hands…':'Closest to 21 wins'}</strong>
 <small>{revealed?'Final hands':hands.filter(h=>h.done).length+' / '+hands.length+' ready · '+s.party!.left+' cards left'}</small></div></div>
 {revealed&&best.length>0&&<Confetti/>}
 <div className="handGrid">{[...hands].sort((a,b)=>Number(b.id===self?.id)-Number(a.id===self?.id)).map(h=>{
 const player=name(h.id),own=h.id===self?.id,show=revealed||own,score=total(h.cards),won=best.includes(h.id)
 return <div key={h.id} className={'hand'+(own?' own':'')+(won?' won':'')}>
 <div className="seat"><Face n={player.face}/><strong>{own?'You':player.name}</strong>{won&&<Trophy fill="#ffdc55"/>}
 <b key={h.cards.length+'-'+h.done+'-'+show}>{show?score>21?'Bust · '+score:score===21?'21!':score:h.done?'Ready':'Playing'}</b></div>
 <div className="fan">{h.cards.map((n,i)=><Card key={i+'-'+n} n={n}/>)}</div>
 {own&&!ended&&(h.done?<div className="partyNote">{score>21?'Bust!':score===21?'Perfect 21!':'Standing on '+score}</div>:<div className="cardActions"><button disabled={busy} onClick={()=>play('hit')}>Hit</button><button disabled={busy} onClick={()=>play('stand')}>Stand</button></div>)}
 </div>
 })}</div>
 <small>Hit for another card or stand to lock your hand. Aces count as 1 or 11. Face cards count as 10.</small>
 </div>
}
