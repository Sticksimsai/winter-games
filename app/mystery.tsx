import {useState,useEffect} from 'react'
import type {Game,Player} from './game'
import {PlayerButton} from './player-menu'
const names='Lulu Hugo Nico Noor Ruby Raj Poppy Kit Olive Finn Maya Gus Bo Zara Skye Remy Cleo Ted Tex June Pip Sam Joy Omar Dot Leo Amal Max Sid Bea'.split(' ')
const questions=['Are they wearing glasses?','Do they have a hat on?','Is their hair curly?','Do they have a moustache?','Are they wearing blue?','Do they have grey hair?','Can you see their ears?','Do they have freckles?']
const classic='https://d8j0ntlcm91z4.cloudfront.net/user_38mxUVWFOcVXT8mCZ9tfkU8JtiI/hf_20261217_070558_9b06e3e3-eff2-4b3d-abe5-1d70249d4cb4.png'
export function Portrait({i,url}:{i:number,url?:string}){
 const x=i%6,y=Math.floor(i/6)
 return <span className="wwFace">{i<0?'?':<img alt={names[i]} draggable={false} src={url||classic} style={url?{width:'600%',height:'500%',left:-100*x+'%',top:-100*y+'%'}:{width:'719%',height:'538%',left:(-27-112.5*x)+'%',top:(-16-100.7*y)+'%'}}/>}</span>
}
type Props={g:Game,self?:Player,seconds:number,host:boolean,online:boolean,go:(a:string,d?:Record<string,unknown>)=>Promise<void>,tone?:(n:number)=>void}
export function MysteryBoard({g,self,seconds,host,online,go,tone}:Props){
 const w=g.session!.who!,teams=g.names!,me=g.teams.findIndex(t=>self&&t.includes(self.id)),done=g.session!.stopped
 const choosing=w.secrets.includes(-1),side=me<0?w.turn:me,playing=side===w.turn&&!choosing,select=me>=0&&w.secrets[me]===-1
 const [guess,setGuess]=useState(false),[candidate,pick]=useState(-1),[busy,wait]=useState(false),[q,suggest]=useState(0)
 const live=me>=0&&online&&!done&&!busy&&(select||playing)
 useEffect(()=>{pick(-1);setGuess(false)},[w.turn,choosing,done,w.secrets[me]])
 useEffect(()=>{if(w.moves)tone?.(w.winner>=0?880:340+w.moves%4*65)},[w.moves])
 async function move(answer:string,index=-1){
 if(!live)return
 wait(true)
 try{await go('mystery',{answer,index,moves:w.moves})}finally{wait(false);pick(-1);setGuess(false)}
 }
 const title=done?w.winner<0?'Time to reveal!':teams[w.winner]+' wins!':choosing?select?'Pick your secret face':me<0?'Teams are choosing…':'Waiting for the other team':playing&&self?'Your turn':teams[w.turn]+' asks'
 return <section className={'ww '+(self?'wwMobile':'')}>
 <div className="wwTop"><b>Who’s <em>Who?</em></b><strong aria-live="polite">{title}</strong><span>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>{self&&<PlayerButton compact/>}</div>
 <div className="wwLayout">
 <div className="wwDeck">{w.order.map((i,j)=>{
 const out=w.out[side].includes(i)
 return <button type="button" key={i} disabled={!live} className={'wwCard'+(out?' wwOut':'')+(done&&w.secrets.includes(i)?' wwWin':'')} aria-label={names[i]+(out?' crossed out':'')} style={{animationDelay:j*14+'ms'}} onClick={()=>select||guess?pick(i):move('flip',i)}>
 <Portrait i={i} url={w.cast}/><b>{names[i]}</b>{out&&<i aria-hidden="true">×</i>}</button>
 })}</div>
 <div className="wwInfo">{teams.map((team,i)=><div key={i} className={'wwTeam '+(i===w.turn&&!done?'wwTurn':'')}>
 <Portrait i={w.secrets[i]} url={w.cast}/><div><b>{team}</b><strong>{names[w.secrets[i]]||(w.secrets[i]===-1?'Picking…':'Locked in')}</strong><small>{30-w.out[i].length} left</small></div>
 </div>)}
 {!done&&!choosing&&<div className="wwGuide">{self&&!playing?'Answer yes or no about your face.':guess?'Tap a face to guess.':<>{questions[q]} <button onClick={()=>suggest((q+1)%questions.length)} aria-label="Another question">↻</button></>}</div>}
 {self&&playing&&!done&&<div className="wwMoves"><small>{guess?'A wrong guess loses!':'Tap to cross out or restore'}</small><button disabled={!live} onClick={()=>move('pass')}>Pass turn</button><button disabled={!live} className="yellow" onClick={()=>setGuess(!guess)}>{guess?'Cancel':'Guess'}</button></div>}
 </div></div>
 {host&&<div className="actions">{done?<><button className="yellow" onClick={()=>go('award',{pid:w.winner<0?'draw':g.teams[w.winner][0],round:g.round})}>{w.winner<0?'Award draw':'Award win +3'}</button><button onClick={()=>go('replay')}>Play again</button><button onClick={()=>go('skip')}>No points</button></>:<button onClick={()=>go('stop')}>End round</button>}<button onClick={()=>go('close')}>Game menu</button></div>}
 {candidate>=0&&live&&<div className="wwShade"><div role="dialog"><Portrait i={candidate} url={w.cast}/><h3>{names[candidate]}</h3><p>{select?'Lock this face for your team?':'Wrong guess loses the round!'}</p><button onClick={()=>pick(-1)}>Back</button> <button className="yellow" onClick={()=>move(select?'pick':'guess',candidate)}>{select?'Lock in':'Final guess'}</button></div></div>}
 </section>
}
