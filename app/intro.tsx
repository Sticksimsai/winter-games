import {pictureCategories} from './game'
import {photoURL,retryPhoto} from './photo-source'
import {PlayerButton} from './player-menu'
import {Outfits,CourseGuide} from './circuit-ui'
import {kartNames,kartCards,paintSlot} from './garage'
import {runners,tracks} from './course'
import {useEffect,useRef,useState} from 'react'
import {Users,Timer,Play,Star,Flag} from 'lucide-react'
import {Face} from './art'
import {Game,Player,arcade,partyNames,isSmart,smartName,isBank} from './game'
import {Demo} from './demo'

const names={who:'Who’s Who',memory:'Memory Tray',rebus:'Say What You See',...arcade,...partyNames,buzz:'Buzzer',text:'Type your answer',choice:'A B C D'}
const rules={
 who:['On your phone, choose one secret face together. Ask the other team a yes or no question aloud.','Tap to cross out faces, then pass. Guess correctly to win. A wrong final guess loses!'],
 memory:['Study the 24 photos for 30 seconds. Remember as many as you can!','You have 60 seconds to type or draw. The host checks handwriting. Each object counts once.'],
 rebus:['Three pictures lead to one word. Try saying them out loud or finding a connection in the category.','Buzz on your phone. When your name comes up, say the answer aloud. A wrong guess passes the turn.'],
 kart:['Race three laps indoors. Hold Gas to drive and let go to slow down. Steer left or right and pull back to brake.','Drive over the flame pads for a boost. Take the inside line to pass. Finish first or lead at the time limit.'],
 circuit:['Choose a racer on your phone. Follow the arrows up four stretches from bottom left to top left.','Jump over hurdles, drums and spinners. Tap Dash for speed every four seconds, or ride the yellow pads. First across wins.'],

 snap:['Take turns flipping two cards on your phone. Look for matching sea friends.','Keep every pair and go again. A miss passes the turn. Most pairs wins!'],
 vault:['One team sits in the hot seat and keeps one case. Their leader opens the other cases on a phone, a few at a time.','Then the Banker rings with an offer. Everyone else votes on their phone, and the leader decides: bank it, or no bank and play on. Beat the Banker to win.'],
 hunt:['Tap nearby paths to move. Keepers light all eight lanterns. Two secret Shadows can tag nearby Keepers out.','Report a fallen friend nearby to replay movements and vote. Catch both Shadows before time runs out or they outnumber the Keepers.'],
 bash:['Pull once each sweep. Hit green for 2 power or gold for 5. Miss and you must wait for the next sweep.','The target moves and the sweep speeds up. Lead by 45 power per player or be ahead at the bell.'],
 race:['Tap the matching shape. More shapes appear and the buttons swap places. First to 100 or highest score at the bell wins.','Score 2 per match, 5 on every fifth in a row. A miss costs 3. Teams race on average score.'],
 golf:['One shot per turn. Tap the map to aim. Set power, check the dotted path and tap Putt.','Five strokes each. Fewest to sink wins, otherwise closest wins. A missed turn costs a stroke.'],
 imposter:['Check your phone privately. Everyone gets the same word except one Imposter.','Give one related clue each. Vote for the Imposter. If the vote ties, the Imposter escapes.'],
 mafia:['At night the Mafia picks a victim, the Doctor protects someone and villagers make cover picks.','By day, vote someone out. Catch the Mafia before only two remain. A tie eliminates nobody.'],

 buzz:['Listen to the question. Tap BUZZ on your phone when you know it.','Wait for your name, then answer aloud. A wrong guess passes the turn to the next player.'],
 text:['Read the question and type your answer on your phone.','Check it before you send. You get one answer, and the host judges when time is up.'],
 choice:['Listen to the question and check the four choices.','Tap A, B, C or D on your phone. Your first tap locks in your answer.'],
 grid:['Crosses go first. On your turn, tap an empty square on your phone.','Line up three marks across, down or diagonally to win.'],
 dots:['Take turns tapping a gap between two dots to draw a line.','Finish a box to claim it and go again. The most boxes wins.'],
 charades:['The actor sees a secret clue on their phone. Act it out without speaking.','Everyone else, buzz in and wait for your name before guessing aloud.'],
 draw:['Look at the secret clue on your phone. Use your finger to draw it in any colour.','Watch the drawing on TV. Buzz in and wait for your name to guess.'],
 hang:['Take turns choosing a letter on your phone. A hit reveals every matching letter.','Uncover the whole word before six misses or the clock runs out.'],
 cards:['Check your private hand. Hit to take a card or stand to keep your total.','Aces count as 1 or 11. Face cards are 10. Get closest to 21 without going over.']
}

