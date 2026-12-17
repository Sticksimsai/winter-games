import {useEffect,useState,useRef} from 'react'
import {Face} from './art'
import {Game,Player} from './game'
export const icons=['👏','🔥','❤️','😂','🎉','😱','🙈','👑']
const bulbs=['#ff5269','#ffdc55','#59f4cd','#70bdff','#ff8dd4']
export function Night(){
 return <div className="night" aria-hidden>
 <div className="flurry">{Array.from({length:46},(_,i)=><i key={i} style={{left:i*73%100+'%',width:2+i%5,animationDelay:-i*1.67+'s',animationDuration:10+i%9+'s'}}/>)}</div>
 <svg className="lights" width="100%" height="62"><defs><pattern id="strand" width="360" height="62" patternUnits="userSpaceOnUse"><path d="M0 0Q180 59 360 0" fill="none" stroke="#08102a" strokeWidth="4"/>
 {bulbs.map((c,i)=><g key={i} transform={'translate('+(i*72+36)+' '+(29.5-4.72*(i-2)**2)+') rotate('+(2-i)*10+')'}><rect x="-5" y="-2" width="10" height="10" rx="2" fill="#111634"/><ellipse cy="14" rx="6" ry="9" fill={c} style={{filter:'drop-shadow(0px 2px 5px '+c+')',animationDelay:-i*.6+'s'}}/><ellipse cy="12" cx="-2" rx="1.5" ry="3" fill="#fff9"/></g>)}</pattern></defs><rect width="100%" height="62" fill="url(#strand)"/></svg>
 </div>
}
export function Confetti(){
 return <div className="confetti" aria-hidden>{Array.from({length:85},(_,i)=><i key={i} style={{background:bulbs[i%5],left:i*47%100+'%',animationDelay:i%13*.07+'s',animationDuration:1.7+i%8*.25+'s'}}/>)}</div>
}
export function Reactions({items}:{items:Game['cheers']}){
 const seen=useRef(new Set<string>()),[list,update]=useState<Game['cheers']>([])
 useEffect(()=>{const fresh=(items||[]).filter(x=>!seen.current.has(x.id)&&Math.abs(Date.now()-x.at)<6000)
 if(!fresh.length)return
 fresh.forEach(x=>seen.current.add(x.id));update(l=>[...l,...fresh].slice(-6))
 setTimeout(()=>update(l=>l.filter(x=>!fresh.includes(x))),3000)
 },[items])
 return <div className="reactions">{list.map(x=><div key={x.id} style={{left:10+x.id.charCodeAt(0)*17%61+'%'}}><Face n={x.face}/>{x.name} {icons[x.icon]}</div>)}</div>
}
export function Meter({player,max}:{player:Player,max:number}){
 const prev=useRef(player.score),[delta,change]=useState(0)
 useEffect(()=>{const d=player.score-prev.current;prev.current=player.score
 if(d){change(d);const t=setTimeout(()=>change(0),900);return()=>clearTimeout(t)}
 },[player.score])
 return <div className="meter"><div style={{width:Math.max(0,100*player.score/Math.max(1,max))+'%',background:['#ffbb28','#3ec8b0','#fe7897','#9b85fa','#55abff','#ff975c'][player.face%6]}}/>{!!delta&&<b key={player.score}>{delta>0?'+':''}{delta}</b>}</div>
}
