import {useEffect,useState} from 'react'
import {LockKeyhole,Moon,Sun,Eye,EyeOff} from 'lucide-react'
import type {Game,Player} from './game'
import {Face} from './art'
import {Confetti} from './festive'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,offset:number,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
function Results({g}:Props){
 const p=g.session!.party!
 if(!p.summary)return null
 return <div className="arenaWin" role="status">{!!p.champions?.length&&<Confetti/>}<strong>{p.summary}</strong>
 {p.champions?.map(id=>g.players.find(x=>x.id===id)?.name).join(' · ')}</div>
}
export function Hidden(props:Props){
 const {g,host,self,go,ended}=props,s=g.session!,p=s.party!,night=p.stage==='night',clues=p.stage==='clues'
 const [show,flip]=useState(false),[busy,lock]=useState(false)
 useEffect(()=>flip(false),[p.step])
 const name=(id:string)=>g.players.find(x=>x.id===id)!
 const alive=self&&p.alive?.includes(self.id)
 const task=night?p.role==='Doctor'?'Choose someone to save.':p.role==='Mafia'?'Choose tonight’s victim.':'Pick a suspect as cover. This won’t count as a vote.':clues?'Give one related clue aloud. Don’t say the secret word.':'Vote for the '+(s.kind==='mafia'?'Mafia':'Imposter')+'.'
 return <div className={'arena undercover '+(night?'midnight':'daylight')}>
 <strong className="phaseHead" key={p.step}>{night?<Moon/>:<Sun/>}{ended?'The reveal':clues?'Give your clues':night?'Night falls':'Discuss & vote'}</strong>
 {p.news&&<b key={p.news} className="phaseNews">{p.news}</b>}
 <Results {...props}/>
 {ended&&p.secret&&<strong>The word was {p.secret}</strong>}
 {alive&&!ended&&<button className="secretPass" aria-pressed={show} onClick={()=>flip(!show)}>
 {show?<EyeOff/>:<LockKeyhole/>}<span>{show?<><strong>{p.role}{p.secret?' · '+p.secret:''}</strong><small>{task}</small></>:'Tap to see your secret role'}</span>{!show&&<Eye/>}</button>}
 {!ended&&<b>{self&&!alive?'Watch the remaining players':clues?'Go in the order below, then ask the host to open voting.':night?'Everyone choose privately on your phone.':'Discuss your suspicions before voting.'}</b>}
 {!ended&&!clues&&<div className="phaseMeter"><i style={{width:(p.count||0)/p.alive!.length*100+'%'}}/><span>{p.count} / {p.alive!.length} locked in</span></div>}
 <div className="suspects">{s.ids.map((id,i)=>{
 const who=name(id),out=!p.alive!.includes(id),pick=alive&&!ended&&!clues&&!out&&(!p.chosen)&&!(id===self?.id&&!(night&&p.role==='Doctor'))
 const label=<><Face n={who.face}/><span>{clues&&!ended?(i+1)+'. ':''}{who.name}<small>{ended?p.roles?.[id]:out?'Out':p.chosen===id?'Locked in':''}</small></span></>
 return pick?<button key={id} disabled={busy} onClick={async()=>{lock(true);try{await go('vote',{pid:id,index:p.step});flip(false)}finally{lock(false)}}}>{label}</button>:<div key={id} className={out&&!ended?'eliminated':''}>{label}</div>
 })}</div>
 {host&&!ended&&<button className="yellow" disabled={!night&&!clues&&!p.count} onClick={()=>go('phase',{index:p.step})}>{clues?'Open voting':night?'End night early':'Count votes now'}</button>}
 </div>
}
