import {useEffect,useRef,useState} from 'react'
import type {Game} from './game'

export function useShowAudio(g:Game,tv:boolean,sound:boolean,offset:number){
 const ctx=useRef<AudioContext|null>(null)
 const [music,toggle]=useState(true),[ready,unlock]=useState(false)
 const active=useRef(sound)
 active.current=sound
 function enable(){
 try{
 const a=ctx.current??=new AudioContext()
 a.resume().then(()=>unlock(true)).catch(()=>unlock(false))
 }catch{unlock(false)}
 }
 useEffect(()=>{
 window.addEventListener('pointerdown',enable)
 window.addEventListener('keydown',enable)
 return ()=>{window.removeEventListener('pointerdown',enable);window.removeEventListener('keydown',enable);ctx.current?.close();ctx.current=null}
 },[])
 function note(freq:number,level=.095,duration=.28,type:OscillatorType='sine',delay=0){
 const a=ctx.current
 if(!active.current||!a||a.state!=='running')return
 const o=a.createOscillator(),v=a.createGain(),start=a.currentTime+delay
 o.type=type;o.frequency.value=freq;o.connect(v);v.connect(a.destination)
 v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(level,start+.012)
 v.gain.exponentialRampToValueAtTime(.0001,start+duration)
 o.start(start);o.stop(start+duration)
 }
 const s=g.session
 const played=useRef({epoch:-1,count:0})
 useEffect(()=>{
 if(s?.kind!=='buzz')return
 if(played.current.epoch!==g.epoch)played.current={epoch:g.epoch,count:0}
 const next=s.submitted.slice(played.current.count)
 played.current.count=s.submitted.length
 if(!tv)return
 next.forEach((id,j)=>{
 const i=s.ids.indexOf(id),freq=260*2**((i%8)*2/12)
 const riff=[[1,1.5,2],[2,1.5,1],[1,2,1.25]][Math.floor(i/8)]
 riff.forEach((r,k)=>note(freq*r,.17,.32,i%2?'triangle':'sine',j*.11+k*.085))
 })
 },[g.epoch,s?.submitted.length,tv])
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
 useEffect(()=>{if(tv&&g.award&&g.award.until>Date.now())[392,494,587,784].forEach((n,i)=>note(n,.14,.52,'triangle',i*.1))},[g.award?.until])
 useEffect(()=>{if(tv&&s?.board?.moves)note(440+s.board.turn*130)},[s?.board?.moves])
 return {music,toggle,ready,enable,tone:(f=630)=>note(f)}
}
