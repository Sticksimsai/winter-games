import {useEffect,useState} from 'react'
import {LockKeyhole,Moon,Sun,Eye,EyeOff} from 'lucide-react'
import type {Game,Player} from './game'
import {Face} from './art'
import {Confetti} from './festive'
export type Props={g:Game,self?:Player,host:boolean,ended:boolean,offset:number,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
export function Results({g,self}:Props){
 const p=g.session!.party!
 if(!p.summary)return null
 return <div className="arenaWin" role="status">{!self&&!!p.champions?.length&&<Confetti/>}<strong>{p.summary}</strong>
 {self?(p.champions?.includes(self.id)?'You won!':null):p.champions?.map(id=>g.players.find(x=>x.id===id)?.name).join(' · ')}</div>
}
export function Hidden(props:Props){
 const {g,host,self,go,ended}=props,s=g.session!,p=s.party!,night=p.stage==='night',clues=p.stage==='clues'
 const [show,flip]=useState(false),[busy,lock]=useState(false)
 useEffect(()=>flip(false),[p.step,g.epoch])
 const name=(id:string)=>g.players.find(x=>x.id===id)!
 const alive=self&&p.alive?.includes(self.id)
 const turn=p.speaker||0,speaking=p.alive![turn],mine=speaking===self?.id
 const task=night?p.role==='Doctor'?'Choose someone to save.':p.role==='Mafia'?'Choose tonight’s victim.':'Pick a suspect as cover. This won’t count as a vote.':clues?'Give one related clue aloud. Don’t say the secret word.':'Vote for the '+(s.kind==='mafia'?'Mafia':'Imposter')+'.'
 return <div className={'arena undercover '+(night?'midnight':'daylight')}>
 <strong className="phaseHead" key={p.step}>{night?<Moon/>:<Sun/>}{ended?'The reveal':clues?'Give your clues':night?'Night falls':'Discuss & vote'}</strong>
 {p.news&&<b key={p.news} className="phaseNews">{p.news}</b>}
 <Results {...props}/>
 {ended&&p.secret&&<strong>The word was {p.secret}</strong>}
 {alive&&!ended&&<button className="secretPass" key={String(show)} aria-pressed={show} onClick={()=>flip(!show)}>
 {show?<EyeOff/>:<LockKeyhole/>}<span>{show?<><strong>{p.role}{p.secret?' · '+p.secret:''}</strong><small>{task}</small></>:'Tap to see your secret role'}</span>{!show&&<Eye/>}</button>}
 {!ended&&<b>{self&&!alive?'Watch the remaining players':clues?mine?'Your clue!':name(speaking).name+' gives a clue':night?'Everyone choose privately on your phone.':'Discuss your suspicions before voting.'}</b>}
 {!ended&&!clues&&<div className="phaseMeter"><i style={{width:(p.count||0)/p.alive!.length*100+'%'}}/><span>{p.count} / {p.alive!.length} locked in</span></div>}
 {!self?<div className={'council'+(s.ids.length>16?' fullHall crowded':s.ids.length>8?' crowded':'')}>
 <div className="felt">
 <div key={ended?'end':night?'moon':speaking}>{ended?'✦':night?'🌙':<Face n={name(speaking).face}/>}</div>
 <strong>{ended?'Case closed':night?'Secret choices':name(speaking).name}</strong>
 <small>{ended?'Roles revealed':night?'Eyes on phones':clues?'Give a clue':'Your turn to speak'}</small>
 </div>
 {s.ids.map((id,i)=>{
 const angle=i*2*Math.PI/s.ids.length,who=name(id),out=!p.alive!.includes(id)
 return <div key={id} className={'seat'+(out&&!ended?' departed':!ended&&!night&&speaking===id?' speaking':'')} style={{left:50+42*Math.sin(angle)+'%',top:50-(s.ids.length>16?(i%2?32:42):38)*Math.cos(angle)+'%',animationDelay:i*50+'ms'}}>
 <Face n={who.face}/><b>{who.name}</b><small>{ended?p.roles?.[id]:out?'Out':''}</small></div>
 })}
 </div>:<div className="suspects">{s.ids.map((id,i)=>{
 if(self&&ended&&id!==self.id)return null
 if(self&&!ended&&(clues||!alive||p.chosen))return null
 const who=name(id),out=!p.alive!.includes(id),pick=alive&&!ended&&!clues&&!out&&(!p.chosen)&&!(id===self?.id&&!(night&&p.role==='Doctor'))
 const label=<><Face n={who.face}/><span>{clues&&!ended?(i+1)+'. ':''}{who.name}<small>{ended?p.roles?.[id]:out?'Out':p.chosen===id?'Locked in':''}</small></span></>
 return pick?<button key={id} disabled={busy} onClick={async()=>{lock(true);try{await go('vote',{pid:id,index:p.step});flip(false)}finally{lock(false)}}}>{label}</button>:<div key={id} className={out&&!ended?'eliminated':!ended&&!night&&id===speaking?'activeSeat':''}>{label}</div>
 })}</div>}
 {self&&alive&&!ended&&p.chosen&&<b role="status">Choice locked in · {name(p.chosen).name}</b>}
 {self&&alive&&!night&&!clues&&!ended&&!p.chosen&&<b>{mine?'Your turn to speak':name(speaking).name+' is speaking'}</b>}
 {host&&!ended&&<div className="tableActions">{!night&&(!clues||turn+1<p.alive!.length)&&<button onClick={()=>go('speaker',{moves:turn,index:p.step})}>Next speaker →</button>}<button className="yellow" disabled={!night&&!clues&&!p.count} onClick={()=>go('phase',{index:p.step})}>{clues?'Open voting':night?'End night early':'Count votes now'}</button></div>}
 </div>
}
