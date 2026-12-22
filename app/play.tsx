import {pictureCategories} from './game'
import {MysteryBoard} from './mystery'
import {PictureGame} from './picture-game'
import {PlayerButton} from './player-menu'
import {kartCards,paintSlot} from './garage'
import {Rally} from './rally'
import {Circuit} from './circuit-ui'
import {Drawing} from './drawing'
import {Studio} from './studio'
import {Golf} from './golf'
import {Modes} from './modes'
import {BankShow} from './vault'
import {Hidden} from './arena-ui'
import {Clue,Hangman,TwentyOne} from './party'
import {Arcade} from './boards'
import {BuzzQueue,RoundPicker} from './arcade'
import {Format,Teams,mascot} from './teams'
import {useState,useEffect} from 'react'
import {Eye,Brain,Car,Cable,Fingerprint,Flag,VenetianMask,Moon,BellRing,Check,Gamepad2,Hourglass,Keyboard,LayoutGrid,Timer,Zap,Fish,Gift,MapPinned,Waypoints,Drama,Brush,Spade,SpellCheck,UserRound,UsersRound,History,GraduationCap,Tags} from 'lucide-react'
import {Face} from './art'
import {Game,Player,PlayKind,arcade,partyNames,usesBuzz,isSmart,smartTag,isBank,bankTag} from './game'
import {SmartShow} from './smart'
import {Confetti} from './festive'
import {LobbyBuzz,MyStanding} from './lobby'
type Props={audioToggle?:()=>void,audible?:boolean,tone?:(n:number)=>void,listen?:(slot:number)=>void,g:Game,self?:Player,host:boolean,online:boolean,offset:number,go:(action:string,data?:Record<string,unknown>)=>Promise<void>}
const kinds=[['price','Price Panic',Tags],['smart','Smarter Than a 12 Year Old?',GraduationCap],['kart',partyNames.kart,Car],['buzz','Buzzer',BellRing],['who','Who’s Who',VenetianMask],['rebus','Say What You See',Eye],['memory','Memory Tray',Brain],['text','Type answer',Keyboard],['choice','A B C D',LayoutGrid],['snap',partyNames.snap,Fish],['vault',partyNames.vault,Gift],['charades',partyNames.charades,Drama],['draw',partyNames.draw,Brush],['hang',partyNames.hang,SpellCheck],['cards',partyNames.cards,Spade],['circuit',partyNames.circuit,Gamepad2],['bash',partyNames.bash,Cable],['race',partyNames.race,Fingerprint],['golf',partyNames.golf,Flag],['imposter',partyNames.imposter,VenetianMask],['mafia',partyNames.mafia,Moon]] as const
const letters=['A','B','C','D']
function Setup({g,go,online}:Props){
 const [easy,simple]=useState(true)
 const [kind,pick]=useState<PlayKind|'smart'|'price'>('buzz'),[duration,time]=useState('60'),[excluded,skip]=useState<string[]>([])
 const paired=g.players.filter(p=>p.key)
 const ids=g.names?.length?g.teams.flat():paired.filter(p=>!excluded.includes(p.id)).map(p=>p.id)
 const mini=kind in arcade,count=g.names?.length||ids.length
 const hidden=kind==='hunt'||kind==='mafia'||kind==='imposter',minimum=kind==='hunt'?5:kind==='golf'||kind==='snap'?1:kind==='mafia'?4:kind==='imposter'?3:2
 const visual=kind==='memory'||kind==='rebus',party=kind in partyNames,wrongSides=['who','bash'].includes(kind)&&g.names?.length!==2||kind==='smart'&&(g.names?.length||0)<2,invalid=visual&&!!g.names?.length||wrongSides||mini&&count!==2||party&&kind!=='hang'&&ids.length<minimum||hidden&&!!g.names?.length
 const hints={kart:'MIKS Indoor · Three laps. Hold Gas, steer on your phone and hit the flame pads.',hunt:'5+ players · Light eight lanterns before two secret Shadows take over.',snap:'Turn over two sea friends. Find a pair to play again!',bash:'Two teams · One pull per sweep. Time it for gold. Lead by 45 power per player or be ahead at the bell.',circuit:'One TV course for everyone. Choose your racer on your phone, steer and jump to the finish.',race:'Match shapes for 2 points. Every fifth hit in a streak earns 5. Wrong shapes cost 3. First to 100 or highest average wins.',golf:'1+ players · Take turns on the TV. Five strokes each, fewest strokes wins.',imposter:'3+ players · Give a clue each, then vote for the player without the word.',mafia:'4+ players · One Mafia, one Doctor and the villagers. Take turns at night and vote by day.',charades:'One player acts out a secret clue. Everyone else buzzes in.',draw:'Draw a secret clue on your phone while everyone else buzzes in.',hang:'Take turns picking letters. Solve the word before six misses.',cards:'Everyone gets a private hand. Closest to 21 without going over wins.'}
 const [starting,begin]=useState(false)
 // Which games need two teams, which only work solo, and which fit the format in play.
 const teamOnly=['who','bash','smart'],soloOnly=['rebus','memory','mafia','imposter','hunt'],teamsOn=!!g.names?.length
 const fits=(id:string)=>id==='smart'?(g.names?.length||0)>=2:teamOnly.includes(id)?g.names?.length===2:soloOnly.includes(id)?!teamsOn:true
 const defaults:Record<string,string>={who:'300',kart:'180',hunt:'300',vault:'300',snap:'180',golf:'25',bash:'45',race:'45',mafia:'240',circuit:'90',imposter:'120',draw:'120'}
 function choose(id:PlayKind|'smart'|'price'){
 pick(id)
 if(id!==kind&&(defaults[id]||defaults[kind]))time(defaults[id]||'60')
 }
 const lose=()=>g.teamKeep||!g.teams.flat().length||window.confirm('Switch format? This clears the current teams.')
 const sitOut=(id:string,name:string)=>{if(window.confirm('Take '+name+' out of the teams? Their phone goes back to the join screen, their points stay saved, and you return to the wheel.'))go('kick',{pid:id})}
 const tile=([id,label,Icon]:typeof kinds[number])=><button type="button" key={id} data-game={id} className={fits(id)?'':'off'} aria-pressed={kind===id} onClick={()=>choose(id)}><Icon/>{label}<small className={teamOnly.includes(id)?'needTeams':soloOnly.includes(id)?'needSolo':'either'}>{id==='smart'?'Teams':teamOnly.includes(id)?'2 teams':soloOnly.includes(id)?'Solo only':'Solo or teams'}</small></button>
 const other=kinds.filter(([id])=>!fits(id))
 return <form className="setup"  onSubmit={e=>{
 e.preventDefault()
 const fields=new FormData(e.currentTarget)
 if(starting)return
 begin(true)
 go('start',{category:fields.get('category')||undefined,double:fields.has('double')||undefined,easy,fresh:fields.has('fresh'),ai:fields.has('ai'),ids,...(kind==='price'?{kind:'text',duration:180,rounds:1,question:'#price'}:kind==='smart'?{kind:'text',duration:300,rounds:1,question:smartTag+':'+(fields.get('count')||12)}:kind==='vault'?{kind:'text',duration:300,rounds:1,question:bankTag+':'+(fields.get('seat')||'')}:{kind,rounds:Number(fields.get('rounds')),duration:kind==='memory'?90:Number(duration),question:fields.get('question')||''}),options:letters.map(l=>fields.get(l)||'')}).finally(()=>begin(false))
 }}>
 <h2>{teamsOn?'Team game':'Individual game'}</h2>
 <div className="formatBar" role="group" aria-label="Format"><button type="button" aria-pressed={!teamsOn} onClick={()=>{if(teamsOn&&lose())go('configure',{names:[]})}}><UserRound/>Individual</button><button type="button" aria-pressed={teamsOn} onClick={()=>{if(!teamsOn)go('mode',{mode:2})}}><UsersRound/>Teams</button></div>
 {!teamsOn&&g.teamKeep&&g.saved&&<button type="button" className="sameTeams" onClick={()=>go('configure',{restore:true})}><History/>Bring back the same teams · {g.saved.names.join(' v ')}</button>}
 {teamsOn&&<div className="actions"><button type="button" onClick={()=>go('draft')}>Back to wheel</button><button type="button" onClick={()=>{if(lose())go('mode',{mode:2})}}>New teams</button></div>}
 {teamsOn&&<small className="formatNote">{g.teamKeep?'Teams stay the same every round until you change them, and are saved if you switch to an individual game.':'Teams stay the same every round until you change format.'} Tap a player to take them out.</small>}
 <Teams g={g} remove={sitOut}/>
 {!!g.names?.length&&paired.length>ids.length&&<p>More players joined. Return to the wheel to include them.</p>}
 <h3 className="step"><b>1</b>Pick a game</h3>
 <div className="kind">{kinds.filter(([id])=>fits(id)).map(tile)}</div>
 {!!other.length&&<div className="otherFormat"><b>{!teamsOn?'Team games · need two teams':g.names?.length===2?'Solo-only games':'Not available with '+g.names?.length+' teams'}</b>
 <button type="button" onClick={()=>{if(!teamsOn)go('mode',{mode:2});else if(g.names?.length===2){if(lose())go('configure',{names:[]})}else if(lose())go('mode',{mode:2})}}>{!teamsOn?'Set up teams':g.names?.length===2?'Play individually':'Change format'}</button>
 <div className="kind">{other.map(tile)}</div></div>}
 <h3 className="step"><b>2</b>Set it up</h3>
 {kind==='price'?<div className="partyHint">Everyone plays · Eight higher or lower picks, then a closest-price final. We use made-up shop prices. {teamsOn?'Team scores are averaged.':'Most stars wins.'}</div>:kind==='smart'?<div className="partyHint">Teams · Each team’s leader holds the buzzer. First to buzz answers; a wrong answer locks the team out. Questions are read aloud on the TV.<label className="countPick">Questions<select name="count" defaultValue="12"><option>10</option><option>12</option><option>15</option></select></label></div>:kind==='vault'?<div className="partyHint">One {teamsOn?'team':'player'} sits in the hot seat against the Banker and opens the cases{teamsOn?' through their leader’s phone':''}. Everyone else votes on their phone when the Banker calls. The cutscenes and the Banker’s voice play on the TV.<label className="countPick">In the hot seat<select name="seat" key={teamsOn?'t':'p'}>{teamsOn?g.names!.map((n,i)=><option key={i} value={'t'+i}>{n}</option>):ids.map(id=><option key={id} value={'p'+id}>{g.players.find(p=>p.id===id)?.name}</option>)}</select></label></div>:kind==='who'?<div className="partyHint">{wrongSides?'Choose two teams and finish the wheel first.':'Pick a secret face, ask yes or no questions and cross out suspects.'}{g.castReady&&<label><input name="fresh" type="checkbox"/> Fresh Higgsfield cast each round · uses API credit</label>}</div>:visual?<div className="partyHint">{g.names?.length?'Choose individual play to score each phone separately.':kind==='memory'?'24 objects · 30 seconds to study the photos, 60 seconds to list them.':'Three pictures, one word. Connect the sounds or ideas and buzz in.'}</div>:party?<div className="partyHint">{hints[kind as keyof typeof hints]}
 {kind==='draw'&&<div className="drawChoices"><button type="button" aria-pressed={easy} onClick={()=>simple(true)}>☀️ Easy pictures</button><button type="button" aria-pressed={!easy} onClick={()=>simple(false)}>Challenge</button></div>}
 {['charades','draw','hang'].includes(kind)&&(kind!=='draw'||!easy)&&g.aiReady&&<label><input type="checkbox" name="ai"/> Generate a fresh clue with Claude</label>}</div>:mini?<strong>2 {g.names?.length?'teams':'players'} · {kind==='grid'?'Get three in a row':'Complete the most boxes'}</strong>:<label>Question or instruction<input name="question" maxLength={200} placeholder="Optional if you’re reading it aloud"/></label>}
 {kind==='choice'&&<div className="opt">{letters.map(l=><input key={l} name={l} maxLength={60} aria-label={'Option '+l} placeholder={l+' · Optional answer'}/>)}</div>}
 {kind==='rebus'&&<label className="triSelect">Category<select name="category">{pictureCategories.map(c=><option key={c}>{c}</option>)}</select></label>}
 {kind!=='price'&&kind!=='smart'&&kind!=='vault'&&<div className="roundSettings"><label>Rounds per game<input key={kind} name="rounds" type="number" inputMode="numeric" min="1" max="10" required defaultValue={kind==="rebus"?5:1}/></label>
 {kind==='memory'?<strong>30s study + 60s recall</strong>:<label>{kind==='golf'?'Seconds per turn':'Seconds per round'}<input aria-label="Round time in seconds" type="number" inputMode="numeric" min={kind==='kart'?120:5} max={kind==='draw'?120:300} required value={duration} onChange={e=>time(e.target.value)}/></label>}</div>}
 {g.bonusReady&&<label className="bonusToggle"><input type="checkbox" name="double"/> ⚡ Double points round<small>Wins are worth 6 and draws 2</small></label>}
 <h3 className="step"><b>3</b>Who’s playing · {ids.length} selected</h3>
 <div className="actions"><PlayerButton/></div>
 {g.names?.length?null:paired.length?<div className="people">{paired.map((p,index)=><button key={p.id} type="button" aria-pressed={ids.includes(p.id)} onClick={()=>skip(ids.includes(p.id)?[...excluded,p.id]:excluded.filter(x=>x!==p.id))}>{kind==='kart'?<img className="gridCar" src={kartCards[paintSlot(ids.includes(p.id)?ids.indexOf(p.id):index)]} alt=""/>:<Face n={p.face}/>}{p.name}{ids.includes(p.id)&&<Check size={16}/>}</button>)}</div>:<p>Waiting for players to scan the QR code and pick a name.</p>}
 {wrongSides&&<b role="alert">This is a team game. Switch to Teams above, then spin the wheel.</b>}
 {invalid&&!visual&&!wrongSides&&<b role="alert">{hidden&&g.names?.length?'Choose individual mode for secret roles.':'Select'} {hidden&&g.names?.length?null:<>{party?'at least '+minimum:'exactly 2'} {g.names?.length&&!party?'teams in Change format':'players above by tapping their names'}.</>}</b>}
 <button className="yellow" disabled={starting||invalid||!ids.length||!online}><Gamepad2/>{starting?'Getting ready…':'Show how to play'}</button>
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
 if(!s||s.stopped&&s.kind!=='golf')return
 const t=setInterval(()=>tick(Date.now()),200)
 return()=>clearInterval(t)
 },[s?.ends,s?.stopped])
 const joined=g.players.filter(p=>p.key)
 if(s?.startAt!==undefined)return null
 if(!s&&host)return g.names?<Setup {...props}/>:<Format go={go} online={online} g={g}/>
 const team=self?g.names?.[g.teams.findIndex(t=>t.includes(self.id))]:undefined
 const playing=s?g.players.filter(p=>s.ids.includes(p.id)):joined
 if(!s||self&&!s.ids.includes(self.id))return <section className="play lobby">
 <div className="emblem">{self?<Face n={self.face}/>:<Hourglass size={52}/>}</div>
 <h2>{self?'You’re in, '+self.name+'!':'Waiting room'}</h2>
 <p>{!online?'Reconnecting…':s?'You’re sitting out this game. Wait for the next one.':'Waiting for the host to start the game…'}</p>
 {self?<><b>{team&&mascot(team,g.names!.indexOf(team))+' '+team+' · '}{playing.length} players</b>{!s&&<MyStanding players={g.players} self={self}/>}</>:<>{!s&&<LobbyBuzz players={g.players}/>}<Teams g={g}/>{(!g.names?.length||playing.some(p=>!g.teams.flat().includes(p.id)))&&<People players={playing} g={g} host={false}/>}</>}
 {self&&<PlayerButton/>}
 </section>
 if(s.kind==='race'||s.kind==='bash'||s.kind==='text'&&s.question==='#price')return <Studio key={g.epoch} {...props}/>
 if(isBank(s))return <BankShow key={g.epoch} g={g} self={self} host={host} online={online} go={go} tone={props.tone} audible={props.audible} audioToggle={props.audioToggle}/>
 if(isSmart(s))return <SmartShow key={g.epoch} g={g} self={self} host={host} online={online} go={go} tone={props.tone} audible={props.audible} audioToggle={props.audioToggle}/>
 const ms=Math.max(0,s.ends-(now+offset)),seconds=Math.ceil(ms/1000)
 const ended=!!s.stopped||!seconds||!g.open
 const buzz=usesBuzz(s.kind),lead=s.party?.lead===self?.id&&!!self
 const partyProps={g,self,host,ended,go,offset:props.offset}
 if(s.kind==='who')return <MysteryBoard {...props} seconds={seconds}/>
 if(s.kind==='memory'||s.kind==='rebus')return <PictureGame {...props} seconds={seconds}/>
 if(s.kind==='golf')return <Golf {...partyProps} online={online} seconds={seconds} ended={!!s.stopped} tone={props.tone}/>
 if(s.kind==='kart')return <Rally key={g.epoch} {...partyProps} seconds={seconds} tone={props.tone} audioToggle={props.audioToggle} audible={props.audible}/>
 if(s.kind==='circuit')return <Circuit {...partyProps} audioToggle={props.audioToggle} audible={props.audible} seconds={seconds} tone={props.tone}/>
 if(s.kind==='draw')return <Drawing {...partyProps} online={online} seconds={seconds} listen={props.listen}/>

 const place=self?s.submitted.indexOf(self.id)+1:0
 const answer=self?s.answers[self.id]:undefined
 const disabled=ended||!online||busy||!!answer
 async function send(value?:string){
 if(disabled)return
 lock(true)
 try{await go(value===undefined?'buzz':'answer',{answer:value})}finally{lock(false)}
 }
 return <section className={s.party?.lead?'play liveBuzz creative':buzz?'play liveBuzz':s.board||s.party?'play gaming':'play'}>
 {self&&!s.board&&s.kind!=='cards'&&<div className="identity"><Face n={self.face}/>{self.name}</div>}
 {s.rounds&&s.rounds>1&&<b>Round {s.leg} of {s.rounds}</b>}
 <div className={'countdown'+(seconds<=5&&!ended?' urgent':'')} role="timer"><Timer/>{ended&&buzz&&g.winner?'Judging':ended?(seconds===0&&!s.stopped?'Time’s up!':'Round closed'):Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}</div>
 <div className="track"><div style={{width:ended?0:Math.min(100,100*ms/(s.duration*1000))+'%'}}/></div>
 <h2>{s.kind==='buzz'?'Question '+(g.buzzNumber||1)+(s.question?' · '+s.question:''):s.question||({...arcade,...partyNames,text:'Type your answer',choice:'Choose your answer'})[s.kind]}</h2>
 {!online&&<p role="alert">Reconnecting…</p>}
 {s.board?<Arcade g={g} self={self} ended={ended||!online} go={go}/>
 :['hunt','snap'].includes(s.kind)?<Modes key={g.epoch} {...partyProps}/>:s.party?.stage?<Hidden {...partyProps}/>:s.kind==='cards'?<TwentyOne {...partyProps}/>:s.kind==='hang'?<Hangman {...partyProps}/>:buzz?<div className={s.party?'creativeBody':'buzzerBody'}>
 {s.party&&<Clue {...partyProps}/>}
 <div className="guessPanel">
 {self&&place>0?<div className="buzzReceipt" role="status"><Check/>Buzzed in · #{place}</div>
 :self&&!lead&&!ended&&<button className="strike" disabled={disabled} aria-busy={busy} onClick={()=>send()}><Zap fill="white"/>{busy?'Sending…':'BUZZ!'}</button>}
 {!lead&&<BuzzQueue g={g} self={self} ended={ended} host={host} go={go}/>}
 {lead&&<b>{g.winner?g.players.find(x=>x.id===g.winner)?.name+' buzzed in!':ended?'Round over':'Waiting for guesses…'}</b>}
 </div></div>
 :<>
 {s.kind==='choice'&&<div className="options">{letters.map((l,i)=><button key={l} className={'pick'+i} disabled={!self||disabled} aria-pressed={answer===l} onClick={()=>send(l)}><b>{l}</b>{s.options[i]&&<span>{s.options[i]}</span>}</button>)}</div>}
 {s.kind==='text'&&self&&!ended&&!answer&&<form className="reply" onSubmit={e=>{e.preventDefault();const v=String(new FormData(e.currentTarget).get('answer')).trim();if(v)send(v)}}><input name="answer" required maxLength={140} aria-label="Your answer" placeholder="Your answer" autoComplete="off"/><button disabled={disabled} className="yellow">Send answer</button></form>}
 {self?<p role="status">{answer?'Answer locked in · '+answer:ended?'No answer submitted':s.kind==='choice'?'Tap once to lock in your choice.':''}</p>:<b>{s.submitted.length} of {playing.length} answered</b>}
 </>}
 {host&&!buzz&&(!s.party||ended)&&<RoundPicker g={g} go={go}/>}
 {host&&<div className="actions">{!ended?<button className="red" onClick={()=>go('stop')}>{buzz?'Close buzzers':'End round'}</button>:<><button onClick={()=>go('replay')}>{s.party?.lead?'Next player':s.kind==='cards'?'Deal again':s.kind==='hang'?'New word':'Play again'}</button>{s.leg&&s.rounds&&s.leg<s.rounds?<button className="yellow" onClick={()=>go('skip')}>Next round · No points</button>:<button className="yellow" onClick={()=>go('close')}>{s.board||s.party?'Game menu':'Next question'}</button>}<button onClick={()=>go('mode',{mode:2})}>New game</button></>}</div>}
 {ended&&self&&!buzz&&<p>Waiting for the host…</p>}
 {!self&&!buzz&&!s.board&&!['bash','vault'].includes(s.kind)&&<Teams g={g}/>}
 {!self&&!buzz&&!s.board&&!s.party&&<People players={playing} g={g} host={host&&ended}/>}
 </section>
}
