import {useEffect,useState} from 'react'
import {Face} from './art'
import {Results,type Props} from './arena-ui'
import {lights,stones,distance,prizes} from './arena'

const fish=['🐙','🐡','🐳','🦀','🐢','🐠']
const money=(n:number)=>'£'+n.toLocaleString('en-GB')
export function Modes(props:Props){
 const {g,self,go,ended,offset}=props,s=g.session!,p=s.party!,a=p.snap,c=p.cases
 const players=s.ids.map(id=>g.players.find(x=>x.id===id)!)
 const [busy,wait]=useState(false)
 const [reveal,flash]=useState<number>()
 useEffect(()=>{
 if(!c||c.last===undefined||self||ended)return
 flash(c.last)
 const t=setTimeout(()=>flash(undefined),1550)
 return ()=>clearTimeout(t)
 },[c?.last,!!self,ended])
 async function choose(act:string,index:number,moves:number,pid?:string){
 if(busy||ended)return
 wait(true)
 try{await go(act,{index,moves,pid})}finally{wait(false)}
 }
 if(a){
 const turn=players[a.turn],cool=a.until>Date.now()+offset,mine=self?.id===turn.id
 return <div className="arena reef">
 <Results {...props}/>
 {!ended&&<strong key={a.moves} className="phaseHead">{cool?'Try again next turn':(mine?'Your turn':turn.name+'’s turn')+' · '+(a.up.length?'Find its twin!':'Pick a card')}</strong>}
 <div className="shoal">{Array.from({length:12},(_,i)=>{
 const value=a.faces[i],seen=value!==undefined,matched=seen&&!a.up.includes(i)
 return <button key={i} disabled={!mine||seen||cool||busy||ended} className={matched?'matched':seen?'seen':''} aria-label={'Card '+(i+1)+(seen?' '+fish[value]:'')} onClick={()=>choose('flip',i,a.moves)}><span key={value??'back'}>{seen?fish[value]:'?'}</span></button>
 })}</div>
 <div className="fishPoints">{players.map((x,i)=>(!self||x.id===self.id)&&<b key={x.id} className={i===a.turn&&!ended?'activeSeat':''}><Face n={x.face}/>{x.name} · {a.score[i]}</b>)}</div>
 </div>
 }
 if(c){
 const mine=g.teams[c.side].includes(self?.id||''),decision=c.offer!==undefined
 const pick=(n:number)=>choose('box',n,c.moves)
 return <div className="arena bank">
 <Results {...props}/>
  {reveal!==undefined&&<div className="caseShow" key={reveal}>Case {reveal+1}<strong>{money(c.opened[reveal])}</strong></div>}
 <div className="bankScores">{g.teams.map((team,i)=>{
 const box=c.kept[i],value=c.bank[i]??(ended?c.opened[box]:undefined)
 return <div key={i} className={i===c.side&&!ended?'activeSeat':''}>{g.names![i]}{team.includes(self?.id||'')?' · You':''}<small>{box===undefined?'Choose a case':'#'+(box+1)+(value===undefined?' • Reserved':' • '+money(value))}</small></div>
 })}</div>
 {!ended&&<strong className="phaseHead" key={c.moves}>{mine?'Your team':g.names![c.side]} · {decision?'Offer '+money(c.offer!):c.kept.length<2?'Reserve a case':'Open a case'}</strong>}
 {decision&&mine&&!ended&&<div className="tableActions"><button className="yellow" disabled={busy} onClick={()=>pick(-1)}>Bank {money(c.offer!)}</button><button disabled={busy} onClick={()=>pick(-2)}>Keep playing</button></div>}
 <div className="strongroom">{prizes.map((_,i)=>{
 const open=i in c.opened,held=c.kept.indexOf(i)
 return <button key={i} className={open?'opened':held!==-1?'reserved':''} disabled={ended||busy||decision||!mine||open||held!==-1} onClick={()=>pick(i)}>
 <span key={String(open)}>{open?money(c.opened[i]):i+1}</span>{held!==-1&&<small>{g.names![held]}</small>}</button>
 })}</div>
 {c.last!==undefined&&!ended&&<b className="phaseNews" key={c.last}>Case {c.last+1} · {money(c.opened[c.last])} gone</b>}
 {!ended&&<div className="prizeStrip">{prizes.map(n=><span key={n} className={Object.values(c.opened).includes(n)?'gone':''}>{money(n)}</span>)}</div>}
 </div>
 }
 return <Valley {...props} choose={choose} busy={busy}/>
}
function Valley(props:Props&{choose:(act:string,i:number,step:number,pid?:string)=>void,busy:boolean}){
 const {g,self,host,ended,go,choose,busy,offset}=props,s=g.session!,p=s.party!,h=p.hunt!,step=p.step!,meeting=p.stage==='meeting'
 const me=s.ids.indexOf(self?.id||''),at=h.pos[me],live=!!self&&p.alive!.includes(self.id)&&!ended
 const people=s.ids.map(id=>g.players.find(x=>x.id===id)!)
 const [frame,seek]=useState(-1),[show,peek]=useState(false)
 useEffect(()=>{seek(-1);peek(false)},[step])
 useEffect(()=>{
 if(frame<0||!meeting)return
 const t=setTimeout(()=>seek(frame+1<(p.replay?.length||0)?frame+1:-1),420)
 return ()=>clearTimeout(t)
 },[frame,meeting,p.replay?.length])
 const pos=meeting&&p.replay?.[frame]||h.pos,small=self&&!meeting&&!ended
 const left=small?Math.min(6,Math.max(0,at%11-2)):0,top=small?Math.min(2,Math.max(0,Math.floor(at/11)-2)):0
 const cols=small?5:11,rows=small?5:7
 const shadow=p.role==='Shadow',delay=Math.ceil(((p.readyAt??s.ends-s.duration*1000+7000)-Date.now()-offset)/1000)
 const nearby=(i:number)=>distance(at,h.pos[i])<=1
 const visible=(i:number)=>ended||frame>=0||p.alive!.includes(s.ids[i])||h.fallen.includes(i)||meeting&&h.reported===i
 const stacks=Array.from(new Set(pos)).filter(v=>v>=0).map(cell=>pos.flatMap((v,j)=>cell===v&&visible(j)?[j]:[])).filter(group=>group.length>1)
 return <div className="arena valley">
 <Results {...props}/>
 {live&&<button className="secretPass" aria-pressed={show} onClick={()=>peek(!show)}>{show?shadow?'Shadow · Ally '+people[s.ids.indexOf(p.partner!)].name:'Keeper · Light the lanterns':'Tap for private role'}</button>}
 {!ended&&<strong className="phaseHead">{meeting?people[h.reported!].name+' reported out · '+p.count+'/'+p.alive!.length+' votes':'🏮 '+h.lit.length+' / 8 lit · '+p.alive!.length+' playing'}</strong>}
 {frame>=0&&meeting&&<b className="phaseNews">Replay · {frame+1} / {p.replay?.length}</b>}
 {p.news&&!meeting&&<b className="phaseNews">{p.news}</b>}
 <div className={'forest'+(small?' closeMap':'')} style={{gridTemplateColumns:'repeat('+cols+',1fr)',aspectRatio:cols+'/'+rows}}>
 {Array.from({length:cols*rows},(_,n)=>{
 const i=left+n%cols+11*(top+Math.floor(n/cols)),rock=stones.includes(i),can=live&&!meeting&&!rock&&distance(at,i)===1
 return <button key={i} aria-label={'Move to '+(i%11+1)+', '+(Math.floor(i/11)+1)} className={rock?'pine':h.lit.includes(i)?'lit':can?'path':''} disabled={!can||busy} onClick={()=>choose('walk',i,step)}>{rock?'🌲':lights.includes(i)?h.lit.includes(i)?'🏮':'🏯':i%7===1?'🌿':''}</button>
 })}
 {pos.map((cell,i)=>{
 const x=cell%11-left,y=Math.floor(cell/11)-top
 const fallen=!p.alive!.includes(s.ids[i])&&!ended&&frame<0
 if(x<0||y<0||x>=cols||y>=rows||fallen&&!h.fallen.includes(i)&&!(meeting&&h.reported===i))return null
 const group=stacks.find(list=>list.includes(i))
 if(group&&i!==(group.includes(me)?me:group[0]))return null
 return <div key={'actor'+i} className={'walker'+(i===me?' mine':'')+(fallen?' fallen':'')} style={{left:(x+.5)*100/cols+'%',top:(y+.5)*100/rows+'%',width:92/cols+'%',zIndex:i===me?30:i+1}}><Face n={people[i].face}/><b>{group?group.length+' here':people[i].name}</b></div>
 })}
 </div>
 {stacks.map(group=>{
 const cell=pos[group[0]]
 if(small&&(cell%11<left||cell%11>=left+cols||Math.floor(cell/11)<top||Math.floor(cell/11)>=top+rows))return null
 return <small key={cell}>{group.map(j=>people[j].name+(h.fallen.includes(j)?' (out)':'')).join(' · ')}</small>
 })}
 {meeting&&<div className="tableActions"><button onClick={()=>seek(frame<0?0:-1)}>{frame<0?'▶ Replay last moves':'■ Back to meeting'}</button>{host&&<button className="yellow" onClick={()=>go('phase',{index:step})}>{p.count?'Count votes':'Resume without vote'}</button>}</div>}
 {meeting&&live&&!p.chosen&&<b>Discuss what you saw. Vote out a Shadow.</b>}
 {meeting&&p.chosen&&<b>Vote locked in</b>}
 {((ended&&!self)||meeting&&live&&!p.chosen)&&<div className="suspects">{people.map((x,i)=>ended?<div key={i}><Face n={x.face}/>{x.name} · {p.roles?.[x.id]}</div>:i!==me&&p.alive!.includes(x.id)&&<button key={i} disabled={busy} onClick={()=>choose('ballot',i,step,x.id)}><Face n={x.face}/>{x.name}</button>)}</div>}
 {!meeting&&live&&<>
 <small>Tap a highlighted tile to move. {show&&shadow?'Get close to a Keeper to tag them.':'Open your role for special actions.'}</small>
 <div className="tableActions">
 {!shadow&&lights.includes(at)&&!h.lit.includes(at)&&<button disabled={busy} className="yellow" onClick={()=>choose('light',at,step)}>Light lantern</button>}
 {shadow&&show&&people.map((x,i)=>i!==me&&x.id!==p.partner&&nearby(i)&&p.alive!.includes(x.id)&&<button key={i} disabled={busy||delay>0} onClick={()=>choose('tag',i,step)}>Tag {x.name} {delay>0?delay+'s':''}</button>)}
 {h.fallen.filter(nearby).map(i=><button key={i} className="yellow" disabled={busy} onClick={()=>choose('report',i,step)}>Report {people[i].name}</button>)}
 </div></>}
 {self&&ended&&<b>Your role · {p.roles?.[self.id]}</b>}
 {self&&!live&&!ended&&<b>Out · Watch the action on TV</b>}
 </div>
}
