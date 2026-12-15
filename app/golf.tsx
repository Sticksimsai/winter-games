import {PlayerButton} from './player-menu'
import {useState,useEffect,useRef} from 'react'
import {courses,initialAim,strokes,type Ball} from './arena'
import {Fairway} from './fairway'
import {Face} from './art'
import {RoundPicker} from './arcade'
import {Confetti} from './festive'
import type {Game,Player} from './game'
type Props={g:Game,self?:Player,host:boolean,ended:boolean,offset:number,online:boolean,seconds:number,tone?:(n:number)=>void,go:(a:string,data?:Record<string,unknown>)=>Promise<void>}
function PhoneGolf({overhead,view,g,self,online,go,offset,ball,ready,status,clock,rolling,finish}:Pick<Props,'g'|'self'|'online'|'go'|'offset'>&{overhead:boolean,view:(v:boolean)=>void,ball:Ball,ready:boolean,status:string,clock:string,rolling:boolean,finish:boolean}){
 const p=g.session!.party!,index=p.course!,course=courses[index]
 const [heading,strength]=initialAim(ball,index)
 const [degrees,setAngle]=useState(heading),[power,setPower]=useState(strength),[busy,lock]=useState(false)
 const angle=degrees*Math.PI/180
 const data={angle,power:power/100,index:ball.shots}
 const active=ready&&online&&!busy
 const aim=rolling||finish?undefined:ready?[angle,power/100]:p.aim||[heading*Math.PI/180,strength/100]
 useEffect(()=>{
 if(!active)return
 const timeout=setTimeout(()=>void go('aim',data),90)
 return()=>clearTimeout(timeout)
 },[degrees,power,active,ball.shots])
 function target(x:number,y:number){
 if(!active||Math.hypot(x-ball.x,y-ball.y)<7)return
 setAngle(Math.round(Math.atan2(y-ball.y,x-ball.x)*180/Math.PI))
 }
 const nudge=(by:number)=>setAngle(v=>v+by>180?-179:v+by< -180?179:v+by)
 return <section className="clubHouse">
 <div className="clubTop"><PlayerButton compact/><b>{index+1}/{courses.length} · {course.title}</b><span>{clock}</span></div>
 <div className="clubMap">
 <Fairway {...{index,ball,offset,aim,overhead}} onAim={active?target:undefined}/>
 <button className="planToggle" onClick={()=>view(!overhead)}>{overhead?'3D view':'Top view'}</button>
 </div>
 <div className="clubTools">
 <div className="clubWho"><Face n={g.players.find(x=>x.id===ball.id)!.face}/><strong>{status}</strong>
 {ready&&<span>Shot {ball.shots+1}/{strokes}</span>}</div>
 {ready?<>
 <div className="fineAim">
 <button disabled={!active} aria-label="Aim left one degree" onClick={()=>nudge(-1)}>−1°</button>
 <button disabled={!active} onClick={()=>target(course.hole[0],course.hole[1])}>⚑ Aim at cup</button>
 <button disabled={!active} aria-label="Aim right one degree" onClick={()=>nudge(1)}>+1°</button>
 </div>
 <small>Tap or drag on the map to aim · {degrees}°</small>
 <label className="swingMeter"><b>Power <output>{power}%</output></b>
 <input type="range" aria-label="Shot power" min="5" max="100" disabled={!active} value={power} onChange={e=>setPower(+e.target.value)}/>
 </label>
 <div className="shotPresets">{[20,45,70,100].map((n,i)=><button key={n} disabled={!active} aria-pressed={power===n} onClick={()=>setPower(n)}>{['Soft','Medium','Strong','Max'][i]}</button>)}</div>
 <button className="swingNow" disabled={!active} onClick={async()=>{lock(true);try{await go('putt',data)}finally{lock(false)}}}>{busy?'Putting…':online?'Putt!':'Connecting…'}</button>
 </>:<small>{finish?'Waiting for the host':rolling?'Watch the ball roll':p.balls!.find(x=>x.id===self!.id)?.sunk?'You sank it!':'Follow the shot here or on TV'}</small>}
 </div></section>
}
export function Golf({g,self,host,go,online,ended,offset,seconds,tone}:Props){
 const s=g.session!,p=s.party!,balls=p.balls!,course=courses[p.course!],turn=p.golfer??0
 const last=p.lastShot===undefined?undefined:balls[p.lastShot]
 const rolling=!!last&&last.until>Date.now()+offset
 const ball=rolling?last!:balls[turn]
 const who=(id:string)=>g.players.find(x=>x.id===id)!
 const [overhead,view]=useState(true)
 const [heading,strength]=initialAim(ball,p.course!)
 const active=who(ball.id),mine=active.id===self?.id
 const finish=ended&&!rolling
 const heard=useRef(0)
 useEffect(()=>{
 if(!last||self||heard.current===last.until||last.until<Date.now()+offset-600)return
 heard.current=last.until;tone?.(last.sunk?880:355)
 },[last?.until])
 const clock=rolling?'Rolling…':Math.min(seconds,s.duration)+'s'
 const name=mine?'Your turn':active.name+'’s turn'
 if(self)return <PhoneGolf key={ball.id+'-'+ball.shots} {...{overhead,view,g,self,go,online,offset,ball,clock,rolling,finish}} ready={!finish&&mine&&!rolling&&seconds>0} status={finish?p.summary||'Finished':rolling?active.name+' is putting':name}/>
 return <section className="golfTV">
 <div className="golfHeading"><PlayerButton compact/><b>⛳ {p.course!+1}/{courses.length} · {course.title}</b><span>{finish?p.summary:rolling?active.name+' · Stroke '+ball.shots:name+' · '+(ball.shots+1)+' / '+strokes}</span><b>{finish?'Results':clock}</b></div>
 <div className="linksStage">
 <Fairway index={p.course!} ball={ball} offset={offset} aim={rolling||finish?undefined:p.aim||[heading*Math.PI/180,strength/100]}/>
 {finish&&<div className="golfScores"><strong>{p.champions?.map(id=>who(id).name).join(' · ')||'Round over'}</strong>
 {host&&<RoundPicker g={g} go={go}/>}{!!p.champions?.length&&<Confetti/>}</div>}
 </div>
 <div className="golfOrder">{balls.map(b=><span key={b.id} className={b.id===ball.id&&!finish?'onTee':''}><Face n={who(b.id).face}/>{who(b.id).name} · {b.sunk?'✓ ':''}{b.shots}</span>)}</div>
 {host&&<div className="actions">{finish?<><button onClick={()=>go('replay')}>New hole</button>{s.leg!<s.rounds!&&<button onClick={()=>go('skip')}>Next round · No points</button>}<button onClick={()=>go('close')}>Game menu</button></>:<><button disabled={rolling} onClick={()=>go('passGolf',{pid:ball.id,index:ball.shots})}>Pass turn</button><button disabled={rolling} onClick={()=>go('stop')}>End hole</button></>}</div>}
 </section>
}
