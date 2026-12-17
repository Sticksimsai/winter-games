import {useState,useRef,useEffect} from 'react'
import {Eye,EyeOff,Drama,LockKeyhole,Spade,Trophy} from 'lucide-react'
import {Game,Player,total,topHands} from './game'
import {Face} from './art'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
export function Clue(props:Props){
 const {g,self,host,ended,go}=props,p=g.session!.party!
 const lead=g.players.find(x=>x.id===p.lead)!,mine=self?.id===lead.id
 const [hide,flip]=useState(false)
 return <div className="clueStage acting">
 {!ended&&<b className="gameFlash">{mine?'Act it out!':'Get ready to buzz!'}</b>}
 <div className="performer"><Face n={lead.face}/><div><strong>{mine?'Your turn':lead.name+' is acting'}</strong>
 <small>{mine?'No talking or pointing at objects':'Buzz in and say your guess aloud'}</small></div></div>
 {mine&&!p.revealed&&<button className="privateClue" aria-pressed={!hide} onClick={()=>flip(!hide)}>
 <small><LockKeyhole/>Only on your phone</small><strong>{hide?'Tap to show':p.secret||'Getting clue…'}</strong>{hide?<Eye/>:<EyeOff/>}</button>}
 {p.revealed&&<div className="revealWord">The answer was <strong>{p.secret}</strong></div>}
 {!mine&&!p.revealed&&<div className="mime"><Drama/><b>Watch closely!</b></div>}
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
 const word=(ended?p.secret:undefined)||p.mask||''
 const wrong=Array.from(letters).filter(l=>!word.includes(l))
 const n=s.ids.length,away=self?(s.ids.indexOf(self.id)-(p.turn||0)+n)%n:0
 const queue=Array.from({length:Math.min(4,n)},(_,i)=>g.players.find(x=>x.id===s.ids[((p.turn||0)+i)%n])!)
 return <div className="hangGame">
 {!ended&&self&&(mine?<b key={letters} className="gameFlash">Your turn! Pick a letter</b>:<b className="hangWait">{away===1?'You’re next. ':''}Waiting for {active.name} to pick a letter</b>)}
 <div className="hangHero">
 <svg viewBox="0 0 145 170" aria-label={miss+' mistakes'} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
 <path d="M10 158h65 M32 158V30h68v27 M32 60l30-30" stroke="#7289d6"/>
 {parts.slice(0,miss).map(path=><path key={path} d={path} stroke="#ffcc61" pathLength="1"/>)}
 </svg>
 <div><div className="performer"><Face n={(solver||active).face}/><strong>{solver?solver.name+' solved it!':ended?'Word revealed':mine?'Your turn!':active.name+'’s turn'}</strong></div>
 <div className="chances" aria-label={6-miss+' chances left'}>{Array.from({length:6},(_,i)=><i key={i} className={i<6-miss?'safe':''}/>)}</div>
 <b key={letters} className="partyNote">{ended?p.secret:latest&&letters.length>(g.hangPlus?1:0)?latest+(p.mask?.includes(latest)?' is in the word!'+(g.hangPlus&&!ended?' Go again':''):' missed · '+(6-miss)+' left'):(g.hangPlus?'First letter is free · ':'')+'6 misses allowed'}</b></div>
 </div>
 {solver&&<Confetti/>}
 <div className="mask">{Array.from(word,(v,i)=><b key={i+v} className={v==='_'?'blankLetter':''}>{v==='_'?'':v}</b>)}</div>
 <div className="missedTray" aria-label={'Missed letters: '+(wrong.join(', ')||'none')}><span>Missed</span>{Array.from({length:6},(_,i)=><b key={i} className={wrong[i]?'gone':''}>{wrong[i]||''}</b>)}</div>
 {self?<div className={'keys az'+(mine&&!ended?'':' waiting')}>{['ABCDEFGHI','JKLMNOPQR','STUVWXYZ'].map(row=><div key={row}>{Array.from(row,l=>
 <button key={l} disabled={busy||!mine||ended||letters.includes(l)} className={(letters.includes(l)?word.includes(l)?'yes':'no':'')+('AEIOU'.includes(l)?' vowel':'')} onClick={async()=>{
 lock(true);try{await go('letter',{letter:l,index:letters.length})}finally{lock(false)}
 }}>{l}</button>)}</div>)}</div>
 :!ended&&<div className="turnOrder"><span>Picking next</span>{queue.map((q,i)=><b key={q.id+i} className={i?'':'now'}><Face n={q.face}/>{q.name}</b>)}</div>}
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
 const table=useRef<HTMLDivElement>(null)
 const [capacity,resize]=useState(12),[page,turn]=useState(0)
 const pages=self?1:Math.ceil(hands.length/capacity),current=page%pages
 useEffect(()=>{
 const node=table.current
 if(self||!node)return
 const measure=()=>{
 const cols=Math.min(4,Math.max(1,Math.floor((node.clientWidth+12)/238)))
 resize(cols*(window.innerHeight>=880?3:2))
 }
 measure()
 const observer=new ResizeObserver(measure)
 observer.observe(node)
 window.addEventListener('resize',measure)
 return ()=>{observer.disconnect();window.removeEventListener('resize',measure)}
 },[self?.id])
 useEffect(()=>{
 if(pages<=1)return
 const timer=setInterval(()=>turn(n=>(n+1)%pages),7000)
 return ()=>clearInterval(timer)
 },[pages,ended])
 const visible=mine?[mine]:hands.slice(current*capacity,(current+1)*capacity)
 const revealed=hands.every(h=>h.cards.every(n=>n>=0))&&ended
 const best=revealed?topHands(hands):[]
 const name=(id:string)=>g.players.find(p=>p.id===id)!
 async function play(act:string){
 if(!mine||busy||mine.done||ended)return
 lock(true);try{await go(act,{index:mine.cards.length})}finally{lock(false)}
 }
 return <div ref={table} className="casino">
 <div className="shoe"><div><Card n={-1}/></div>
 <div><strong>{revealed?best.length>3?best.length+' tied winners':best.length?best.map(id=>name(id).name).join(' & ')+(best.length>1?' tie!':' wins!'):'Everyone went bust':ended?'Revealing hands…':'Closest to 21 wins'}</strong>
 <small>{revealed?'Final hands':hands.filter(h=>h.done).length+' / '+hands.length+' ready · '+s.party!.left+' cards left'}</small></div></div>
 {revealed&&best.length>0&&!self&&<Confetti/>}
 {pages>1&&<div className="handPages"><button aria-label="Previous hands" onClick={()=>turn((current+pages-1)%pages)}>‹</button>
 <span>Hands {current*capacity+1}–{Math.min(hands.length,(current+1)*capacity)} of {hands.length}</span>
 <button aria-label="Next hands" onClick={()=>turn((current+1)%pages)}>›</button></div>}
 <div className="handGrid">{visible.map(h=>{
 const player=name(h.id),own=h.id===self?.id,show=revealed||own,score=total(h.cards),won=best.includes(h.id)
 return <div key={h.id} className={'hand'+(own?' own':'')+(won?' won':'')}>
 <div className="handOwner"><Face n={player.face}/><strong>{player.name}</strong>{won&&<Trophy fill="#ffdc55"/>}
 <b key={h.cards.length+'-'+h.done+'-'+show}>{show?score>21?'Bust · '+score:score===21?'21!':score:h.done?'Ready':'Playing'}</b></div>
 <div className="fan">{h.cards.map((n,i)=><Card key={i+'-'+n} n={n}/>)}</div>
 {own&&!ended&&(h.done?<div className="partyNote">{score>21?'Bust!':score===21?'Perfect 21!':'Standing on '+score}</div>:<div className="cardActions"><button disabled={busy} onClick={()=>play('hit')}>Hit</button><button disabled={busy} onClick={()=>play('stand')}>Stand</button></div>)}
 </div>
 })}</div>
 {!ended&&!mine?.done&&<small>Hit for another card or stand to lock your hand. Aces count as 1 or 11. Face cards count as 10.</small>}
 </div>
}
