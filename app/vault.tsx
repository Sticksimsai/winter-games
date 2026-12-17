import {useEffect,useRef,useState} from 'react'
import {PhoneCall,SkipForward,Crown,Volume2,Repeat2,Lock} from 'lucide-react'
import {Face} from './art'
import {prizes} from './arena'
import {mascot} from './teams'
import {playerKey,timedRequest} from './connection'
import {partyNames,type Game,type Player} from './game'

// The show itself runs on the web server (bank.mjs). These screens follow it scene by scene.
type Line=[clip:string,seconds:number,words:string]
type Phase='wait'|'intro'|'keep'|'kept'|'open'|'reveal'|'ring'|'talk'|'offer'|'verdict'|'swap'|'unbox'|'final'
type Frame={epoch:number,phase:Phase,now:number,at:number,until:number,team:{name:string,side:number,ids:string[],leader:string},
 kept:number,opened:Record<number,number>,last:number,round:number,left:number,offer?:number,offers:number[],line?:Line,votes:[number,number],
 banked:number|null,swapped:boolean,other:number,own?:number,all?:number[],take?:number,beat?:boolean}
type Props={g:Game,self?:Player,host:boolean,online:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void,audible?:boolean,audioToggle?:()=>void}
const rounds=[5,4,3,3,2,1],FILM=2300,UNBOX=3700
const money=(n:number)=>'£'+n.toLocaleString('en-GB')
const big=(n:number)=>n>=2500
const films=['studio','ring','talk','line','happy','cross'] as const

// Every cutscene is loaded once and kept ready, so a scene change never waits for a download.
function Cutscenes({show}:{show?:typeof films[number]}){
 const reels=useRef<Record<string,HTMLVideoElement|null>>({})
 useEffect(()=>{
 for(const [name,reel] of Object.entries(reels.current)){
 if(!reel)continue
 try{if(name===show){reel.currentTime=0;reel.play().catch(()=>{})}else reel.pause()}catch{}
 }
 },[show])
 return <div className="bkReels" aria-hidden="true">{films.map(name=><video key={name} ref={el=>{reels.current[name]=el}} className={name===show?'on':''} src={'/cut-'+name+'.mp4'} poster={'/cut-'+name+'.webp'} muted playsInline preload="auto" loop={name==='line'}/>)}</div>
}

