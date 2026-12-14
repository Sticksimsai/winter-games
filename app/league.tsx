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
 <td><b>{p.form.length?rank:"–"}</b></td><td><button disabled={!admin} onClick={()=>edit(p)} className="athlete"><Face n={p.face}/><span>{p.name}</span>{p.key&&<Smartphone/>}{rank===1&&p.score>0&&<Crown fill="#ffd038"/>}</button></td>
 <td>{p.form.length}</td>{['W','D','L'].map(v=><td key={v}>{p.form.filter(x=>x===v).length}</td>)}
 <td className="form"><div>{Array.from({length:5},(_,i)=>{const x=p.form.slice(-5)[i];return <i key={i} className={x||'blank'}>{x||'·'}</i>})}</div></td><td><strong key={p.score}>{p.score}</strong></td></tr>})}</tbody></table>
 {!players.length&&<div className="empty">Scan the QR code to join the league.</div>}
 <div className="legend">{pages>1&&<b>{page%pages+1} / {pages}</b>}<span><i className="W">W</i>Win · 3 pts</span><span><i className="D">D</i>Draw · 1 pt</span><span><i className="L">L</i>Loss · 0 pts</span></div></div>
}
export function Results({game,save}:{game:Game,save:(act:string,data:Record<string,unknown>)=>void}){
 const [round]=useState(game.round),[results,set]=useState<Record<string,Outcome>>({})
 return <><p>Round {round} · Leave anyone who sat out unselected.</p>
 <div className="picks">{game.players.map(p=><div key={p.id}><Face n={p.face}/><span>{p.name}</span>{(['W','D','L'] as const).map((v,i)=><button key={v} aria-pressed={results[p.id]===v} className={results[p.id]===v?v:''} onClick={()=>{const next={...results};if(next[p.id]===v)delete next[p.id];else next[p.id]=v;set(next)}}>{['Win','Draw','Loss'][i]}</button>)}</div>)}</div>
 <button className="yellow" disabled={!Object.keys(results).length} onClick={()=>save('record',{results,round})}><Check/>Save results</button></>
}
