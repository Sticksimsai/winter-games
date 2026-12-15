import {useState,useEffect,useRef} from 'react'
import {courses,strokes,type Ball} from './arena'
import {Fairway} from './fairway'
import {Face} from './art'
import {RoundPicker} from './arcade'
import {Confetti} from './festive'
import type {Game,Player} from './game'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,offset:number,online:boolean,seconds:number,tone?:(n:number)=>void,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
function Putter({ball,go,online}:{ball:Ball,go:Props['go'],online:boolean}){
 const [degrees,setAngle]=useState(0),[power,setPower]=useState(65),[busy,lock]=useState(false)
 const angle=degrees*Math.PI/180
 const data={angle,power:power/100,index:ball.shots}
 useEffect(()=>{
 if(!online||busy)return
 const timeout=setTimeout(()=>void go('aim',data),110)
 return()=>clearTimeout(timeout)
 },[degrees,power,online,busy])
 return <div className="puttControl">
 <div className="aimDial" style={{transform:'rotate('+degrees+'deg)'}}>↑</div>
 <label>Aim · {degrees}°<input type="range" min="-180" max="180" value={degrees} onChange={e=>setAngle(+e.target.value)}/></label>
 <label>Power · {power}%<input type="range" min="5" max="100" value={power} onChange={e=>setPower(+e.target.value)}/></label>
 <button className="yellow" disabled={busy||!online} onClick={async()=>{lock(true);try{await go('putt',data)}finally{lock(false)}}}>{busy?'Putting…':online?'Putt!':'Connecting…'}</button>
 </div>
}
export function Golf({g,self,host,go,online,ended,offset,seconds,tone}:Props){
 const s=g.session!,p=s.party!,balls=p.balls!,course=courses[p.course!],turn=p.golfer??0
 const last=p.lastShot===undefined?undefined:balls[p.lastShot]
 const rolling=!!last&&last.until>Date.now()+offset
 const ball=rolling?last!:balls[turn]
 const who=(id:string)=>g.players.find(x=>x.id===id)!
 const active=who(ball.id),mine=active.id===self?.id
 const finish=ended&&!rolling
 const heard=useRef(0)
 useEffect(()=>{
 if(!last||self||heard.current===last.until||last.until<Date.now()+offset-600)return
 heard.current=last.until;tone?.(last.sunk?880:355)
 },[last?.until])
 const clock=rolling?'Rolling…':Math.min(seconds,s.duration)+'s'
 const name=mine?'Your turn':active.name+'’s turn'
 if(self)return <section className="golfHand">
 <b>{course.title} · {finish?'Finished':clock}</b>
 <Face n={active.face}/>
 <h2>{finish?p.summary:rolling?active.name+' is putting':name}</h2>
 {!finish&&mine&&!rolling&&seconds>0?<><strong>Stroke {ball.shots+1} of {strokes} · Watch the TV</strong><Putter key={ball.shots} ball={ball} go={go} online={online}/></>:<p>{finish?'Waiting for the host':balls.find(x=>x.id===self.id)?.sunk?'You sank it!':'Watch the shot on TV'}</p>}
 </section>
 return <section className="golfTV">
 <div className="golfHeading"><b>⛳ {course.title}</b><span>{finish?p.summary:rolling?active.name+' · Stroke '+ball.shots:name+' · '+(ball.shots+1)+' / '+strokes}</span><b>{finish?'Results':clock}</b></div>
 <div className="linksStage">
 <Fairway index={p.course!} ball={ball} offset={offset} aim={rolling||finish?undefined:p.aim||[0,.65]}/>
 {finish&&<div className="golfScores"><strong>{p.champions?.map(id=>who(id).name).join(' · ')||'Round over'}</strong>
 {host&&<RoundPicker g={g} go={go}/>}{!!p.champions?.length&&<Confetti/>}</div>}
 </div>
 <div className="golfOrder">{balls.map(b=><span key={b.id} className={b.id===ball.id&&!finish?'onTee':''}><Face n={who(b.id).face}/>{who(b.id).name} · {b.sunk?'✓ ':''}{b.shots}</span>)}</div>
 {host&&<div className="actions">{finish?<><button onClick={()=>go('replay')}>New hole</button>{s.leg!<s.rounds!&&<button onClick={()=>go('skip')}>Next round · No points</button>}<button onClick={()=>go('close')}>Game menu</button></>:<><button disabled={rolling} onClick={()=>go('passGolf',{pid:ball.id,index:ball.shots})}>Pass turn</button><button disabled={rolling} onClick={()=>go('stop')}>End hole</button></>}</div>}
 </section>
}