export function BankShow({g,self,host,online,go,tone,audible,audioToggle}:Props){
 const [f,set]=useState<Frame>(),[skew,sync]=useState(0),[now,tick]=useState(Date.now),[busy,lock]=useState(false),[voted,vote]=useState<boolean>()
 const sound=useRef({tone,audible}),voice=useRef<HTMLAudioElement>(undefined),last=useRef(''),frame=useRef(f),lid=useRef<HTMLVideoElement>(null)
 sound.current={tone,audible};frame.current=f
 useEffect(()=>{
 let source:EventSource|undefined,retry=0,alive=true
 const open=()=>{
 source=new EventSource('/bank?epoch='+g.epoch)
 source.onmessage=e=>{const next=JSON.parse(e.data) as Frame;sync(next.now-Date.now());set(next)}
 // The show is created by the host's screen; keep trying until it is there.
 source.onerror=()=>{source?.close();if(alive)retry=window.setTimeout(open,900)}
 }
 open()
 return()=>{alive=false;clearTimeout(retry);source?.close()}
 },[g.epoch])
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),100);return()=>clearInterval(t)},[])
 const mark=f?f.phase+':'+f.last+':'+f.offers.length+':'+f.kept:''
 // The Banker's voice, the ringing phone and the stings play on the big screen only.
 useEffect(()=>{
 const f=frame.current
 if(!f)return
 if(f.phase!=='offer')vote(undefined)
 if(mark===last.current)return
 const was=last.current;last.current=mark
 if(!was)return
 const timers:number[]=[],at=(ms:number,run:()=>void)=>timers.push(window.setTimeout(run,ms))
 // Start the lid film for the case being opened.
 const roll=()=>{try{const v=lid.current;if(v){v.currentTime=0;v.play().catch(()=>{})}}catch{}}
 if(f.phase==='reveal')roll()
 if(f.phase==='unbox')at(UNBOX,roll)
 if(!self){
 const beep=(notes:number[],gap=120)=>notes.forEach((n,k)=>at(k*gap,()=>sound.current.tone?.(n)))
 const say=(line?:Line)=>{
 if(!line||!sound.current.audible)return
 try{voice.current?.pause();const a=new Audio('/banker-'+line[0]+'.mp3');voice.current=a;a.play().catch(()=>{})}catch{}
 }
 if(f.phase==='intro')at(Math.max(0,f.until-11300-f.now),()=>say(f.line))
 if(f.phase==='kept'){beep([523,784]);at(700,()=>say(f.line))}
 if(f.phase==='reveal'){const high=big(f.opened[f.last]);at(FILM,()=>beep(high?[196,147]:[880,1175],150));at(FILM+500,()=>say(f.line))}
 if(f.phase==='ring')for(const burst of [100,1500,2900])for(let k=0;k<6;k++)at(burst+k*85,()=>sound.current.tone?.(k%2?480:400))
 if(f.phase==='talk')say(f.line)
 if(f.phase==='offer'){beep([392,523,784],110);at(1000,()=>say(f.line))}
 if(f.phase==='verdict'){beep(f.banked!==null?[523,659,784,1047]:[330,262],130);at(500,()=>say(f.line))}
 if(f.phase==='swap')at(300,()=>say(f.line))
 if(f.phase==='unbox'){say(f.line);at(UNBOX+FILM,()=>beep([523,659,784]))}
 if(f.phase==='final'){beep(f.beat?[523,659,784,1047,1319]:[392,330,262],140);at(900,()=>say(f.line))}
 }
 return()=>timers.forEach(clearTimeout)
 },[mark,self])
 useEffect(()=>()=>voice.current?.pause(),[])
 async function act(name:string,data:Record<string,unknown>={}){
 if(busy)return
 lock(true)
 try{await timedRequest('/bank',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:playerKey(),epoch:g.epoch,act:name,...data})},4000,async()=>{})}catch{}finally{lock(false)}
 }
 const title=partyNames.vault
 if(!f||f.phase==='wait')return <section className={'bk '+(self?'bkHand':'bkStage')}><div className="bkWait"><PhoneCall/><h2>{title}</h2><p>{!online?'Reconnecting…':f?f.team.name+' '+(f.team.side<0?'is':'are')+' in the hot seat. Waiting for the host…':'Setting up the studio…'}</p></div></section>
 const t=Math.max(0,now+skew-f.at),lead=g.players.find(p=>p.id===f.team.leader),leadName=lead?.name||'The leader'
 const leading=self?.id===f.team.leader,mine=!!self&&f.team.ids.includes(self.id),solo=f.team.side<0
 // The host screen can tap for the hot seat if a phone gives up.
 const can=(leading||host&&!self)&&online&&!busy
 const opening=f.phase==='reveal'?f.last:f.phase==='unbox'?f.kept:-1,lidUp=f.phase==='reveal'?t>=FILM:f.phase==='unbox'&&t>=UNBOX+FILM
 const shown=(i:number)=>i in f.opened&&!(i===opening&&!lidUp)
 const gone=new Set(prizes.map((_,i)=>i).filter(shown).map(i=>f.opened[i]))
 if(f.phase==='final'&&f.own!==undefined)gone.add(f.own)
 const fresh=f.phase==='reveal'&&lidUp?f.opened[f.last]:undefined
 const value=opening<0?undefined:f.phase==='unbox'?f.own:f.opened[opening]
 const best=Math.max(0,...f.offers),icon=solo?lead&&<Face n={lead.face}/>:mascot(f.team.name,f.team.side)
 const status=f.phase==='intro'?'In the hot seat: '+f.team.name
 :f.phase==='keep'?(leading?'Tap a case to keep':leadName+', choose a case to keep')
 :f.phase==='kept'?'Case '+(f.kept+1)+' is '+(mine?'yours':'theirs')+' until the end'
 :f.phase==='open'?(leading?'Tap a case to open':'Open a case')+' · '+f.left+' to go before the Banker calls'
 :f.phase==='reveal'?(lidUp?'Case '+(f.last+1)+' had '+money(f.opened[f.last]):'Opening case '+(f.last+1)+'…')
 :f.phase==='ring'?'The Banker is calling…'
 :f.phase==='talk'?'The Banker is on the line'
 :f.phase==='offer'?'Bank, or no bank?'
 :f.phase==='verdict'?(f.banked!==null?'Banked '+money(f.banked)+'!':'No bank!')
 :f.phase==='swap'?'Keep case '+(f.kept+1)+', or swap it for case '+(f.other+1)+'?'
 :f.phase==='unbox'?(lidUp?'Case '+(f.kept+1)+' had '+money(f.own!):'What was in case '+(f.kept+1)+'?')
 :f.beat?f.team.name+' beat the Banker!':'The Banker wins this time'
 const plate=(v:number)=><li key={v} className={(gone.has(v)?'gone':'')+(v===fresh?' fresh':'')}>{money(v)}</li>
 const board=<div className="bkBoard" aria-label="Prizes still in play"><ol className="low">{prizes.slice(0,10).map(plate)}</ol><ol className="high">{prizes.slice(10).map(plate)}</ol></div>
 const tappable=(i:number)=>can&&(f.phase==='keep'||f.phase==='open'&&i!==f.kept&&!(i in f.opened))
 const wall=<div className="bkWall">{prizes.map((_,i)=>{
 const kept=i===f.kept,open=shown(i)&&!kept,inside=f.all?.[i],live=tappable(i)
 return <button key={i} type="button" className={'bkCase'+(open?' open':'')+(kept?' kept':'')+(live?' live':'')+(f.phase==='swap'&&i===f.other?' rival':'')+(i===opening?' now':'')} disabled={!live}
 aria-label={'Case '+(i+1)+(kept?', the hot seat case':open?', '+money(f.opened[i]):'')} onClick={()=>act('case',{index:i})}>
 {open?<><small>{i+1}</small><em className={big(f.opened[i])?'hi':'lo'}>{money(f.opened[i])}</em></>
 :<><img src={kept?'/box-kept.webp':'/box.webp'} alt="" draggable={false}/><b>{i+1}</b>{inside!==undefined&&<em className={big(inside)?'hi':'lo'}>{money(inside)}</em>}</>}
 </button>})}</div>
 const lidFilm=<div className={'bkLid'+(opening<0?' off':'')+(f.phase==='unbox'?' own':'')} aria-hidden={opening<0}>
 <div><video ref={lid} src="/box-open.mp4" muted playsInline preload="auto"/>{opening>=0&&<span key={opening}>{opening+1}</span>}{lidUp&&value!==undefined&&<strong key={'v'+opening} className={big(value)?'hi':'lo'}>{money(value)}</strong>}</div>
 {lidUp&&value!==undefined&&!(f.phase==='reveal'&&f.line)&&<small key={'s'+opening}>{f.phase==='unbox'?(f.banked!==null?(f.banked>=value?'Good bank. The Banker overpaid.':'Ouch. The case was worth more.'):'That is what they take home.'):big(value)?'Ouch. That’s off the board.':'Phew. A small one goes.'}</small>}
 </div>
 const poll=f.votes[0]+f.votes[1]
 const result=f.phase==='final'&&<dl className="bkSums"><div><dt>{f.banked!==null?'Banked':'Took home'}</dt><dd className="take">{money(f.take!)}</dd></div><div><dt>Case {f.kept+1} held</dt><dd>{money(f.own!)}</dd></div><div><dt>Best offer</dt><dd>{best?money(best):'None'}</dd></div></dl>

 // Phones: the leader holds the phone to the Banker, everyone else is the audience.
 if(self){
 const grid=leading&&['keep','kept','open','reveal'].includes(f.phase)
 return <section className={'bk bkHand is-'+f.phase}>
 <div className="bkWho"><i aria-hidden="true">{icon}</i><div><b>{f.team.name}</b><small>{leading?'You hold the phone to the Banker':mine?leadName+' taps for your team':'In the hot seat'+(solo?'':' · '+leadName+' taps')}</small></div>
 {f.kept>=0&&<span className="bkMine" aria-label={'Their case is number '+(f.kept+1)}><img src="/box-kept.webp" alt=""/><b>{f.kept+1}</b></span>}</div>
 <p className="bkSay" role="status" key={f.phase+f.last}>{status}</p>
 {f.phase==='offer'&&<div className="bkOffer"><small>The Banker’s offer</small><strong>{money(f.offer!)}</strong>
 {leading?<div className="bkDeal"><button className="yes" disabled={!can} onClick={()=>act('bank',{yes:true})}>Bank<small>Take the money</small></button><button className="no" disabled={!can} onClick={()=>act('bank',{yes:false})}>No bank<small>Keep playing</small></button></div>
 :<><p>{mine?'Tell '+leadName+' what to do!':'What should they do?'}</p><div className="bkDeal vote"><button className="yes" aria-pressed={voted===true} disabled={busy||!online} onClick={()=>{vote(true);act('vote',{yes:true})}}>Bank it!<small>{f.votes[0]} say bank</small></button><button className="no" aria-pressed={voted===false} disabled={busy||!online} onClick={()=>{vote(false);act('vote',{yes:false})}}>No bank!<small>{f.votes[1]} say play on</small></button></div></>}
 </div>}
 {f.phase==='swap'&&leading&&<div className="bkDeal"><button className="yes" disabled={!can} onClick={()=>act('swap',{yes:false})}><Lock/>Keep case {f.kept+1}</button><button className="no" disabled={!can} onClick={()=>act('swap',{yes:true})}><Repeat2/>Swap for case {f.other+1}</button></div>}
 {(f.phase==='reveal'||f.phase==='unbox')&&lidUp&&value!==undefined&&<div className={'bkGot '+(big(value)?'hi':'lo')}>{money(value)}</div>}
 {result}
 {grid?wall:f.phase!=='offer'&&f.phase!=='final'&&<p className="bkHint">{leading?'':mine?'Shout a case number to '+leadName+'!':'Watch the big screen. You can vote when the Banker calls.'}</p>}
 {board}
 </section>
 }

 // TV and host screen.
 const cut=f.phase==='intro'?'studio':f.phase==='ring'?'ring':f.phase==='talk'?'talk':f.phase==='offer'?'line':f.phase==='verdict'?(f.banked!==null?'happy':'cross'):f.phase==='final'?(f.beat?'cross':'happy'):undefined
 const pips=rounds[Math.min(f.round,rounds.length-1)],done=pips-f.left,words=f.line?.[2]
 const subtitle=words&&['kept','swap','unbox'].includes(f.phase)||words&&f.phase==='reveal'&&t>FILM+500
 return <section className={'bk bkStage is-'+f.phase+(cut?' cutting':'')}>
 <header className="bkBar"><b className="bkLogo">Bank <i>or</i> No Bank</b>
 <strong className={'bkStatus'+(['intro','ring','verdict','final'].includes(f.phase)?' quiet':'')} role="status" key={f.phase+f.last+lidUp}>{status}</strong>
 <div className="bkRight">{['open','reveal'].includes(f.phase)?<span className="bkPips" aria-label={'The Banker calls after '+f.left+' more cases'}>{Array.from({length:pips},(_,k)=><i key={k} className={k<done?'on':''}/>)}<PhoneCall/></span>:<span className="bkRound">{f.phase==='final'?'Final result':f.round<rounds.length?'Round '+(f.round+1)+' of '+rounds.length:'Last two cases'}</span>}
 {audioToggle&&!audible&&<button type="button" className="bkSound" onClick={audioToggle}><Volume2/>Sound on</button>}</div></header>
 <div className="bkFloor" aria-hidden={!!cut}>
 <div className="bkSeat">
 <span>In the hot seat</span>
 <div className="bkTeam"><i aria-hidden="true">{icon}</i><b>{f.team.name}</b>{!solo&&<small>{lead&&<Face n={lead.face}/>}{leadName} holds the phone</small>}</div>
 <div className={'bkPlinth'+(f.kept<0?' empty':'')}>{f.kept<0?<b>?</b>:<span className="bkOwn" key={f.kept}><img src="/box-kept.webp" alt=""/><b>{f.kept+1}</b></span>}<small>{f.kept<0?'No case chosen yet':f.swapped?'Their case, after the swap':'Their case'}</small></div>
 <div className="bkOffers"><span>The Banker’s offers</span>{f.offers.length?<ol>{f.offers.map((o,k)=>{const took=f.banked!==null&&k===f.offers.length-1;return <li key={k} className={took?'took':''} aria-label={'Offer '+(k+1)+', '+money(o)+(took?', banked':', turned down')}>{money(o)}</li>})}</ol>:<p>No calls yet</p>}</div>
 </div>
 <div className="bkCentre">{wall}{lidFilm}</div>
 {board}
 </div>
 {subtitle&&<p className="bkSub" key={f.line![0]}><b>The Banker</b>“{words}”</p>}
 <div className={'bkCut'+(cut?' on':'')+' as-'+f.phase} aria-hidden={!cut}>
 <Cutscenes show={cut}/>
 {f.phase==='intro'&&<div className="bkTitle"><h2><span>Bank</span><span>or</span><span>No Bank</span></h2><p><i aria-hidden="true">{icon}</i>{f.team.name} {solo?'takes':'take'} on the Banker</p></div>}
 {f.phase==='ring'&&<div className="bkRing"><PhoneCall/><b>The Banker is calling…</b></div>}
 {f.phase==='offer'&&<div className="bkCheque"><small>The Banker’s offer to {f.team.name}</small><strong key={f.offer}>{money(f.offer!)}</strong>
 <div className="bkPoll" aria-label={'Audience vote: '+f.votes[0]+' say bank, '+f.votes[1]+' say no bank'}><span className="yes" style={{flexGrow:poll?f.votes[0]:1}}><b>{f.votes[0]}</b>Bank it!</span><span className="no" style={{flexGrow:poll?f.votes[1]:1}}>No bank!<b>{f.votes[1]}</b></span></div>
 <p>{poll?'The room is voting on their phones. ':'Everyone else: vote on your phone. '}{leadName} decides.</p></div>}
 {f.phase==='verdict'&&<div className={'bkStamp '+(f.banked!==null?'yes':'no')}><strong>{f.banked!==null?'Banked!':'No bank!'}</strong><span>{f.banked!==null?f.team.name+(solo?' takes ':' take ')+money(f.banked):f.team.name+(solo?' turns down ':' turn down ')+money(f.offers[f.offers.length-1])}</span></div>}
 {f.phase==='final'&&<div className={'bkFinal '+(f.beat?'yes':'no')}><h2>{status}</h2>{result}</div>}
 {words&&cut&&f.phase!=='ring'&&<p className="bkSub" key={f.line![0]}><b>The Banker</b>“{words}”</p>}
 </div>
 {host&&<div className="bkHost">
 {f.phase==='offer'&&<><span>Tap for {leadName}:</span><button className="yes" disabled={!can} onClick={()=>act('bank',{yes:true})}>Bank {money(f.offer!)}</button><button className="no" disabled={!can} onClick={()=>act('bank',{yes:false})}>No bank</button></>}
 {f.phase==='swap'&&<><span>Tap for {leadName}:</span><button disabled={!can} onClick={()=>act('swap',{yes:false})}><Lock/>Keep case {f.kept+1}</button><button disabled={!can} onClick={()=>act('swap',{yes:true})}><Repeat2/>Swap for case {f.other+1}</button></>}
 {(f.phase==='keep'||f.phase==='open')&&<span>You can tap a case here if {leadName}’s phone is stuck.</span>}
 {!!f.until&&<button disabled={busy} onClick={()=>act('skip')}><SkipForward/>Skip ahead</button>}
 {f.phase==='final'&&<><button className={f.beat?'yes':''} disabled={busy} onClick={()=>go('award',{pid:f.team.leader})}><Crown/>Give {f.team.name} the win</button><button className={f.beat?'':'yes'} disabled={busy} onClick={()=>go('close')}>End without scoring</button></>}
 </div>}
 </section>
}