function Kick(){
 return <div className="kickTrack" aria-hidden="true"><svg viewBox="0 0 100 100">
 <circle cx="50" cy="50" r="46" fill="white" stroke="#121e46" strokeWidth="5"/>
 <path fill="#13234d" d="M50 30l20 15-8 23H38l-8-23zM32 8l18 9 18-9Q50 1 32 8M5 40l15-12-5 25L6 60zm90 0L80 28l5 25 9 7zM20 85l8-14 17 22zm60 0-8-14-17 22z"/>
 <path fill="none" stroke="#13234d" strokeWidth="3" d="M50 16v18M16 39l19 8m30 0 19-8M40 64L28 77m32-13 12 13"/>
 </svg></div>
}
export function LobbyShow({players}:{players:Player[]}){
 const joined=players.filter(p=>p.key)
 const previous=useRef(joined.map(p=>p.id))
 const [arrival,pop]=useState<Player>()
 useEffect(()=>{
 const fresh=joined.find(p=>!previous.current.includes(p.id))
 previous.current=joined.map(p=>p.id)
 if(fresh)pop(fresh)
 },[players])
 useEffect(()=>{if(arrival){const t=setTimeout(()=>pop(undefined),3000);return()=>clearTimeout(t)}},[arrival])
 return <div className="lobbyShow" aria-live="polite">
 <Kick key={arrival?.id||'welcome'}/>
 {arrival&&<div className="joinedPop" key={arrival.id}><Face n={arrival.face}/>{arrival.name} joined!<Star fill="#ffcb40"/></div>}
 </div>
}
type Props={notice?:string,g:Game,host:boolean,self?:Player,online:boolean,offset:number,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
export function Intro({g,host,self,online,offset,go,notice}:Props){
 const s=g.session!,at=s.startAt!,teams=!!g.names?.length
 const [now,tick]=useState(Date.now),[busy,lock]=useState(false)
 const price=s.kind==='text'&&s.question==='#price',smart=isSmart(s),bank=isBank(s),quiz=!price&&!smart&&!bank&&['buzz','text','choice'].includes(s.kind)
 const [classic,chooseClassic]=useState(false)
 const photos=host&&(s.kind==='memory'||s.kind==='rebus')
 const [loaded,ready]=useState(0)
 const [attempt,retry]=useState(0)
 useEffect(()=>{
 if(!photos||at)return
 let alive=true
 ready(0)
 const timer=setTimeout(()=>{if(alive)ready(-1)},15000)
 Promise.all(s.options.map(url=>new Promise<void>((resolve,reject)=>{
 const image=new Image()
 image.onload=()=>resolve()
 image.onerror=()=>{if(!retryPhoto(image,url))reject()}
 image.src=photoURL(url)
 }))).then(()=>{if(alive){clearTimeout(timer);ready(1)}},()=>{if(alive)ready(-1)})
 return()=>{alive=false;clearTimeout(timer)}
 },[photos,at,attempt,s.options.join('|')])
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
 const el=dialog.current!
 el.showModal()
 return()=>el.close()
 },[])
 useEffect(()=>{
 if(!at)return
 tick(Date.now())
 const id=setInterval(()=>tick(Date.now()),65)
 return()=>clearInterval(id)
 },[at])
 const count=Math.min(3,Math.max(0,Math.ceil((at-now-offset)/1000)))
 const title=price?'Price Panic':smart?smartName:bank?names.vault:s.kind==='kart'?names.kart+' · MIKS Indoor':s.kind==='circuit'?names.circuit+' · '+tracks[s.track??0].name:names[s.kind],ids=s.ids
 const people=ids.map(id=>g.players.find(p=>p.id===id)!)
 const [one,two]=price?['Look at the first price. On your phone, guess if the second item costs more or less in our imaginary shop.','Eight picks, double stars from pick five. Then type the closest price for four stars. '+(teams?'Highest team average wins.':'Most stars wins.')]:s.kind==='hang'&&g.hangPlus?['Take turns choosing a letter on your phone. The first letter is free, and a hit lets you go again.','A miss adds to the hangman and passes the turn. Uncover the word before six misses.']:smart?['Each team has a leader who holds the buzzer. The question is read out on the TV, then the buzzers open.','First leader to buzz answers for the team. Get it right for a point. Get it wrong and your team is locked out of that question.']:rules[bank?'vault':s.kind]
 return <dialog ref={dialog} onCancel={e=>e.preventDefault()} className={'briefing '+(self?'handheld':'')} aria-label={title+' instructions'}>
 <div className="rays" aria-hidden="true"/>
 {at?<div className={s.kind==='kart'?'launchPad prixStart':'launchPad'}>
 
 <b>{price||smart||bank?title:title+' · Round '+s.leg}</b>
 <strong key={count} role="status">{count||'GO!'}</strong>
 <span>{online?'Get ready!':'Reconnecting…'}</span>
 </div>:<div className="introScene">
 <Kick/>
 <PlayerButton/><div className="stageRibbon"><Star fill="currentColor"/>THE AMIN GAMES<Star fill="currentColor"/></div>
 <h1>{title}</h1>
 <div className="bill">{price?<><b><Flag/>8 picks · 1 final bid</b><b><Timer/>11s per pick · 18s final</b></>:bank?<><b><Flag/>20 cases · up to £1,000,000</b><b><Timer/>6 calls from the Banker</b></>:smart?<><b><Flag/>{parseInt(s.question.split(':')[1])||12} questions</b><b><Timer/>Science · Maths · Geography · History · English</b></>:<><b><Flag/>Round {s.leg} of {s.rounds}</b><b><Timer/>{s.duration}s per {s.kind==='golf'?'turn':'round'}</b></>}<b><Users/>{ids.length} {ids.length===1?'player':'players'}</b>{s.double&&<b className="doubleTag">⚡ Double points</b>}</div>
 {['kart','circuit'].includes(s.kind)&&self&&ids.includes(self.id)?<Outfits kart={s.kind==='kart'} chosen={s.skins?.[self.id]??(s.kind==='kart'?paintSlot(ids.indexOf(self.id)):ids.indexOf(self.id)%8)} choose={index=>go('costume',{index})}/>:<div className="stageCards">
 <section className="instructions"><h2>How to play</h2>
 <Demo price={price} kind={smart?'buzz':bank?'vault':s.kind} lines={[one,two]}/></section>
 <section className="lineup"><h2>{self?'Your player':teams?'Teams':'Playing this round'}</h2>
 <div className={'cast'+(ids.length>12?' many':'')}>
 {people.map((p,i)=>{
 if(self&&p.id!==self.id)return null
 const side=teams?g.teams.findIndex(t=>t.includes(p.id)):i
 const paint=paintSlot(s.skins?.[p.id]??i)
 const label=[s.kind==='kart'?kartNames[paint]:s.kind==='circuit'?runners[s.skins?.[p.id]??i%8]:'',teams?g.names?.[side]:'',s.kind==='grid'?side?'O':'X':''].filter(Boolean).join(' · ')
 return <div key={p.id} style={{animationDelay:Math.min(i*65,900)+'ms'}}>{s.kind==='kart'?<img className="gridCar" src={kartCards[paint]} alt=""/>:<Face n={p.face}/>}<span>{p.name}{self?.id===p.id?' (you)':''}{label&&<small>{label}</small>}</span></div>
 })}
 </div></section>
 </div>}
 {s.kind==='circuit'&&!self&&<CourseGuide/>}
 {s.kind==='kart'&&<CourseGuide kart/>}
 {host?<form className="stageControls"  onSubmit={async e=>{
 e.preventDefault()
 if(busy||photos&&loaded!==1)return
 const f=new FormData(e.currentTarget)
 lock(true)
 try{await go('countdown',{cast:classic?undefined:s.who?.preview,question:f.get('question')||s.question,options:['A','B','C','D'].map((l,i)=>f.get(l)||s.options[i]||'')})}finally{lock(false)}
 }}>
 {s.kind==='rebus'&&<label className="triSelect">Category<select value={s.category||'Animals'} disabled={!online||busy} onChange={async e=>{
 lock(true)
 try{await go('newPhotos',{category:e.target.value})}finally{lock(false)}
 }}>{pictureCategories.map(c=><option key={c}>{c}</option>)}</select></label>}
 {quiz&&s.leg!>1&&<details><summary>Add a question or read it aloud</summary>
 <input name="question" maxLength={200} aria-label="Question" placeholder="Question"/>
 {s.kind==='choice'&&<div>{['A','B','C','D'].map(l=><input key={l} aria-label={'Choice '+l} name={l} placeholder={l} maxLength={60}/>)}</div>}</details>}
 <div>{s.who?.preview&&<details><summary>Check faces</summary><img className="wwPreview" src={s.who.preview} alt="New cast" onError={()=>chooseClassic(true)}/><label><input type="checkbox" checked={classic} onChange={e=>chooseClassic(e.target.checked)}/> Use classic faces instead</label></details>}{s.who?.fresh&&<strong>{s.who.preview&&!classic?'Fresh cast ready':s.who.status==='making'?'Creating faces… Start now for classic faces.':'Using classic faces'}</strong>}<button type="button" disabled={busy} onClick={()=>go('close')}>Game menu</button>
 <button disabled={!online||busy||photos&&loaded!==1} className="yellow"><Play fill="currentColor"/>{photos&&loaded!==1?'Loading photos…':'Start countdown'}</button>
 {photos&&loaded===-1&&<><button type="button" onClick={()=>retry(x=>x+1)}>Retry photos</button><button type="button" onClick={()=>go('newPhotos')}>Change photos</button></>}</div>
 {notice&&<b role="alert">{notice}</b>}{!online&&<b>Reconnecting…</b>}
 </form>:<b className="onDeck">{!online?'Reconnecting…':self&&!ids.includes(self.id)?'You’re sitting this round out':'Waiting for the host to start…'}</b>}
 </div>}
 </dialog>
}
