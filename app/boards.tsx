import {useState} from 'react'
import {Trophy} from 'lucide-react'
import {Board,Game,Player,current,winningLine} from './game'
import {Face} from './art'
import {Confetti} from './festive'

type Props={g:Game,self?:Player,ended:boolean,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}
type Controls={b:Board,enabled:boolean,tap:(index:number)=>void}
const roles=['Crosses','Noughts']
function Mark({side}:{side:number}){
 return <svg aria-hidden="true" viewBox="0 0 64 64" className="gameMark" data-side={side} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round">
 {side===0?<><path pathLength="1" d="M12 12L52 52"/><path pathLength="1" d="M52 12L12 52"/></>:<circle pathLength="1" cx="32" cy="32" r="22"/>}
 </svg>
}
function Grid({b,enabled,tap}:Controls){
 const line=winningLine(b.cells)
 const xy=(i:number)=>[i%3*100+50,Math.floor(i/3)*100+50]
 return <div className="matchGrid gameSurface" data-turn={b.turn}>
 {b.cells.slice(0,9).map((v,i)=><button key={i} aria-label={'Square '+(i+1)+' · '+(roles[v]||'Empty')} disabled={!enabled||v!==-1} onClick={()=>tap(i)} className={line?.includes(i)?'three':''}>
 {v!==-1?<Mark side={v}/>:<span aria-hidden="true"/>}
 </button>)}
 {line&&<svg className="winStroke" viewBox="0 0 300 300" aria-hidden="true"><path d={'M'+xy(line[0])+'L'+xy(line[2])} pathLength="1"/></svg>}
 </div>
}
function Dots({b,enabled,tap}:Controls){
 return <div className="dotField gameSurface" data-turn={b.turn}>
 <div className="dotPaper">
 {b.boxes.map((v,i)=><div className="claim" key={'box'+i} style={{left:i%2*50+'%',top:Math.floor(i/2)*50+'%'}}>{v>=0&&<div data-side={v}><Mark side={v}/></div>}</div>)}
 {b.cells.map((v,k)=>{
 const vertical=k>=6,idx=vertical?k-6:k
 const x=vertical?idx%3:idx%2,y=Math.floor(idx/(vertical?3:2))
 return <button key={k} className={vertical?'vertical':'horizontal'} style={{left:x*50+'%',top:y*50+'%'}} aria-label={'Edge '+(k+1)+' · '+(roles[v]||'Open')} disabled={!enabled||v!==-1} onClick={()=>tap(k)}>
 <span key={v} data-side={v}/></button>
 })}
 {Array.from({length:9},(_,i)=><i key={'pin'+i} style={{left:i%3*50+'%',top:Math.floor(i/3)*50+'%'}}/>)}
 </div></div>
}
export function Arcade({g,self,go,ended}:Props){
 const s=g.session!,b=s.board!,id=current(b),grid=s.kind==='grid'
 const person=(pid:string)=>g.players.find(p=>p.id===pid)!
 const names=b.sides.map((side,i)=>g.names?.[i]||person(side[0]).name)
 const [busy,lock]=useState(false)
 const enabled=!busy&&!ended&&self?.id===id
 async function tap(index:number){
 if(!enabled)return
 lock(true)
 try{await go('move',{index,moves:b.moves})}finally{lock(false)}
 }
 const props={b,enabled,tap},result=b.winners
 const turn=self?.id===id?'Your turn':person(id).name+'’s turn'
 const status=result?(result.length===1?names[result[0]]+' wins!':'Tie · '+result.map(i=>names[i]).join(' & ')):ended?'Round closed':turn
 return <div className={'matchStage '+s.kind+'Stage'} data-turn={b.turn}>
 <div className={'turnFlag'+(result?' celebrated':'')} role="status" key={b.moves}>
 {result?<><Confetti/><Trophy fill="#ffd859"/></>:!ended&&<span/>}{status}
 {!result&&!ended&&<Mark side={b.turn}/>}
 </div>
 <div className="matchLayout">
 {b.sides.map((side,i)=>{
 const active=!ended&&b.turn===i,won=result?.includes(i),mine=self&&side.includes(self.id)
 const member=person(side[b.turns[i]%side.length])
 return <div key={i} data-side={i} className={'sideCard'+(active?' activeSide':'')+(won?' wonSide':'')}>
 <div className="badgePortrait"><Face n={member.face}/><Mark side={i}/></div>
 <div className="sideText"><strong>{names[i]}</strong>
 <div className="sideRole">{roles[i]}{mine?' · You':''}</div>
 {!!g.names?.length&&<small>{active?'Playing':'Player'} · {member.name}</small>}
 </div>
 {!grid&&<b className="sidePoints" key={b.points[i]}>{b.points[i]}{b.points[i]===1?' box':' boxes'}</b>}
 <span className="turnBadge">{won?(result?.length===1?'Winner':'Tied'):ended?'Finished':active?'Playing now':b.turns[i]+' '+(b.turns[i]===1?'move':'moves')}</span>
 </div>
 })}
 {grid?<Grid {...props}/>:<Dots {...props}/>}
 </div>
 <div className="matchTip" key={'tip'+b.moves}>{grid?'Get three in a row to win.':b.closedBoxes&&!result?'+'+b.closedBoxes+(b.closedBoxes===1?' box':' boxes')+' · '+names[b.turn]+' · Extra turn!':'Tap a dotted line. Close a box to score and go again.'}</div>
 {!!g.names?.length&&<details className="lineups"><summary>Team line-ups</summary>
 {b.sides.map((side,i)=><p key={i}><b>{names[i]}</b> · {side.map(pid=>person(pid).name).join(', ')}</p>)}</details>}
 </div>
}
