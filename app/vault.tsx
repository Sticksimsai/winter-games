import {useEffect,useRef,useState} from 'react'
import {PhoneCall} from 'lucide-react'
import {Results,type Props} from './arena-ui'
import {prizes} from './arena'
import {mascot} from './teams'

const money=(n:number)=>'£'+n.toLocaleString('en-GB')
const big=(n:number)=>n>=2500
type Line=[file:string,seconds:number,words:string]
const voice:Record<string,Line[]>={
 call:[['call1',6.8,'Hello? It’s the Banker. I’ve been watching very closely. And I have an offer for you.'],['call2',4.8,'The Banker here. Don’t get too comfortable. Take a look at my offer.'],['call3',5.3,'Ring ring! It’s your favourite Banker. I think you’ll want to see this number.']],
 low:[['low1',5,'It’s not much, I know. But then again, neither is your luck tonight.'],['low2',5.3,'A small offer, for a small chance. Bank, or no bank?'],['ask',5.2,'So. What will it be? Bank, or no bank?']],
 high:[['high1',4.4,'I’m feeling generous tonight. Don’t make me regret it.'],['high2',5.3,'That is a lot of money. Take it, and walk away while you still can.'],['ask',5.2,'So. What will it be? Bank, or no bank?']],
 deal:[['deal1',2.9,'Banked! A pleasure doing business with you.'],['deal2',3.6,'Sold! The Banker sleeps very well tonight.']],
 nodeal:[['nodeal1',3.7,'No bank? Bold. Very bold.'],['nodeal2',5.1,'You will regret that. Go on then. Open another case.']],
 ouch:[['ouch',3.8,'Ooh. That one hurt. The big money is gone.']],
 lucky:[['lucky',3.3,'Lucky. Very lucky. For now.']],
 final:[['final',3.4,'Now. Let’s see what was really in your case.']]
}
type Scene={type:'reveal',box:number}|{type:'ring'}|{type:'talk',line:Line}|{type:'offer',line?:Line}|{type:'deal'|'nodeal',side:number,amount:number,line:Line}
const OPEN=2300,SHOWN=4500
type Was={moves:number,offer?:number,bank:(number|null)[],last?:number,ended:boolean}

