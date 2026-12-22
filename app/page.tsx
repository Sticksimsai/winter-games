'use client'
import {PlayerButton,PlayerMenu} from './player-menu'
import {useState,useRef,useEffect,useMemo} from 'react'
import {Trophy,ChartNoAxesColumn,Plus,Minus,Volume2,VolumeX,Monitor,Settings,Users,Link2,X,Shuffle,Smartphone,RotateCcw,PartyPopper,Crown,BellRing,Disc3,ShieldCheck,Maximize,Gift,Undo2,Flag} from 'lucide-react'
import {Face,Snow} from './art'
import {initial,Player,Game} from './game'
import {Night,Meter,Confetti,Reactions,icons as emojis} from './festive'
import {EarlierResults,League,Results,LiveTally} from './league'
import {Recap} from './recap'
import {Finale} from './finale'
import {useShowAudio} from './sound'
import {Teams} from './teams'
import {playerKey,timedRequest} from './connection'
import {Play} from './play'
import {Intro,LobbyShow} from './intro'
import qr from './qr'
const url='https://the-amin-games.onrender.com/?room=aminleague01'
const tvUrl='https://the-amin-games.onrender.com/?tv'
const labels=['League table','Team wheel','Games'],icons=[ChartNoAxesColumn,Disc3,BellRing]
function QR({url}:{url:string}){
 const path=useMemo(()=>{if(!url)return '';const q=qr(0,'M');q.addData(url);q.make();return q.createSvgTag({cellSize:5,margin:17,scalable:true})},[url])
 return <div className="qr" dangerouslySetInnerHTML={{__html:path}}/>
}
function Wheel({g,go,host}:{g:Game,go:(s:string,data?:Record<string,unknown>)=>void,host:boolean}){
 const [busy,set]=useState(false),prev=useRef(g.spin)
 useEffect(()=>{if(g.spin&&g.spin!==prev.current){set(true);let t=setTimeout(()=>set(false),3100);prev.current=g.spin;return()=>clearTimeout(t)}prev.current=g.spin;set(false)},[g.spin])
 const joined=g.players.filter(p=>p.key),assigned=g.teams.flat().length
 const needed=g.teams.length-joined.length,done=assigned===joined.length&&needed<=0
 const out=(id:string,name:string)=>{if(window.confirm('Take '+name+' out of the teams? Their phone goes back to the join screen. Their points stay saved.'))go('kick',{pid:id})}
 const n=joined.length,step=360/(n||1),angle=g.spin*1800-Math.max(0,joined.findIndex(x=>x.id===g.pick))*step
 return <div className="wheelbox"><b className="draftInfo">Waiting room · {n} joined · {assigned} assigned</b><div className="rotor"><div className="disc"><div style={{background:n?'conic-gradient(from -'+step/2+'deg,'+joined.map((p,i)=>['#ff8996','#ffda64','#64dcca','#a6cfff','#efabff'][i%5]+' '+i*step+'deg '+(i+1)*step+'deg').join()+')':'white',transform:'rotate('+angle+'deg)',transition:g.spin?'transform 3s cubic-bezier(.14,.68,.1,1)':'none'}}>{joined.map((p,i)=><span key={p.id} style={{transform:'rotate('+(i*step-90)+'deg)',fontSize:n>12?13:18,opacity:g.teams.flat().includes(p.id)&&p.id!==g.pick?.5:1}}>{p.name}</span>)}</div></div>
 <div className="wheelhub">{!busy&&g.pick?<Face n={joined.find(x=>x.id===g.pick)?.face||0}/>:<Disc3/>}</div></div>
 <h2 key={busy?'spin':g.pick}>{busy?'Spinning…':g.pick?joined.find(x=>x.id===g.pick)?.name+' joins '+g.names?.[g.teams.findIndex(t=>t.includes(g.pick))]+'!':needed>0?'Waiting for '+needed+' more':'Spin to pick teams'}</h2>
 {host&&<div className="row">
 {done?<button className="yellow" disabled={busy} onClick={()=>go('ready')}>Continue to game</button>:<button className="red" disabled={busy||needed>0} onClick={()=>go('spin')}>Spin wheel</button>}
 <button disabled={busy||!assigned} onClick={()=>go('clear')}><RotateCcw/>Redraw</button>
 <button disabled={busy} onClick={()=>{if(g.teamKeep||!assigned||window.confirm('Change format? This clears the teams.'))go('mode',{mode:2})}}>Change format</button></div>}
 {host&&!busy&&joined.some(p=>!g.teams.flat().includes(p.id))&&<div className="wheelPool"><b>Still on the wheel · tap to take someone out</b><div>{joined.filter(p=>!g.teams.flat().includes(p.id)).map(p=><button key={p.id} className="member" onClick={()=>out(p.id,p.name)}><Face n={p.face}/>{p.name}<X size={14}/></button>)}</div></div>}
 <Teams g={g} hide={busy?g.pick:undefined} remove={host&&!busy?out:undefined}/></div>
}
export default function Page(){
 const [g,set]=useState<Game>({...initial,players:[]}),[me,identify]=useState(''),[role,roleSet]=useState('loading'),[offset,sync]=useState(0),[admin,grant]=useState(false),[online,live]=useState(false),[modal,show]=useState(''),[name,rename]=useState(''),[face,change]=useState(0),[pid,select]=useState(''),[notice,msg]=useState(''),[sound,mute]=useState(true),[tv,full]=useState(false)
 const [joinIssue,issue]=useState('')
 const retry=useRef<()=>void>(()=>{})
 const auth=useRef({version:0,pending:false,proof:''})
 const [signing,setSigning]=useState(false)
 const ctx=useRef({id:'',key:'',rev:-1}),timer=useRef(0)
 const host=role==='admin'&&admin,phone=role==='phone',ps=g.players,ranked=[...ps].sort((a,b)=>b.score-a.score),winner=ps.find(x=>x.id===g.winner),self=ps.find(x=>x.id===me),selected=ps.find(x=>x.id===pid)
 function notify(s:string){msg(s);clearTimeout(timer.current);timer.current=window.setTimeout(()=>msg(''),2800)}
 const {tone,listen,preview,phoneBuzz,music,toggle,ready,enable}=useShowAudio(g,tv||host,sound,offset)
 const [clock,tick]=useState(Date.now)
 useEffect(()=>{
 const until=g.finale?g.finalUntil:g.award?.until
 if(!until)return
 tick(Date.now())
 const id=setInterval(()=>{tick(Date.now());if(Date.now()+offset>=until)clearInterval(id)},250)
 return()=>clearInterval(id)
 },[g.finalUntil,g.award?.until])
 const previousPhone=useRef('')
 useEffect(()=>{
 if(phone&&previousPhone.current&&!me){window.scrollTo(0,0);rename('');notify('Choose a player to join')}
 previousPhone.current=me
 },[phone,me])
 const briefed=phone&&!!self&&g.session?.startAt===0&&g.session.ids.includes(self.id)
 useEffect(()=>{if(briefed){try{navigator.vibrate?.([70,50,70])}catch{}}},[briefed,g.epoch])
 const streaming=useRef(false)
 streaming.current=g.open&&!!g.session&&(['circuit','kart','race','bash'].includes(g.session.kind)||g.session.question==='#price')
 const fast=useRef(false)
 fast.current=g.open&&g.session?.kind==='hunt'||!!g.session?.startAt||(tv||host)&&g.open&&!!g.session&&['who','rebus','buzz','draw','charades','golf','hunt','snap','vault','mafia','imposter'].includes(g.session.kind)
 async function go(act:string,extra:Record<string,unknown>={}){
 const c=ctx.current,session=auth.current
 if(session.pending)return
 const changing=act==='login'||act==='logout'
 if(changing){session.pending=true;session.version++;setSigning(true)}
 const version=session.version
 if(act==='buzz')phoneBuzz(ps.findIndex(p=>p.id===me))
 else if(!['remember','read','create','tap','aim','sketch','incorrect','award','continue'].includes(act))tone()
 const adminView=new URLSearchParams(location.search).has('admin')
 async function send(action:string,data:Record<string,unknown>={}){
 const reply=await timedRequest('/api/game',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.id,key:c.key,adminView,phoneView:new URLSearchParams(location.search).has('room'),act:action,epoch:g.epoch,spin:g.spin,...data,...(session.proof?{memoryOnly:true,sessionProof:session.proof}:{})})},8000,async res=>{
 const reply=await res.json() as {now:number,error?:string,host:boolean,rev:number,g:Game,me:string,sessionProof?:string}
 if(!res.ok&&!reply.error)throw Error('Server unavailable')
 if(!reply.error&&(!Number.isInteger(reply.rev)||!Array.isArray(reply.g?.players)))throw Error('Invalid room response')
 return reply
 })
 return reply
 }
 try{
 let at=Date.now()
 let r=await send(act,extra)
 // Ignore refreshes that started before login, logout or a remount.
 if(c!==ctx.current||version!==session.version)return
 if(r.error){if(act==='read'&&c.rev<0){issue(r.error);return}if(act==='tap'||act==='aim')return;notify(r.error);return}
 if(act==='login'){
 session.proof=''
 at=Date.now()
 r=await send('read')
 if(!r.host){
 // Cookie-restricted browsers can keep a signed session in this tab's memory.
 const fallback=await send('login',{...extra,memoryOnly:true,returnProof:true})
 if(fallback.host&&fallback.sessionProof){
 session.proof=fallback.sessionProof
 at=Date.now()
 r=await send('read')
 }
 }
 if(!r.host){session.proof='';notify('Sign-in could not be verified. Please try again.');return}
 }
 if(act==='logout'){session.proof='';grant(false);location.assign('/');return}
 issue('');live(true);grant(r.host);if(['start','replay','pictureScore','award','record','continue'].includes(act))window.scrollTo(0,0)
 if(act==='kick')notify('Player removed. League points saved.')
 if(['leave','switch','claim','join'].includes(act))window.scrollTo(0,0)
 if(act==='prior'||act==='record')notify('Results saved')

 if(r.rev>c.rev||act==='login'||r.rev===c.rev&&r.g.session?.who?.fresh&&r.g.session.startAt===0){if(r.now)sync(r.now-(at+Date.now())/2);c.rev=r.rev;set(r.g);identify(r.me)}
 if(act!=='remember'&&act!=='read'&&act!=='create')show('')
 }catch{if(c===ctx.current&&version===session.version){live(false);if(c.rev<0&&act==='read')issue('The game didn’t respond. Retrying automatically…');if(act!=='read')notify('Connection lost. Try again.')}}
 finally{if(changing){session.pending=false;setSigning(false)}}
 }
 useEffect(()=>{
 const params=new URLSearchParams(location.search),id='aminleague01'
 full(params.has('tv'));const type=params.has('tv')?'watch':params.has('admin')?'admin':params.has('room')?'phone':'watch'
 roleSet(type)
 const state=ctx.current={id,key:'',rev:-1}
 let stop=false,running=false,timer=0,failures=0
 async function loop(){
 if(stop||running)return
 window.clearTimeout(timer)
 running=true
 try{
 if(!state.key)state.key=playerKey()
 await go('read')
 }catch{issue('This browser couldn’t start a player session. Open this link in Safari or Chrome.')}
 finally{running=false}
 if(stop)return
 const delay=state.rev<0?Math.min(5000,1000*++failures):fast.current?200:streaming.current?1200:550
 timer=window.setTimeout(loop,document.hidden?4000:delay)
 }
 function resume(){if(!document.hidden)loop()}
 retry.current=loop
 window.addEventListener('online',resume)
 window.addEventListener('pageshow',resume)
 document.addEventListener('visibilitychange',resume)
 loop()
 return()=>{stop=true;window.clearTimeout(timer);window.removeEventListener('online',resume);window.removeEventListener('pageshow',resume);document.removeEventListener('visibilitychange',resume)}
 },[])
 useEffect(()=>{if(g.winner&&!tv&&!host&&!phone){tone(390);setTimeout(()=>tone(780),140)}},[g.winner])
 useEffect(()=>{if(g.finale){const notes=[523,659,784,1047,784,1047].map((n,i)=>setTimeout(()=>tone(n),i*140));return()=>notes.forEach(clearTimeout)}},[g.finale])
 useEffect(()=>{if(!g.spin||g.mode!==1)return;const ticks=Array.from({length:16},(_,i)=>setTimeout(()=>tone(i===15?1030:420+i*17),i===15?3040:60*i+8*i*i));return()=>ticks.forEach(clearTimeout)},[g.spin])
 function edit(p?:Player){rename(p?.name||'');change(p?.face??Math.floor(Math.random()*400));select(p?.id||'');show(p?'Edit player':'Add player')}
 async function copy(u:string){try{await navigator.clipboard.writeText(u);notify('Link copied!')}catch{window.prompt('Copy this link',u)}}
 const [expanded,expand]=useState(false)
 useEffect(()=>{
 const changed=()=>expand(!!document.fullscreenElement)
 document.addEventListener('fullscreenchange',changed)
 return()=>document.removeEventListener('fullscreenchange',changed)
 },[])
 useEffect(()=>{
 if(!(tv||host||phone&&self)||!navigator.wakeLock)return
 let active=true,lock:WakeLockSentinel|undefined
 async function keep(){
 if(document.hidden||!active||lock&&!lock.released)return
 try{const l=await navigator.wakeLock.request('screen');if(active)lock=l;else await l.release()}catch{}
 }
 keep();document.addEventListener('visibilitychange',keep)
 return()=>{active=false;document.removeEventListener('visibilitychange',keep);lock?.release()}
 },[tv,host,phone,me])
 // iPhones cannot go full screen from a web page; the Home Screen app is the bar-free way to play there.
 const canFill=typeof document!=='undefined'&&!!document.documentElement.requestFullscreen
 const [tip,hint]=useState(false)
 useEffect(()=>{
 const app=window.matchMedia?.('(display-mode: standalone),(display-mode: fullscreen)').matches||(navigator as {standalone?:boolean}).standalone
 let seen=false
 try{seen=!!localStorage.getItem('amin-fill-tip')}catch{}
 hint(phone&&!app&&!seen)
 },[phone])
 const dismiss=()=>{hint(false);try{localStorage.setItem('amin-fill-tip','1')}catch{}}
 function screen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notify('Use your browser’s full screen option.'))
 else notify('Rotate your device to landscape for a wider view.')
 }
 const form=<form onSubmit={e=>{e.preventDefault();go(phone?'join':pid?'edit':'add',{name,face,pid})}}><Face n={face}/>{selected&&selected.id.startsWith('family-')&&face!==48000+Number(selected.id.slice(7))&&<button type="button" onClick={()=>change(48000+Number(selected.id.slice(7)))}>Restore portrait</button>}<div className="choices">{Array.from({length:8},(_,i)=><button key={i} className={face<48000&&face%8===i?"chosen":""} aria-label={"Face "+(i+1)} type="button" onClick={()=>change((face>=48000?0:face-face%8)+i)}><Face n={(face>=48000?0:face-face%8)+i}/></button>)}</div><button type="button" className="flat" onClick={()=>change(Math.floor(Math.random()*4000))}><Shuffle/>New face</button><input maxLength={18} required placeholder="Player name" aria-label="Player name" value={name} onChange={e=>rename(e.target.value)}/><button className="red" disabled={!online}>{phone?'Join game':pid?'Save changes':'Add player'}</button></form>
 const positions=useRef(new Map<string,number>())
 useEffect(()=>{
 const next=new Map<string,number>()
 document.querySelectorAll<HTMLElement>('[data-player]').forEach(row=>{
 const id=row.dataset.player!,y=row.offsetTop,old=positions.current.get(id)
 if(old!==undefined&&old!==y&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{transform:'translateY('+(old-y)+'px)'},{transform:'translateY(0)'}],{duration:430,easing:'cubic-bezier(.2,.8,.2,1)'})
 next.set(id,y)
 })
 positions.current=next
 },[g.players,g.mode])
 const cheers=phone&&self?<div className="cheer"><span>Cheer on TV</span>{emojis.slice(0,g.cheerSet||4).map((e,i)=><button key={e} onClick={()=>go('cheer',{face:i})}>{e}</button>)}</div>:null
 const recap=!!g.award&&clock+offset<g.award.until
 const waiting=g.mode!==0&&!g.session
 const scores=<League tv={tv} players={ranked} admin={host} edit={edit}/>
 const game=<Play audioToggle={()=>{enable();mute(!(ready&&sound))}} audible={ready&&sound} tone={tone} listen={listen} key={g.epoch+'-'+(phone?me:'')} g={g} self={phone?self:undefined} host={host} go={go} online={online} offset={offset}/>
 if(role==='loading')return <div className="connecting">The Amin Games</div>
 return <PlayerMenu g={g} self={phone?self:undefined} host={host} go={go} notice={notice}><div className={(host?'presenter':tv?'tv':'')+((host||tv)&&g.session?' showtime':'')}>
 <Night/><Reactions items={g.cheers}/><header><div className="bar"><div className="brand"><Gift fill="#ffcc39" size={39}/><span>The Amin <em>Games</em></span></div>
 {host&&<nav>{labels.map((s,i)=>{if(i===1)return null;const Icon=icons[i];return <button key={s} className={(g.mode===i||i===2&&g.mode===1)?'active':''} onClick={()=>{if(i!==(g.mode===1?2:g.mode)&&(!g.session||window.confirm('Leave this game and clear its answers?'))&&(g.session||g.teamKeep||!g.teams.flat().length||!g.names?.length||window.confirm('Leaving Games clears the current teams. Continue?')))go('mode',{mode:i})}}><Icon/>{s}</button>})}</nav>}
 <div className="row">{host&&<PlayerButton compact/>}{!phone&&!tv&&!host&&<a href={host?'/':'/?admin'}><ShieldCheck/>{host?'Public view':'Admin'}</a>}<button className="icon" aria-label="Toggle sound" onClick={()=>{enable();mute(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button>{phone&&canFill&&<button className="icon" aria-label={expanded?'Leave full screen':'Full screen'} aria-pressed={expanded} onClick={()=>{dismiss();screen()}}><Maximize/></button>}{!phone&&(tv||host?<>{!ready?<button className="yellow" onClick={()=>{enable();mute(true)}}>Enable audio</button>:<button aria-pressed={music} onClick={()=>toggle(!music)}>♫ {music?'On':'Off'}</button>}{host&&!g.session&&ready&&sound&&<button onClick={preview}>Test sound</button>}<button onClick={screen}><Maximize/>{expanded?'Window':'Full screen'}</button>{tv&&<a href="/">Exit TV</a>}</>:<button onClick={()=>show('TV mode')}><Monitor/>TV mode</button>)}</div></div></header>
  {tip&&!expanded&&<div className="fillTip" role="note"><Maximize size={18}/><span>{canFill?<>Tap <b>full screen</b> so the browser bar can’t get in the way of your taps.</>:<>For full screen with no browser bar: tap <b>Share</b>, then <b>Add to Home Screen</b>, and open the game from there.</>}</span>{canFill&&<button onClick={()=>{dismiss();screen()}}>Full screen</button>}<button className="hide" aria-label="Hide tip" onClick={dismiss}><X size={16}/></button></div>}
 {role==='admin'&&!host?<section className="panel join"><ShieldCheck size={48}/><h2>Admin portal</h2><form onSubmit={e=>{e.preventDefault();go('login',{code:String(new FormData(e.currentTarget).get('code')).trim()})}}><input type="password" name="code" placeholder="Admin code" aria-label="Admin code" autoComplete="current-password" required/><button className="yellow" disabled={signing}>{signing?'Signing in…':'Sign in'}</button></form><a href="/">View live table</a></section>:phone&&ctx.current.rev<0?<section className="panel join joinRecovery"><h1>{joinIssue?'Still connecting':'Joining the game…'}</h1><p role="status">{joinIssue||'Getting the player list…'}</p>{joinIssue&&<><button className="yellow" onClick={()=>{issue('');retry.current()}}>Try again</button><p>Scanned with a QR app? Open this link in Safari or Chrome.</p><a href={url} target="_blank" rel="noreferrer">Open game in a new tab</a><button onClick={()=>copy(url)}>Copy join link</button></>}</section>:phone&&!self?<section className="panel join"><h1>Join the game</h1>{ps.some(p=>!p.key)&&<><p>Pick your player</p>{ps.filter(p=>!p.key).map(p=><button key={p.id} onClick={()=>go('claim',{pid:p.id})}><Face n={p.face}/>{p.name}</button>)}</>}{ps.some(p=>!p.key)?<details className="newPlayer"><summary>＋ I’m not on the list</summary>{form}</details>:<><p>New player</p>{form}</>}</section>:phone&&self&&g.session&&(g.session.question==='#price'||['who','memory','rebus','race','draw','kart','circuit','golf','bash'].includes(g.session.kind))&&g.session.ids.includes(self.id)?game:phone?<main className="controller"><div className="roundline"><span>{g.session?'Round '+g.round:'Waiting room'}</span>{g.session&&<PlayerButton compact/>}<b>{online?'Connected':'Reconnecting…'}</b></div><div className="panel">{game}</div>{cheers}</main>:
 <main><div className="title"><h1><Trophy fill="#ffce44"/>{labels[g.mode]}</h1><span className="round">Round {g.round}</span><div className="row">{host&&<><button className="yellow" disabled={!ps.length||g.mode===1} onClick={()=>show('Record results')}>Record results</button>{!g.session&&<button className="red" onClick={()=>edit()}><Plus/>Add player</button>}<button className="icon" aria-label="Game settings" onClick={()=>show('Game settings')}><Settings/></button></>}{!phone&&!tv&&!host&&<a className="phoneJoin" href={url}><Smartphone size={17}/>Join on phone</a>}</div></div>
 <div className={waiting?'grid lobbyGrid':'grid'}><section className={"panel board"+(host?"":" view")} key={g.mode}>{g.mode===0?scores:g.mode===1&&g.names?.length?<Wheel g={g} host={host} go={go}/>:game}</section>
 {!phone&&<aside className="panel"><div className="status"><i style={{background:online?'#39e6a0':'orange'}}/>{online?'LIVE':'CONNECTING'}</div><h2>Join the game</h2><p>Scan to play on your phone</p><button className="code" onClick={()=>show('Scan to join')} aria-label="Enlarge QR code"><QR url={url}/></button><button className="copy" onClick={()=>copy(url)}><Link2/>Copy join link</button><Snow/></aside>}
 {waiting&&<LiveTally players={ranked} round={g.round}/>}</div>
 {host&&<footer><div className="row"><button className="flat" disabled={!g.history.length} onClick={()=>{select(g.history.at(-1)!.id);show('Undo last result?')}}><Undo2/>Undo round</button><button className="flat" onClick={()=>show('Reset game')}><RotateCcw/>Reset game</button></div><div className="row"><button className="finish" disabled={(!g.history.length&&!ps.some(p=>p.openingPoints))||!!g.session} onClick={()=>go('finale')}><Flag/>League winners</button><button className="finish" onClick={()=>go('logout')}>Sign out</button></div></footer>}
 </main>}
 {waiting&&!phone&&!recap&&g.mode===2&&<LobbyShow players={ps}/>}
 {g.session?.startAt!==undefined&&!recap&&(!phone||self)&&(role!=='admin'||host)&&<Intro notice={notice} key={g.epoch} g={g} host={host} self={phone?self:undefined} online={online} go={go} offset={offset}/>}
 {g.award&&clock+offset<g.award.until&&(phone?<div className="awardBanner" role="status"><Confetti/><Trophy fill="#ffcd33"/>{g.award.label}{self&&g.history.at(-1)?.results[self.id]&&<small className={'mine'+(g.history.at(-1)!.results[self.id]==='L'?' lost':'')}>{(r=>r==='L'?'No points for you this time. Next round!':'+'+(r==='W'?3:1)*(g.history.at(-1)!.double?2:1)+' for you'+(r==='W'?' 🎉':''))(g.history.at(-1)!.results[self.id])}</small>}</div>:<Recap key={g.epoch} g={g} host={host} seconds={Math.ceil((g.award.until-clock-offset)/1000)} next={()=>go('continue')}/>)}
 {g.finale&&!!g.finalUntil&&clock+offset<g.finalUntil&&(role!=='admin'||host)&&(!phone||self)&&<Finale key={g.finalUntil} ranked={ranked} host={host} seconds={Math.ceil((g.finalUntil-clock-offset)/1000)} resume={()=>go('resume')}><Confetti/>{cheers}</Finale>}
 {modal&&<div className="shade" onMouseDown={e=>{if(e.target===e.currentTarget)show('')}}><section role="dialog" aria-label={modal} className="panel dialog"><button className="x" aria-label="Close" onClick={()=>show('')}><X/></button><h2>{modal}</h2>
 {modal==='Record results'&&<Results game={g} save={go}/>}
 {modal==='Undo last result?'&&<><p>This removes the latest round for all players.</p><button className="red" onClick={()=>go('undo',{match:pid})}>Undo round</button></>}
 {modal==='Earlier results'&&selected&&host&&<EarlierResults player={selected} save={go}/>}
 {modal.endsWith('player')&&<>{form}{host&&selected?.openingPoints!==undefined&&<button onClick={()=>show('Earlier results')}>Earlier results · Rounds 1–28</button>}{pid&&<>{selected?.key&&<button onClick={()=>go(g.session?'release':'kick',{pid})}>Unpair phone</button>}<button className="flat" onClick={()=>show('Remove '+selected?.name+'?')}>Delete league profile</button></>}</>}
 {modal.startsWith('Remove ')&&<><p>This deletes the league profile and its points. To disconnect a phone, use Manage players instead.</p><button className="red" onClick={()=>go('remove',{pid})}>Delete league profile</button></>}
 {modal==='Game settings'&&<><p>Tap a player’s name to change their face, edit their name or unpair a phone.</p><button onClick={()=>show('Reset game')}>Reset game</button><button onClick={()=>show('Clear all players?')}>Clear all players</button></>}
 {modal==='Reset game'&&<><p>Keep the players and reset all points, teams and rounds?</p><button className="red" onClick={()=>go('restart')}>Reset scores and teams</button></>}
 {modal==='Clear all players?'&&<><p>This removes all players, phone pairings, scores and teams.</p><button className="red" onClick={()=>go('empty')}>Start empty game</button></>}
 {modal==='TV mode'&&<>
 <p>Show the live game without admin controls. Use another device for scoring.</p>
 <div className="tvlinks"><a href={tvUrl} target="_blank" rel="noopener noreferrer"><Monitor/>Open TV view</a><button onClick={()=>copy(tvUrl)}><Link2/>Copy TV link</button></div>
 <div className="mirror"><h3>Mirror to Sony or Samsung</h3>
 <p>Connect both devices to the same Wi-Fi. Open TV view, then choose your TV using a supported option below.</p>
 <details><summary>iPhone or iPad · AirPlay</summary>Enable AirPlay on your TV. Open Control Centre, tap Screen Mirroring and select the TV. Enter the code if prompted.</details>
 <details><summary>Galaxy to Samsung · Smart View</summary>Swipe down to open Quick Settings. Tap Smart View, choose the TV and confirm Start now.</details>
 <details><summary>Android to Sony · Google Cast</summary>In Google Home, choose your Cast-enabled TV. Tap Cast my screen and confirm. Return to TV view.</details>
 <details><summary>Laptop · Chrome or HDMI</summary>In Chrome’s TV tab, open ⋮, then Cast, save and share, then Cast. Choose a Google Cast TV and cast only this tab. Alternatively, connect the laptop by HDMI.</details>
 <p>Rotate phones sideways. Whole-screen mirroring shows notifications too.</p></div></>}
 {modal==='Scan to join'&&<QR url={url}/>}
 </section></div>}
 {notice&&<div className="toast">{notice}</div>}
 </div></PlayerMenu>
}
