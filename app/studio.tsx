import type {Game,Player} from './game'
import {Face} from './art'

export function Studio({g,players,seconds,ended,online}:{g:Game,players:Player[],seconds:number,ended:boolean,online:boolean}){
 const s=g.session!,buzz=s.kind==='buzz',mic=players.find(p=>p.id===g.winner)
 const remaining=ended?0:seconds
 const flag=s.question.match(/^([🇦-🇿]{2})\s+/u)?.[0]
 return <section className={'studio'+(remaining<=5&&!ended?' lastCall':'')}>
 <header><span>{online?buzz?'● ON AIR  /  BUZZ IN':'● ON AIR  /  PICK ONE':'Reconnecting…'}</span>
 <span>ROUND {s.leg||g.round}{s.rounds?' / '+s.rounds:''}</span></header>
 <div className="cue" key={g.epoch}>
 <div>{flag&&<div className="quizFlag">{flag.trim()}</div>}
 <h2>{s.question.slice(flag?.length||0)||'Listen to your host'}</h2></div>
 <div className="dial" role="timer" style={{background:'conic-gradient(var(--lamp) '+remaining/s.duration*360+'deg,#38487c 0deg)'}}>
 <b>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</b></div>
 </div>
 {!buzz&&<div className="tiles">{s.options.map((o,i)=><div key={i} data-win={s.solution?.startsWith('ABCD'[i]+' · ')}><b>{'ABCD'[i]}</b>{o}</div>)}</div>}
 <div className="announce" aria-live="polite" key={s.solution||mic?.id||'live'}>
 {s.solution?'Answer  ·  '+s.solution:mic?mic.name+' is on the mic':ended?'Time’s up!':s.submitted.length+' / '+players.length+(buzz?' buzzed':' locked in')}</div>
 <div className="podiums" style={{gridTemplateColumns:'repeat('+Math.min(players.length,players.length>18?8:6)+', minmax(0,1fr))'}}>
 {players.map(p=>{
 const i=s.submitted.indexOf(p.id)
 return <div key={p.id} data-lit={i>=0} data-mic={mic===p}>
 <Face n={p.face}/><span>{p.name}</span>
 <strong>{i<0?'…':buzz?'#'+(i+1):'✓'}</strong></div>
 })}
 </div>
 </section>
}