export function Vault(props:Props&{audible?:boolean,tone?:(n:number)=>void}){
 const {g,self,go,ended}=props,c=g.session!.party!.cases!,names=g.names!
 const [busy,wait]=useState(false),[scene,show]=useState<Scene>()
 const was=useRef<Was>(undefined),sound=useRef(props),player=useRef<HTMLAudioElement>(undefined),film=useRef<HTMLVideoElement>(null)
 sound.current=props
 const say=(line:Line)=>{
 if(self||!sound.current.audible)return
 try{player.current?.pause();const a=new Audio('/banker-'+line[0]+'.mp3');player.current=a;a.play().catch(()=>{})}catch{}
 }
 const beep=(n:number)=>{if(!self)sound.current.tone?.(n)}
 useEffect(()=>()=>player.current?.pause(),[])
 useEffect(()=>{
 const old=was.current,pick=(k:string)=>voice[k][c.moves%voice[k].length]
 was.current={moves:c.moves,offer:c.offer,bank:[...c.bank],last:c.last,ended}
 if(ended){show(undefined);if(old&&!old.ended)say(pick('final'));return}
 if(!old||old.moves===c.moves){show(c.offer!==undefined?{type:'offer'}:undefined);return}
 const timers:number[]=[],at=(ms:number,run:()=>void)=>timers.push(window.setTimeout(run,ms))
 if(old.offer!==undefined&&c.offer===undefined){
 const side=c.bank.findIndex((b,i)=>b!==old.bank[i]),deal=side!==-1,line=pick(deal?'deal':'nodeal')
 show({type:deal?'deal':'nodeal',side:deal?side:1-c.side,amount:old.offer,line})
 ;(deal?[523,659,784,1047]:[330,262]).forEach((n,i)=>at(i*130,()=>beep(n)))
 at(450,()=>say(line));at(3000,()=>show(undefined))
 }else if(c.last!==undefined&&c.last!==old.last){
 const value=c.opened[c.last]
 show({type:'reveal',box:c.last});try{const v=film.current;if(v){v.currentTime=0;v.play().catch(()=>{})}}catch{}
 at(OPEN,()=>beep(big(value)?196:880))
 if(c.offer===undefined){
 if(value>=250000)at(OPEN+400,()=>say(pick('ouch')));else if(value<=5)at(OPEN+400,()=>say(pick('lucky')))
 at(SHOWN,()=>show(undefined))
 }else{
 const call=pick('call'),after=pick(c.offer>=40000?'high':'low'),talk=SHOWN+2100,offer=talk+call[1]*1000+300
 at(SHOWN,()=>show({type:'ring'}))
 for(const burst of [SHOWN+100,SHOWN+900])for(let k=0;k<5;k++)at(burst+k*90,()=>beep(k%2?450:400))
 at(talk,()=>{show({type:'talk',line:call});say(call)})
 at(offer,()=>{show({type:'offer',line:after});[392,523,784].forEach((n,i)=>window.setTimeout(()=>beep(n),i*110))})
 at(offer+900,()=>say(after))
 }
 }else show(c.offer!==undefined?{type:'offer'}:undefined)
 return ()=>timers.forEach(clearTimeout)
 },[c.moves,ended])
 const mine=g.teams[c.side].includes(self?.id||''),picking=c.kept.length<2
 async function pick(index:number){
 if(busy||ended)return
 wait(true)
 try{await go('box',{index,moves:c.moves})}finally{wait(false)}
 }
 const out=Object.keys(c.opened).map(Number).filter(i=>ended||!c.kept.includes(i)),count=out.filter(i=>!c.kept.includes(i)).length
 const gone=new Set(out.filter(i=>!c.kept.includes(i)).map(i=>c.opened[i])),fresh=!ended&&scene?.type==='reveal'?c.opened[scene.box]:undefined
 const untilCall=count>=15?0:3-count%3,quiet=!!scene&&scene.type!=='offer'
 const turn=mine?'Your team':names[c.side]
 const plate=(v:number)=><li key={v} className={(gone.has(v)?'gone':'')+(v===fresh?' fresh':'')}>{money(v)}</li>
 const deciding=scene?.type==='offer'&&c.offer!==undefined
 return <div className={'arena vault'+(self?' vHand':' vBig')+(ended?' over':'')}>
 <Results {...props}/>
 {!ended&&<div className="vTop">
 <strong key={c.moves+String(mine)}>{deciding?turn+' · bank or no bank?':c.offer!==undefined?'The Banker is on the line…':picking?turn+' · choose a case to keep':turn+' · '+(mine?'tap a case to open':'open a case')}</strong>
 {!picking&&c.offer===undefined&&<span className="vMeter" aria-label={untilCall?'The Banker calls in '+untilCall+' cases':'Last three cases'}><PhoneCall/>{untilCall?<>{[0,1,2].map(i=><i key={i} className={i<3-untilCall?'on':''}/>)}<small>Banker calls in {untilCall}</small></>:<small>Last three cases</small>}</span>}
 </div>}
 <ol className="vLadder low" aria-label="Small prizes">{prizes.slice(0,10).map(plate)}</ol>
 <div className="vStage">
 <div className="vBoxes" aria-hidden={deciding}>{prizes.map((_,i)=>{
 const held=c.kept.indexOf(i),open=out.includes(i)&&held===-1,can=!ended&&!busy&&!scene&&c.offer===undefined&&mine&&!open&&held===-1
 return <button key={i} className={'vBox'+(open?' open':held!==-1?' kept':'')+(can?' can':'')} disabled={!can} aria-label={'Case '+(i+1)+(open?', '+money(c.opened[i]):held!==-1?', kept by '+names[held]:'')} onClick={()=>pick(i)}>
 {open?<em className={big(c.opened[i])?'hi':'lo'}>{money(c.opened[i])}</em>:<><img src={held!==-1?'/box-kept.webp':'/box.webp'} alt="" draggable={false}/><b>{ended&&c.opened[i]!==undefined?money(c.opened[i]):i+1}</b></>}{held!==-1&&<small>{mascot(names[held],held)}</small>}</button>
 })}</div>
 <div className={'vShow reveal'+(scene?.type==='reveal'?'':' off')} aria-hidden={scene?.type!=='reveal'}><div className="vFilm"><video ref={film} src="/box-open.mp4" muted playsInline preload="auto"/>{scene?.type==='reveal'&&<><span key={'n'+scene.box}>{scene.box+1}</span><strong key={'v'+scene.box} className={big(c.opened[scene.box])?'hi':'lo'}>{money(c.opened[scene.box])}</strong></>}</div>{scene?.type==='reveal'&&<small key={'s'+scene.box}>Case {scene.box+1} · {big(c.opened[scene.box])?'ouch, that’s off the board':'phew, a small one goes'}</small>}</div>
 {(scene?.type==='ring'||scene?.type==='talk')&&<div className={'vShow call is-'+scene.type} key="call"><img src="/banker.webp" alt=""/><div><span><PhoneCall/>The Banker is calling…</span>{scene.type==='talk'&&<p>“{scene.line[2]}”</p>}</div></div>}
 {deciding&&<div className="vShow offer" key="offer"><img src="/banker.webp" alt=""/><div>
 <span>The Banker’s offer to {mine?'your team':names[c.side]}</span><strong>{money(c.offer!)}</strong>
 {mine?<div className="vDeal"><button className="deal" disabled={busy} onClick={()=>pick(-1)}>Bank<small>Take {money(c.offer!)}</small></button><button className="nodeal" disabled={busy} onClick={()=>pick(-2)}>No bank<small>Keep playing</small></button></div>
 :<p>{scene.line&&!self?'“'+scene.line[2]+'”':self?names[c.side]+' are deciding…':'Bank, or no bank?'}</p>}
 </div></div>}
 {(scene?.type==='deal'||scene?.type==='nodeal')&&<div className={'vShow verdict is-'+scene.type} key="verdict"><strong>{scene.type==='deal'?'Banked!':'No bank!'}</strong><span>{scene.type==='deal'?names[scene.side]+' bank '+money(scene.amount):names[scene.side]+' turn down '+money(scene.amount)}</span>{!self&&<p>“{scene.line[2]}”</p>}</div>}
 </div>
 <ol className="vLadder top" aria-label="Big prizes">{prizes.slice(10).map(plate)}</ol>
 <div className="vTeams">{g.teams.map((team,i)=>{
 const box=c.kept[i],banked=c.bank[i],inside=ended&&box!==undefined?c.opened[box]:undefined,you=team.includes(self?.id||'')
 return <div key={i} className={(i===c.side&&!ended&&!quiet?'on ':'')+(banked!==null?'banked':'')}>
 <i aria-hidden="true">{mascot(names[i],i)}</i>
 <b>{names[i]}{you?' · You':''}</b>
 <span>{box===undefined?'Choosing a case':<>Case {box+1}{inside!==undefined&&<> had <em className={big(inside)?'hi':'lo'}>{money(inside)}</em></>}</>}</span>
 <strong>{banked!==null?'Banked '+money(banked):inside!==undefined?'Wins '+money(inside):box===undefined?'':'Still in'}</strong>
 </div>
 })}</div>
 </div>
}
