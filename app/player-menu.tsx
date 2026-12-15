import {createContext,useContext,useEffect,useRef,useState,ReactNode} from 'react'
import {Face} from './art'
import {Game,Player,removalPlan} from './game'

const Access=createContext<{host:boolean,open:()=>void}|null>(null)
export function PlayerButton({compact=false}:{compact?:boolean}){
 const access=useContext(Access)
 if(!access)return null
 const label=access.host?'Manage players':'Switch player'
 return <button className="playerAccess" type="button" onClick={access.open} aria-label={label}>{compact?(access.host?'Players':'Switch'):label}</button>
}

export function PlayerMenu({children,g,self,host,go,notice}:{children:ReactNode,g:Game,self?:Player,host:boolean,notice:string,go:(act:string,data?:Record<string,unknown>)=>Promise<void>}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [visible,display]=useState(false)
 const [target,choose]=useState(''),[busy,lock]=useState(false)
 const active=(p:Player)=>!!g.session?.ids.includes(p.id)
 const list=g.players.filter(p=>host?p.key||active(p)||g.teams.flat().includes(p.id):!p.key)
 const player=list.find(p=>p.id===target)
 const plan=removalPlan(g,target)
 const close=()=>dialog.current?.close()
 useEffect(()=>{close();choose('')},[self?.id,host,g.epoch])
 useEffect(()=>{if(target&&!player)choose('')},[target,player])
 async function send(act:string,pid?:string){
 if(busy)return
 lock(true)
 try{await go(act,{pid})}finally{lock(false)}
 }
 const open=()=>{display(true);choose('');dialog.current?.showModal()}
 return <Access.Provider value={host||self?{open,host}:null}>{children}
 <dialog onClose={()=>display(false)} ref={dialog} className="playerMenu" aria-labelledby="playerTitle" onClick={e=>{if(e.target===e.currentTarget)close()}}>
 {visible&&<section>
 <div className="playerMenuTitle"><h2 id="playerTitle">{host?'Manage players':'Switch player'}</h2><button type="button" onClick={close}>Done</button></div>
 {host&&player?<><h3>Remove {player.name} from {active(player)?'the game':'the waiting room'}?</h3>
 <p>Their phone will return to player selection. Their league profile and points stay saved.</p>
 {plan==='restart'&&<p>This resets the current round for everyone and returns to the instructions with the remaining players.</p>}
 {plan==='lobby'&&<p>Too few players or teams will remain. This ends the round without scoring and returns everyone to setup.</p>}
 {plan==='continue'&&<p>The other players keep their progress. This player won’t score this round.</p>}
 <button disabled={busy} onClick={()=>choose('')}>Cancel</button> <button className="red" disabled={busy} onClick={()=>send('kick',target)}>Remove from game</button></>:<>
 <p>{host?'Remove a player to disconnect their phone and free their name. Deselecting only sits them out.':'Playing as '+self?.name+'. Choose another available player or return to the join screen.'}</p>
 {self&&active(self)&&<p>Your current seat stays in the round and can be picked up on another phone.</p>}
 {!list.length&&<p>{host?'No players have joined yet.':'All other names are taken.'}</p>}
 <div className="menuPlayers">{list.map(p=><button disabled={busy} key={p.id} onClick={()=>host?choose(p.id):send('switch',p.id)}>
 <Face n={p.face}/><span>{p.name}<small>{active(p)?p.key?'In game':'Open seat':host?'Waiting room':'Available'}</small></span><b>{host?'Remove':'Select'}</b></button>)}</div>
 {self&&<button className="yellow" disabled={busy} onClick={()=>send('leave')}>Back to player selection</button>}
 </>}
 {notice&&<p role="status">{notice}</p>}
 </section>}</dialog></Access.Provider>
}
