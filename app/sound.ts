import {useEffect,useRef,useState} from 'react'
import type {Game} from './game'

export function signature(slot:number){
 const bank=Math.floor(slot/6)
 const base=[196,247,294,349,415,494][slot%6]
 const voice=(['square','sawtooth','triangle','sine'] as const)[bank]
 const riff=[[1,1.5,2],[2,1.34,1],[1,2,1.5],[1.5,1,2]][bank]
 return {base,voice,riff,bank}
}

export function useShowAudio(g:Game,tv:boolean,sound:boolean,offset:number){
 const ctx=useRef<AudioContext|null>(null)
 const [music,toggle]=useState(true),[ready,unlock]=useState(false)
 const active=useRef(sound)
 active.current=sound
 function enable(){
 try{
 if(!ctx.current||ctx.current.state==='closed'){
 const Audio=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
 if(!Audio)return
 ctx.current=new Audio()
 }
 const a=ctx.current
 a.resume().then(()=>unlock(true)).catch(()=>unlock(false))
 }catch{unlock(false)}
 }
 useEffect(()=>{
 window.addEventListener('click',enable)
 return ()=>{window.removeEventListener('click',enable);ctx.current?.close();ctx.current=null}
 },[])
 function note(freq:number,level=.095,duration=.28,type:OscillatorType='sine',delay=0,allowResume=false){
 const a=ctx.current
 if(!active.current||!a||(!allowResume&&a.state!=='running'))return
 const o=a.createOscillator(),v=a.createGain(),start=a.currentTime+delay
 o.type=type;o.frequency.value=freq;o.connect(v);v.connect(a.destination)
 v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(level,start+.012)
 v.gain.exponentialRampToValueAtTime(.0001,start+duration)
 o.start(start);o.stop(start+duration)
 }
 function playSignature(slot:number,delay=0,allowResume=false){
 const {base,voice,riff,bank}=signature(slot)
 note(82,.16,.2,'triangle',delay,allowResume)
 riff.forEach((r,k)=>note(base*r,bank<2?.088:.22,.2,voice,delay+k*.079,allowResume))
 }
 function phoneBuzz(slot:number){
 // Touch feedback must start in the user gesture, independently of network latency.
 try{navigator.vibrate?.([100,40,90])}catch{}
 if(!active.current||slot<0)return
 try{
 enable()
 // Schedule even during resume. The audio clock starts once the context runs.
 playSignature(slot,0,true)
 }catch{unlock(false)}
 }
 function preview(){
 enable()
 const a=ctx.current
 if(!a)return
 a.resume().then(()=>{
 if(!active.current)return
 const {base,voice,riff} = signature(2)
 riff.forEach((r,i)=>note(base*r,.09,.26,voice,i*.1))
 }).catch(()=>unlock(false))
 }
 const s=g.session
 useEffect(()=>{
 if(!tv||!ready||s?.startAt===undefined)return
 if(!s.startAt){
 if(!g.award||g.award.until<Date.now()+offset)[392,523,659,784].forEach((n,i)=>note(n,.09,.28,'triangle',i*.09))
 return
 }
 const times=[3,2,1,0].map(n=>{
 const wait=s.startAt!-Date.now()-offset-1000*n
 if(wait < -180)return
 return setTimeout(()=>note(n?494:988,.13,n?.19:.5,'triangle'),Math.max(0,wait))
 })
 return()=>times.forEach(clearTimeout)
 },[tv,ready,s?.startAt,g.epoch])
 const played=useRef({epoch:-1,count:0,passed:0})
 const soundTail=useRef(0)
 const passed=s?.passed||0
 useEffect(()=>{
 if(!tv||!s||!ready||s.startAt!==undefined)return
 if(played.current.epoch!==g.epoch){
 played.current={epoch:g.epoch,count:0,passed:0}
 soundTail.current=0
 if(!s.submitted.length&&g.open)[330,495,660].forEach((n,i)=>note(n,.12,.27,'triangle',i*.105))
 }
 if(!['rebus','buzz','charades','draw'].includes(s.kind))return
 const next=s.submitted.slice(played.current.count)
 const rejected=passed>played.current.passed
 played.current={epoch:g.epoch,count:s.submitted.length,passed}
 if(!sound||!ctx.current)return
 const now=ctx.current.currentTime
 if(rejected){
 note(148,.11,.22,'sawtooth')
 note(99,.12,.34,'sawtooth',.13)
 if(g.winner){note(523,.14,.22,'triangle',.38);note(784,.15,.27,'triangle',.47)}
 }
 for(const id of next){
 // Keep each family member's sound independent of team order and selection.
 const slot=g.players.findIndex(p=>p.id===id)
 if(slot<0)continue
 const delay=Math.max(0,soundTail.current-now)
 playSignature(slot,delay)
 soundTail.current=now+delay+.245
 }
 },[g.epoch,s?.startAt,s?.submitted.length,passed,tv,ready,sound])
 useEffect(()=>{
 if(!tv||!ready||!s||!g.open||s.stopped)return
 let previous=6
 const timer=setInterval(()=>{
 const left=Math.ceil((s.ends-Date.now()-offset)/1000)
 if(left>=previous)return
 previous=left
 if(left>0)note(740,.075,.14,'square')
 else{clearInterval(timer);note(330,.12,.3);note(220,.13,.52,'triangle',.17)}
 },100)
 return()=>clearInterval(timer)
 },[g.epoch,g.open,tv,ready,s?.stopped])
 useEffect(()=>{
 if(!tv||!ready||!music||!sound||!g.open||!s||g.winner)return
 let beat=0
 const loop=setInterval(()=>{
 if(Date.now()+offset>=s.ends){clearInterval(loop);return}
 const root=[130.81,110,87.31,98][Math.floor(beat/8)%4]
 if(beat%2===0)note(root*(beat%8===6?1.5:1),.055,.38,'triangle')
 const pitch=[2,0,3,4,0,3,0,2.5,2,3,0,4,3,0,2.5,0][beat%16]
 if(pitch)note(root*pitch,.041,.45)
 if(beat%4===2)note(1320,.012,.085,'triangle')
 beat++
 },225)
 return()=>clearInterval(loop)
 },[tv,ready,music,sound,g.open,g.winner,g.epoch,offset])
 useEffect(()=>{if(tv&&g.award&&g.award.until>Date.now()+offset){
 [392,494,587,784,988,1175,1568].forEach((n,i)=>note(n,.14,.52,'triangle',i*.125))
 ;[523,659,784,1046].forEach((n,i)=>note(n,.105,.46,'sine',1.35+i*.1))
 }},[g.award?.until])
 useEffect(()=>{
 const board=s?.board
 if(!tv||!s||!board?.moves)return
 note(board.turn?440:660,.14,.19,'triangle')
 if(s.kind==='dots'&&board.closedBoxes)note(880,.12,.24,'sine',.12)
 if(board.winners)[523,659,784,1047].forEach((n,i)=>note(n,.11,.5,'triangle',.2+i*.11))
 },[s?.board?.moves])
 const party=s?.party
 const streaks=party?.runs?.reduce((n,r)=>n+Math.floor(r.best/10),0)
 const strokes=party?.balls?.reduce((n,b)=>n+b.shots,0)
 useEffect(()=>{
 if(!tv||!ready||!party)return
 if(party.champions?.length){[523,659,784,1047,1318].forEach((n,i)=>note(n,.12,.35,'triangle',i*.095));return}
 if(streaks){note(660,.08,.12);note(988,.08,.22,'triangle',.08)}
 if(strokes){note(130,.12,.1);note(1110,.06,.13,'triangle',.035)}
 if(party.stage){const dark=party.stage==='night';[0,1,2].forEach(i=>note(dark?392/(1+i*.5):392*(1+i*.25),.1,.38,'triangle',i*.15))}
 },[tv,ready,streaks,strokes,party?.step,party?.champions?.length])
 useEffect(()=>{
 if(!tv||!party)return
 if(party.hands){
 note(155,.095,.09,'triangle');note(880,.04,.1,'sine',.075)
 }else if(party.letters){
 const hit=party.mask?.includes(party.letters.slice(-1))
 note(hit?660:196,.12,.28,'triangle');note(hit?988:130,.1,.36,'triangle',.13)
 }
 if(party.solver||party.revealed||party.hands&&s?.stopped)
 [392,523,659,784].forEach((n,i)=>note(n,.1,.35,'triangle',i*.11))
 },[party?.letters,party?.left,party?.revealed,s?.stopped])
 function listen(slot:number){
 if(!active.current)return
 enable()
 playSignature(slot,0,true)
 }
 return {music,toggle,ready,enable,listen,preview,phoneBuzz,tone:(f=630)=>note(f)}
}
