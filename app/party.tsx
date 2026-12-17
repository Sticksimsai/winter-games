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
 const latest=letters.at(-1)
 return <div className="hangGame">
 {mine&&!ended&&<b key={letters} className="gameFlash">Pick a letter!</b>}
 <div className="hangHero">
 <svg className="snowman" viewBox="0 0 145 170" role="img" aria-label={miss+' mistakes'}>
 <defs><radialGradient id="snowBall" cx="36%" cy="28%" r="80%"><stop offset="0" stopColor="#fff"/><stop offset=".7" stopColor="#dcecff"/><stop offset="1" stopColor="#a9c6f2"/></radialGradient></defs>
 <ellipse cx="72" cy="158" rx={miss>=6?58:44} ry={miss>=6?10:7} fill="#0c1440" opacity=".45"/>
 {miss>=6?<g key="melted"><path d="M22 156q8-16 30-12q10-14 30-6q26-6 40 18Z" fill="url(#snowBall)" stroke="#fff" strokeWidth="2"/><path d="M52 132h34v-22h-34Z" fill="#16215e" stroke="#0c1440" strokeWidth="3" transform="rotate(-14 69 121)"/><path d="M44 134h50" stroke="#16215e" strokeWidth="7" strokeLinecap="round" transform="rotate(-14 69 134)"/><path d="M96 150l20-5-19-6Z" fill="#ff8a1f"/></g>
 :<g key="standing" style={{transform:'scaleY('+(1-miss*.035)+')',transformOrigin:'72px 156px',transition:'transform .5s'}}>
 {miss<3&&<path key="l" d="M42 104L16 84m8 6l-4-12m6 14l-13 1" stroke="#7a4a21" strokeWidth="5" strokeLinecap="round" fill="none"/>}
 {miss<4&&<path key="r" d="M102 104l26-20m-8 6l4-12m-6 14l13 1" stroke="#7a4a21" strokeWidth="5" strokeLinecap="round" fill="none"/>}
 <circle cx="72" cy="120" r="36" fill="url(#snowBall)" stroke="#fff" strokeWidth="2"/>
 <circle cx="72" cy="66" r="25" fill="url(#snowBall)" stroke="#fff" strokeWidth="2"/>
 <g fill="#16215e"><circle cx="72" cy="108" r="3.6"/><circle cx="72" cy="122" r="3.6"/><circle cx="72" cy="136" r="3.6"/><circle cx="63" cy="60" r="3.4"/><circle cx="81" cy="60" r="3.4"/></g>
 <path d={miss<4?'M62 74q10 8 20 0':'M63 78q9-6 18 0'} stroke="#16215e" strokeWidth="3" strokeLinecap="round" fill="none"/>
 {miss<5&&<path key="n" d="M72 66l22 5-22 5Z" fill="#ff8a1f" stroke="#c9601a" strokeWidth="1.5" strokeLinejoin="round"/>}
 {miss<2&&<g key="s"><path d="M49 84q23 12 46 0l3 9q-26 13-52 0Z" fill="#e8364a" stroke="#a81c30" strokeWidth="1.5"/><path d="M84 92l8 26-11 3-6-25Z" fill="#e8364a" stroke="#a81c30" strokeWidth="1.5"/></g>}
 {miss<1&&<g key="h"><rect x="52" y="14" width="40" height="30" rx="4" fill="#16215e" stroke="#0c1440" strokeWidth="2"/><rect x="52" y="34" width="40" height="8" fill="#e8364a"/><rect x="40" y="42" width="64" height="8" rx="4" fill="#16215e" stroke="#0c1440" strokeWidth="2"/></g>}
 </g>}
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
