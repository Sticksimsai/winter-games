import {useEffect,useRef,useState} from 'react'
import {BellRing,Check,X,SkipForward,Trophy,Crown,GraduationCap,Volume2} from 'lucide-react'
import {Face} from './art'
import {mascot,teamHues} from './teams'
import {playerKey,timedRequest} from './connection'
import {smartName,type Game,type Player} from './game'

type Frame={epoch:number,phase:'wait'|'intro'|'read'|'open'|'answer'|'reveal'|'final',i:number,n:number,now:number,until:number,ready:boolean,ai:boolean,
 teams:{name:string,leader:string,score:number}[],buzz:number,locked:number[],picked:number,right:boolean|null,
 q?:{cat:string,text:string,options?:string[],say?:string},answer?:number|string}
type Props={g:Game,self?:Player,host:boolean,online:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void,audible?:boolean,audioToggle?:()=>void}
const letters=['A','B','C','D']

export function SmartShow({g,self,host,online,go,tone,audible,audioToggle}:Props){
 const [f,set]=useState<Frame>(),[skew,sync]=useState(0),[now,tick]=useState(Date.now),[busy,lock]=useState(false)
 const sound=useRef({tone,audible}),voice=useRef<HTMLAudioElement>(undefined),last=useRef('')
 sound.current={tone,audible}
 useEffect(()=>{
 let source:EventSource|undefined,retry=0,alive=true
 const open=()=>{
 source=new EventSource('/quiz?epoch='+g.epoch)
 source.onmessage=e=>{const next=JSON.parse(e.data) as Frame;sync(next.now-Date.now());set(next)}
 // The show is created by the host's screen; keep trying until it is there.
 source.onerror=()=>{source?.close();if(alive)retry=window.setTimeout(open,900)}
 }
 open()
 return()=>{alive=false;clearTimeout(retry);source?.close()}
 },[g.epoch])
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return()=>clearInterval(t)},[])
 // Voice and stings play on the big screen only.
 useEffect(()=>{
 if(!f||self)return
 const mark=f.phase+':'+f.i+':'+f.buzz+':'+f.right
 if(mark===last.current)return
 const was=last.current;last.current=mark
 if(!was)return
 const {tone,audible}=sound.current,beep=(notes:number[],gap=120)=>notes.forEach((n,k)=>setTimeout(()=>sound.current.tone?.(n),k*gap))
 const say=(file?:string,text?:string)=>{
 if(!audible)return
 try{
 voice.current?.pause();window.speechSynthesis?.cancel()
 if(file){const a=new Audio('/q-'+file+'.mp3');voice.current=a;a.play().catch(()=>{})}
 else if(text&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.96;window.speechSynthesis.speak(u)}
 }catch{}
 }
 if(f.phase==='intro')setTimeout(()=>say('intro'),Math.max(0,f.until-7300-f.now))
 if(f.phase==='read'&&f.q)say(f.q.say,f.q.say?undefined:f.q.text)
 if(f.phase==='open'&&!was.startsWith('answer'))beep([660,880],90)
 if(f.phase==='answer'){voice.current?.pause();window.speechSynthesis?.cancel();beep([980,980,1240],70)}
 if(f.phase==='open'&&was.startsWith('answer'))beep([240,180],170)
 if(f.phase==='reveal')f.right?beep([523,659,784,1047]):beep(f.locked.length?[240,180]:[330,262],170)
 if(f.phase==='final'){say('final');beep([523,659,784,1047,1319],140)}
 void tone
 },[f,self])
 useEffect(()=>()=>{voice.current?.pause();try{window.speechSynthesis?.cancel()}catch{}},[])
 async function act(name:string,data:Record<string,unknown>={}){
 if(busy)return
 lock(true)
 try{await timedRequest('/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:playerKey(),epoch:g.epoch,act:name,...data})},4000,async()=>{})}catch{}finally{lock(false)}
 }
 const name=(id:string)=>g.players.find(p=>p.id===id)
 if(!f||f.phase==='wait')return <section className={'smart '+(self?'hand':'stage')}><div className="smartCard waiting"><GraduationCap/><h2>{smartName}</h2><p>{!online?'Reconnecting…':f?.ready?'Questions ready. Waiting for the host…':'Writing the questions…'}</p></div></section>
 const left=f.until?Math.max(0,f.until-now-skew):0,q=f.q
 const mine=self?f.teams.findIndex(t=>g.teams[g.names!.indexOf(t.name)]?.includes(self.id)):-1,leading=mine>=0&&f.teams[mine].leader===self?.id
 const top=Math.max(...f.teams.map(t=>t.score)),winners=f.teams.filter(t=>t.score===top)
 const span=f.phase==='open'?(f.locked.length?8000:12000):f.phase==='answer'?(q?.options?12000:40000):0
 const board=<div className="smartTeams">{f.teams.map((t,k)=>{
 const lead=name(t.leader)
 return <div key={t.name} className={(f.buzz===k?'buzzed ':'')+(f.locked.includes(k)?'out ':'')+(f.phase==='final'&&t.score===top?'won':'')} style={{'--hue':teamHues[k%teamHues.length]} as React.CSSProperties}>
 <i aria-hidden="true">{mascot(t.name,k)}</i><b>{t.name}{k===mine?' · You':''}</b>
 <span>{lead&&<Face n={lead.face}/>}<small>Leader · {lead?.name||'…'}</small></span>
 <strong key={t.score}>{t.score}</strong>
 {f.buzz===k&&f.phase==='answer'&&<em>BUZZ!</em>}{f.locked.includes(k)&&f.phase!=='final'&&<em className="x">✗</em>}
 </div>})}</div>
 const status=f.phase==='read'?'Listen…':f.phase==='open'?(f.locked.length?'Wrong! Open to the other team':'Buzzers open!'):f.phase==='answer'?f.teams[f.buzz].name+(q?.options?' · pick an answer':' · say your answer'):f.right?'Correct! +1 '+f.teams[f.buzz]?.name:f.locked.length?'Nobody got it':'Time’s up'
 // Phone: the leader holds the buzzer, everyone else shouts.
 if(self){
 const out=f.locked.includes(mine),canBuzz=leading&&f.phase==='open'&&!out,lead=mine>=0?name(f.teams[mine].leader):undefined
 return <section className="smart hand">
 {board}
 {f.phase==='intro'&&<div className="smartCard"><GraduationCap/><h2>{leading?'You are the team leader':'Your leader is '+(lead?.name||'…')}</h2><p>{leading?'You hold the buzzer. Listen to your team, then buzz first.':'Shout your answer to '+(lead?.name||'your leader')+'. Only the leader can buzz.'}</p></div>}
 {f.phase==='final'&&<div className="smartCard"><Trophy/><h2>{winners.length>1?'It’s a tie!':winners[0].name+' win!'}</h2><p>{mine>=0?'Your team scored '+f.teams[mine].score+' of '+f.n+'.':'Final scores are in.'}</p></div>}
 {q&&<>
 <div className="smartQ"><small>Question {f.i+1} of {f.n} · {q.cat}</small><p>{q.text}</p></div>
 {leading&&f.phase==='answer'&&f.buzz===mine&&q.options?<div className="smartPick">{q.options.map((o,k)=><button key={k} disabled={busy} onClick={()=>act('pick',{index:k})}><b>{letters[k]}</b>{o}</button>)}</div>
 :leading&&f.phase!=='reveal'?<button className={'smartBuzz'+(canBuzz?' live':'')} disabled={!canBuzz||busy||!online} onClick={()=>{act('buzz');try{navigator.vibrate?.(30)}catch{}}}><BellRing/>{f.phase==='answer'?(f.buzz===mine?'Say it!':'Too late'):out?'Locked out':f.phase==='read'?'Wait…':'BUZZ'}</button>
 :<p className="smartHint">{f.phase==='reveal'?'':leading?'':'Shout your answer to '+(lead?.name||'your leader')+'!'}</p>}
 {q.options&&!(leading&&f.phase==='answer'&&f.buzz===mine)&&<ol className="smartOptions small">{q.options.map((o,k)=><li key={k} className={f.phase==='reveal'&&f.answer===k?'right':f.picked===k?'wrong':''}><b>{letters[k]}</b>{o}</li>)}</ol>}
 {f.phase==='reveal'&&<div className={'smartResult '+(f.right?'yes':'no')}>{status}{typeof f.answer==='string'&&<b>{f.answer}</b>}</div>}
 </>}
 </section>
 }
 // TV and host screen.
 return <section className="smart stage">
 <header><b className="smartLogo"><GraduationCap/>{smartName}</b>{q&&<span key={f.i}>Question {f.i+1} of {f.n}</span>}{f.ai&&<small>Fresh questions by Claude</small>}
 {audioToggle&&!audible&&<button type="button" className="smartSound" onClick={audioToggle}><Volume2/>Turn sound on</button>}</header>
 {f.phase==='intro'&&<div className="smartTitle"><GraduationCap/><h2><span>Are you</span><span>smarter than a</span><span>12 year old?</span></h2><p>{f.n} questions · first leader to buzz answers · a wrong answer locks your team out</p></div>}
 {f.phase==='final'&&<div className="smartTitle final"><Trophy/><h2><span>{winners.length>1?'It’s a tie!':winners[0].name}</span>{winners.length===1&&<span>are smarter than a 12 year old!</span>}</h2><p>{f.teams.map(t=>t.name+' '+t.score).join(' · ')}</p></div>}
 {q&&<div className="smartBoard" key={f.i}>
 <em className="smartCat">{q.cat}</em>
 <h2 className="smartText">{q.text}</h2>
 {q.options?<ol className="smartOptions">{q.options.map((o,k)=><li key={k} style={{animationDelay:1.1+k*.45+'s'}} className={f.phase==='reveal'&&f.answer===k?'right':f.picked===k&&f.right===false?'wrong':f.phase==='reveal'?'dim':''}><b>{letters[k]}</b>{o}</li>)}</ol>
 :<div className={'smartSay'+(f.phase==='reveal'?' shown':'')}>{f.phase==='reveal'?<><small>Answer</small><b>{f.answer}</b></>:<><BellRing/>Buzz in and say it!</>}</div>}
 <div className={'smartStatus '+f.phase+(f.phase==='reveal'?f.right?' yes':' no':'')} key={f.phase+f.buzz} role="status">{status}</div>
 {!!span&&<div className="smartClock" aria-hidden="true"><i style={{width:Math.min(100,left/span*100)+'%'}}/></div>}
 </div>}
 {board}
 {host&&<div className="smartHost">
 {f.phase==='answer'&&q&&!q.options&&<><span>Answer: <b>{f.answer}</b></span><button className="yes" disabled={busy} onClick={()=>act('judge',{right:true})}><Check/>Correct</button><button className="no" disabled={busy} onClick={()=>act('judge',{right:false})}><X/>Wrong</button></>}
 {f.phase!=='final'&&<button disabled={busy} onClick={()=>act('skip')}><SkipForward/>{f.phase==='intro'?'Skip intro':f.phase==='reveal'?'Next question':'Skip question'}</button>}
 {f.phase==='final'&&<><button className="yes" disabled={busy} onClick={()=>go('award',{pid:winners.length>1?'draw':winners[0].leader})}><Crown/>{winners.length>1?'Record a draw':'Give '+winners[0].name+' the win'}</button><button disabled={busy} onClick={()=>go('close')}>End without scoring</button></>}
 </div>}
 </section>
}
