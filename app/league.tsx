import {useState,useEffect} from 'react'
import {Game,Outcome,Player} from './game'
import {Face} from './art'
import {Crown,Smartphone,Check} from 'lucide-react'
export function League({players,admin,edit,tv}:{tv:boolean,players:Player[],admin:boolean,edit:(p:Player)=>void}){
 const [page,setPage]=useState(0),pages=tv?Math.max(1,Math.ceil(players.length/6)):1
 useEffect(()=>{setPage(0);if(pages<=1)return;const timer=setInterval(()=>setPage(x=>(x+1)%pages),9000);return()=>clearInterval(timer)},[pages])
 const start=(page%pages)*6
 return <div className="league"><table><thead><tr><th>#</th><th>Player</th>{['Played','Wins','Draws','Losses'].map(s=><th key={s} title={s}>{s[0]}</th>)}<th className="form">Last 5</th><th>Pts</th></tr></thead>
 <tbody>{players.slice(start,tv?start+6:undefined).map(p=>{
 const rank=players.findIndex(x=>x.score===p.score)+1
 return <tr key={p.id} data-player={p.id} className={p.score?'place'+rank:''}>
 <td><b>{p.form.length||p.score?rank:"–"}</b></td><td><button disabled={!admin} onClick={()=>edit(p)} className="athlete"><Face n={p.face}/><span>{p.name}</span>{p.key&&<Smartphone/>}{rank===1&&p.score>0&&<Crown fill="#ffd038"/>}</button></td>
 <td>{p.openingPoints!==undefined&&!p.form.length?'–':p.form.length}</td>{['W','D','L'].map(v=><td key={v}>{p.openingPoints!==undefined&&!p.form.length?'–':p.form.filter(x=>x===v).length}</td>)}
 <td className="form"><div>{Array.from({length:5},(_,i)=>{const x=p.form.slice(-5)[i];return <i key={i} className={x||'blank'}>{x||'·'}</i>})}</div></td><td><strong key={p.score}>{p.score}</strong></td></tr>})}</tbody></table>
 {!players.length&&<div className="empty">Scan the QR code to join the league.</div>}
 <div className="legend">{players.some(p=>p.openingPoints!==undefined)&&<span>Points include restored totals. Match stats start from recovery.</span>}{pages>1&&<b>{page%pages+1} / {pages}</b>}<span><i className="W">W</i>Win · 3 pts</span><span><i className="D">D</i>Draw · 1 pt</span><span><i className="L">L</i>Loss · 0 pts</span></div></div>
}
export function Results({game,save}:{game:Game,save:(act:string,data:Record<string,unknown>)=>void}){
 const [round]=useState(game.round),[results,set]=useState<Record<string,Outcome>>({})
 const teams=!!game.names?.length
 const rows=teams?game.teams.map((ids,i)=>({ids,name:game.names![i],face:undefined})):game.players.filter(p=>!game.session||game.session.ids.includes(p.id)).map(p=>({ids:[p.id],name:p.name,face:p.face}))
 return <><p>Round {round} · {teams?'Each teammate gets the team result.':'Leave anyone who sat out unselected.'}</p>
 <div className="picks">{rows.map(({ids,name,face})=><div key={ids[0]}>{face!==undefined?<Face n={face}/>:<b>★</b>}<span>{name}</span>{(['W','D','L'] as const).map((v,i)=><button key={v} aria-pressed={results[ids[0]]===v} className={results[ids[0]]===v?v:''} onClick={()=>{
 const next={...results}
 for(const id of ids){if(results[ids[0]]===v)delete next[id];else next[id]=v}
 set(next)
 }}>{['Win','Draw','Loss'][i]}</button>)}</div>)}</div>
 <button className="yellow" disabled={!Object.keys(results).length||teams&&rows.some(r=>!results[r.ids[0]])} onClick={()=>save('record',{results,round})}><Check/>Save results</button></>
}

export function LiveTally({players,round}:{players:Player[],round:number}){
 const [limit,setLimit]=useState(5)
 return <section className="panel liveTally" aria-label="Live standings">
 <div className="tallyHead"><Crown fill="#ffd859"/><h2>Leaderboard</h2></div>
 <div className="tallyTabs">{[5,10].map(n=><button key={n} aria-pressed={limit===n} onClick={()=>setLimit(n)}>Top {n}</button>)}</div>
 <div className="tallyLine"><span>Round {round}</span><span>Pts</span></div>
 <ol aria-live="polite">{players.slice(0,limit).map(p=>{
 const rank=players.findIndex(x=>x.score===p.score)+1
 return <li key={p.id} data-player={p.id} className={rank===1&&p.score>0?'leading':''}>
 <b>{p.form.length||p.score?rank:'–'}</b><Face n={p.face}/><strong>{p.name}</strong><span key={p.score}>{p.score}</span>
 </li>
 })}</ol>
 {!players.length&&<p>Waiting for players</p>}
 </section>
}
