import {Clue} from './clue'
import {useEffect,useState} from 'react'
import type {ReactNode} from 'react'
import type {PlayKind} from './game'

// Animated "how to play" previews. Each game has two short scenes, one per
// instruction line. A scene is a pure function of its progress u (0 to 1).
const LEN=5
const ink='#111c48',cream='#fff9eb',gold='#ffda4a',mint='#60ebce',red='#f5475b',sky='#77dcff',pink='#ff9fbb',green='#22c58b'
type Pt=[number,number]
type Scene=(u:number)=>ReactNode
type Kids={children?:ReactNode}

const cl=(x:number)=>Math.max(0,Math.min(1,x))
const r=(u:number,a:number,b:number)=>cl((u-a)/(b-a))
const ez=(x:number)=>x*x*(3-2*x)
const mx=(a:number,b:number,x:number)=>a+(b-a)*x
const pop=(p:number)=>p<=0?0:ez(cl(p))*(1+.28*Math.sin(Math.PI*cl(p)))
const line=(pts:Pt[])=>pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')
const at=(x:number,y:number,s=1,rot=0)=>`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`
function along(pts:Pt[],p:number){
 const lens=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]))
 let d=cl(p)*lens.reduce((a,b)=>a+b,0)
 const done:Pt[]=[pts[0]]
 for(let i=0;i<lens.length;i++){
  if(d<=lens[i]){
   const k=lens[i]?d/lens[i]:0,end:Pt=[mx(pts[i][0],pts[i+1][0],k),mx(pts[i][1],pts[i+1][1],k)]
   done.push(end)
   return {end,done}
  }
  d-=lens[i];done.push(pts[i+1])
 }
 return {end:pts[pts.length-1],done}
}

function T({x=0,y=0,s=12,f='#fff',a='middle',o=1,children}:Kids&{x?:number,y?:number,s?:number,f?:string,a?:'start'|'middle'|'end',o?:number}){
 return <text x={x} y={y} fontSize={s} fill={f} textAnchor={a} opacity={o} fontFamily="Fred,sans-serif">{children}</text>
}
// mood: 0 smile, 1 sad, 2 asleep, 3 talking
function Head({x,y,c=gold,s=1,mood=0,rot=0,o=1}:{x:number,y:number,c?:string,s?:number,mood?:number,rot?:number,o?:number}){
 return <g transform={at(x,y,s,rot)} opacity={o}>
  <circle r="13" fill={c} stroke={ink} strokeWidth="2.5"/>
  {mood===2?<path d="M-8-2h5M3-2h5" stroke={ink} strokeWidth="2.2" strokeLinecap="round"/>:<g fill={ink}><ellipse cx="-4.5" cy="-2" rx="1.8" ry="2.6"/><ellipse cx="4.5" cy="-2" rx="1.8" ry="2.6"/></g>}
  <path d={mood===1?'M-4 7q4-4 8 0':mood===3?'M-3.5 3.5h7q-3.5 7-7 0Z':mood===2?'M-2 6h4':'M-4.5 4q4.5 4.5 9 0'} fill={mood===3?red:'none'} stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
 </g>
}
function Phone({x,y,w=62,h=110,bg=cream,rot=0,children}:Kids&{x:number,y:number,w?:number,h?:number,bg?:string,rot?:number}){
 return <g transform={at(x,y,1,rot)}>
  <rect width={w} height={h} rx="10" fill="#0a1030" stroke="#8fa4ff" strokeWidth="1.5"/>
  <rect x="4" y="7" width={w-8} height={h-14} rx="6" fill={bg}/>
  <g transform="translate(4 7)">{children}</g>
 </g>
}
// One finger press: p runs 0 to 1
function Tap({x,y,p}:{x:number,y:number,p:number}){
 if(p<=0||p>=1)return null
 const down=Math.sin(Math.PI*cl(p*1.6))
 return <g transform={at(x,y)}>
  <circle r={4+15*p} fill="none" stroke="#fff" strokeWidth="3" opacity={(1-p)*.95}/>
  <circle r={4+15*p} fill="none" stroke={ink} strokeWidth="1" opacity={(1-p)*.5}/>
  <rect x="-5" y="0" width="10" height="26" rx="5" fill="#ffd7b0" stroke={ink} strokeWidth="1.8" transform={`translate(${(5-5*down).toFixed(2)} ${(7-7*down).toFixed(2)}) rotate(-28)`}/>
 </g>
}
function Btn({x,y,w,h,c=gold,label,s=11,down=0,fc=ink,o=1}:{x:number,y:number,w:number,h:number,c?:string,label?:string,s?:number,down?:number,fc?:string,o?:number}){
 const rx=Math.min(h/2,9),d=3*cl(down)
 return <g transform={at(x,y)} opacity={o}>
  <rect y="3" width={w} height={h} rx={rx} fill={ink}/>
  <g transform={`translate(0 ${d.toFixed(2)})`}><rect width={w} height={h} rx={rx} fill={c} stroke={ink} strokeWidth="1.6"/>{label&&<T x={w/2} y={h/2+s*.36} s={s} f={fc}>{label}</T>}</g>
 </g>
}
function Mark({x,y,ok=true,p=1}:{x:number,y:number,ok?:boolean,p?:number}){
 if(p<=0)return null
 return <g transform={at(x,y,pop(p))}>
  <circle r="10" fill={ok?green:red} stroke={ink} strokeWidth="2"/>
  <path d={ok?'M-5 0l3.4 3.8 6.6-7.6':'M-3.8-3.8l7.6 7.6m0-7.6l-7.6 7.6'} fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
 </g>
}
function Say({x,y,w,text,p=1,c=cream,s=10.5}:{x:number,y:number,w:number,text:string,p?:number,c?:string,s?:number}){
 if(p<=0)return null
 return <g transform={at(x,y+20,pop(p))}>
  <path d="M-5-4l5 9 5-9Z" fill={c} stroke={ink} strokeWidth="1.6" strokeLinejoin="round"/>
  <rect x={-w/2} y="-22" width={w} height="19" rx="9.5" fill={c} stroke={ink} strokeWidth="1.6"/>
  <rect x="-3.6" y="-5.5" width="7.2" height="3" fill={c}/>
  <T y={-8.6} s={s} f={ink}>{text}</T>
 </g>
}
function Burst({x,y,p,c=gold,n=8,size=20}:{x:number,y:number,p:number,c?:string,n?:number,size?:number}){
 if(p<=0||p>=1)return null
 return <g transform={at(x,y)} opacity={1-p} stroke={c} strokeWidth="3" strokeLinecap="round">
  {Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,a0=size*(.45+.7*p),a1=size*(.75+p);return <path key={i} d={`M${(Math.cos(a)*a0).toFixed(1)} ${(Math.sin(a)*a0).toFixed(1)}L${(Math.cos(a)*a1).toFixed(1)} ${(Math.sin(a)*a1).toFixed(1)}`}/>})}
 </g>
}
function Question({x,y,w,h,lines=['','']}:{x:number,y:number,w:number,h:number,lines?:string[]}){
 return <g transform={at(x,y)}>
  <rect y="3" width={w} height={h} rx="10" fill={ink}/>
  <rect width={w} height={h} rx="10" fill={cream} stroke={ink} strokeWidth="1.6"/>
  <circle cx="19" cy={h/2} r="11" fill={gold} stroke={ink} strokeWidth="1.6"/><T x={19} y={h/2+5} s={14} f={ink}>?</T>
  {lines.map((t,i)=>t?<T key={i} x={38} y={h/2+4+(i-(lines.length-1)/2)*14} s={11.5} f={ink} a="start">{t}</T>:<rect key={i} x="38" y={h/2-7+i*9} width={(w-52)*(i?.62:1)} height="5" rx="2.5" fill="#c9cfe6"/>)}
 </g>
}

// Skyline Scramble
const lap:Pt[]=[[34,142],[286,142],[286,107],[34,107],[34,72],[286,72],[286,37],[54,37]]
const circuit:Scene[]=[u=>{
 const p=ez(r(u,.04,.94))
 const racers:[number,string][]=[[.72,pink],[.87,sky],[1,gold]]
 return <>
  <polyline points={line(lap)} fill="none" stroke="#0b1238" strokeWidth="25" strokeLinecap="round" strokeLinejoin="round"/>
  <polyline points={line(lap)} fill="none" stroke="#3a4bb0" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"/>
  <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
   {[142,107,72,37].flatMap((y,row)=>[100,160,220].map(x=><path key={y+'-'+x} transform={at(x+(u*24%12),y,row%2?-1:1)} d="M-3-5l5 5-5 5" opacity={row%2?.55:.55}/>))}
  </g>
  <g transform="translate(30 37)"><path d="M0 10V-22" stroke="#fff" strokeWidth="3" strokeLinecap="round"/><path d={`M1-22q9 ${(3*Math.sin(u*30)).toFixed(1)} 20 0v13q-11 ${(3*Math.sin(u*30)).toFixed(1)}-20 0Z`} fill={gold} stroke={ink} strokeWidth="1.6"/></g>
  {racers.map(([k,c],i)=>{const {end}=along(lap,p*k);return <g key={i} transform={at(end[0],end[1]+1.5*Math.sin(u*60+i))}><circle r="9" fill={c} stroke={ink} strokeWidth="2.2"/><T y={4} s={11} f={ink}>{3-i}</T></g>})}
 </>
},u=>{
 const off=400*u+170*ez(r(u,.55,.82)),X=84,G=112
 const sx=(w:number)=>w-off+X
 const jp=r(off,150-52,150+52),jy=Math.sin(Math.PI*jp)*38
 const fast=Math.sin(Math.PI*r(u,.6,.92)),step=Math.sin(off/7)
 return <>
  <rect y={G} width="320" height="60" fill="#232f7c"/>
  <path d={`M0 ${G}H320`} stroke="#8fa4ff" strokeWidth="3"/>
  <path d={`M-40 ${G+9}H360`} stroke="#fff" strokeOpacity=".25" strokeWidth="3" strokeDasharray="16 22" strokeDashoffset={off}/>
  <g transform={at(sx(150),G)}><rect x="-4" y="-26" width="8" height="26" rx="3" fill={pink} stroke={ink} strokeWidth="1.8"/><rect x="-15" y="-30" width="30" height="8" rx="4" fill="#ff6fa0" stroke={ink} strokeWidth="1.8"/></g>
  <g transform={at(sx(300),G)}><path d="M0 0h70l-6-9h-70Z" fill={gold} stroke={ink} strokeWidth="1.8"/><path d="M12-2l5-3-5-3M30-2l5-3-5-3M48-2l5-3-5-3" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" transform="translate(-4 1)"/></g>
  <g transform={at(sx(585),G)}><path d="M0 0V-62" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/><path d="M1.5-62h30v20h-30Z" fill="#fff" stroke={ink} strokeWidth="1.6"/><path d="M1.5-62h10v10h-10ZM21.5-62h10v10h-10ZM11.5-52h10v10h-10Z" fill={ink}/></g>
  {fast>0&&<g stroke={gold} strokeWidth="3" strokeLinecap="round" opacity={fast}>{[0,1,2].map(i=><path key={i} d={`M${X-26-i*9-(off*3%14)} ${G-14-i*13}h-${16+i*5}`}/>)}</g>}
  <g transform={at(X,G-jy,1,8+10*fast)}>
   <path d={`M0-20L${(-9*step).toFixed(1)} 0M0-20L${(9*step).toFixed(1)} 0`} stroke={ink} strokeWidth="5" strokeLinecap="round"/>
   <path d={`M0-20L${(-9*step).toFixed(1)} 0M0-20L${(9*step).toFixed(1)} 0`} stroke={sky} strokeWidth="2.4" strokeLinecap="round"/>
   <rect x="-7" y="-40" width="14" height="22" rx="6" fill={sky} stroke={ink} strokeWidth="2"/>
   <Head x={0} y={-49} s={.82}/>
  </g>
  <Btn x={176} y={132} w={60} h={24} c="#fff" label="JUMP" s={11} down={Math.sin(Math.PI*r(jp,0,.5))*+(jp>0&&jp<.5)}/>
  <Btn x={246} y={132} w={60} h={24} label="DASH" s={11} down={Math.sin(Math.PI*r(u,.56,.66))}/>
  <Tap x={206} y={146} p={r(jp,.001,.5)*+(jp<.5)}/>
  <Tap x={276} y={146} p={r(u,.52,.7)}/>
 </>
}]

// Tug of War
function Tug({x,l,rr,u,won=0}:{x:number,l:number,rr:number,u:number,won?:number}){
 const j=1.8*Math.sin(u*90),s=x+j
 return <>
  <path d="M0 122H320" stroke="#8fa4ff" strokeOpacity=".5" strokeWidth="3"/>
  <path d="M118 62V132M202 62V132" stroke={cream} strokeOpacity=".7" strokeWidth="2.5" strokeDasharray="5 5"/>
  <path d="M160 70V126" stroke="#fff" strokeOpacity=".25" strokeWidth="2"/>
  <path d={`M${62+s} 96H${258+s}`} stroke={ink} strokeWidth="8" strokeLinecap="round"/>
  <path d={`M${62+s} 96H${258+s}`} stroke="#e8c79b" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="7 3"/>
  <path d={`M${160+s} 96v22l-7-5-7 5V96Z`} transform="translate(7 0)" fill={red} stroke={ink} strokeWidth="1.8" strokeLinejoin="round"/>
  {[72,102].map((hx,i)=><Head key={i} x={hx+s} y={86-(won?6*Math.abs(Math.sin(u*40+i)):0)} c={sky} rot={-14} mood={0}/>)}
  {[218,248].map((hx,i)=><Head key={i} x={hx+s} y={86} c={pink} rot={14} mood={won?1:0}/>)}
  <g transform="translate(160 30)"><rect x="-72" y="-17" width="144" height="26" rx="13" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/><T x={-40} y={2} s={15} f={sky}>{l}</T><T y={1} s={9} f="#c8d3ff">TAPS</T><T x={40} y={2} s={15} f={pink}>{rr}</T></g>
  <Mark x={87+s} y={58} p={won}/>
 </>
}
const bash:Scene[]=[u=><>
  <Tug x={0} l={Math.floor(u*31)} rr={Math.floor(u*29)} u={u}/>
  <Btn x={126} y={136} w={68} h={24} c={red} fc="#fff" label="PULL" down={Math.sin(Math.PI*(u*9%1))}/>
  <Tap x={174} y={150} p={u*9%1}/>
 </>,u=><>
  <Tug x={-42*ez(r(u,.08,.76))} l={31+Math.floor(r(u,0,.78)*47)} rr={29+Math.floor(r(u,0,.78)*17)} u={u} won={r(u,.78,.9)}/>
  <Btn x={126} y={136} w={68} h={24} c={red} fc="#fff" label="PULL" down={u<.78?Math.sin(Math.PI*(u*9%1)):0}/>
  <Tap x={174} y={150} p={u<.78?u*9%1:0}/>
 </>]

// Shape Rush
function Lanes({v,streak=0,win=0}:{v:number[],streak?:number,win?:number}){
 return <>{v.map((n,i)=>{const y=38+i*40,c=[gold,sky,pink][i];return <g key={i}>
   <Head x={150} y={y} c={c} s={.85}/>
   <rect x="168" y={y-8} width="112" height="16" rx="8" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/>
   <rect x="170" y={y-6} width={Math.max(12,108*n/100)} height="12" rx="6" fill={c}/>
   <T x={298} y={y+4.5} s={12}>{Math.floor(n)}</T>
  </g>})}
  {streak>0&&<g transform={at(226,17,pop(streak))}><rect x="-38" y="-10" width="76" height="17" rx="8.5" fill="#ff8a3d" stroke={ink} strokeWidth="1.6"/><T y={3} s={10} f={ink}>STREAK ×3</T></g>}
  <Mark x={298} y={17} p={win}/>
 </>
}
function Tapper({u,n,rate}:{u:number,n:number,rate:number}){
 const p=u*rate*.4%1,k=Math.floor(u*rate*.4)%4
 return <><Phone x={28} y={16} w={84} h={138}>
 <T x={38} y={30} s={21} f={ink}>{['★','♥','◆','⚡'][k]}</T>
 {['★','♥','◆','⚡'].map((v,i)=><g key={i} transform={at(20+i%2*36,55+Math.floor(i/2)*36)}>
 <rect x="-16" y="-16" width="32" height="32" rx="7" fill={[gold,red,sky,pink][i]}/><T y={6} x={0} s={17}>{v}</T></g>)}
 <T x={38} y={121} s={12} f={ink}>{Math.floor(n)}</T>
 </Phone><Tap x={52+k%2*36} y={75+Math.floor(k/2)*36} p={p}/></>
}
const race:Scene[]=[u=><>
  <Tapper u={u} n={u*46} rate={10}/><Lanes v={[u*46,u*38,u*31]}/>
 </>,u=>{
  const k=r(u,0,.8)
  return <><Tapper u={u} n={46+54*k} rate={u<.8?12:0}/><Lanes v={[46+54*k,38+40*k,31+33*k]} streak={r(u,.08,.2)*(u<.8?1:0)} win={r(u,.8,.92)}/><Burst x={298} y={38} p={r(u,.8,1)}/></>
 }]

// Mini Golf
const tee:Pt=[58,122],cup:Pt=[262,50]
function Green({strokes,children}:Kids&{strokes:number}){
 return <>
  <rect x="12" y="12" width="296" height="146" rx="24" fill="#0f6a45" stroke={ink} strokeWidth="2"/>
  <rect x="18" y="18" width="284" height="134" rx="19" fill="#31b877"/>
  <path d="M18 70q70-34 140 0t144-6V40q-80-30-150 0T18 44Z" fill="#fff" opacity=".08"/>
  <rect x="140" y="112" width="14" height="40" rx="5" fill="#0f6a45"/>
  <ellipse cx={cup[0]} cy={cup[1]} rx="9" ry="6.5" fill="#0b3a27"/>
  <path d={`M${cup[0]} ${cup[1]}V${cup[1]-30}`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
  <path d={`M${cup[0]+1} ${cup[1]-30}l16 6-16 6Z`} fill={red} stroke={ink} strokeWidth="1.5" strokeLinejoin="round"/>
  {[0,1,2,3,4].map(i=><circle key={i} cx={34+i*13} cy="32" r="4.5" fill={i<strokes?'#fff':'none'} stroke="#fff" strokeWidth="1.8"/>)}
  {children}
 </>
}
const golf:Scene[]=[u=>{
  const path=along([tee,[cup[0]-12,cup[1]+4.4]],r(u,.28,.5)),power=r(u,.5,.76)*.78
  return <Green strokes={1}>
   {u>.28&&<polyline points={line(path.done)} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round"/>}
   {u>.2&&<g transform={at(cup[0]-12,cup[1]+4.4,pop(r(u,.2,.3)))} fill="none" stroke={gold} strokeWidth="2.2"><circle r="8"/><path d="M-12 0h8M4 0h8M0-12v8M0 4v8"/></g>}
   <circle cx={tee[0]} cy={tee[1]} r="5.5" fill="#fff" stroke={ink} strokeWidth="1.6"/>
   <g transform="translate(26 132)"><rect width="96" height="14" rx="7" fill="#0b3a27" stroke={ink} strokeWidth="1.5"/><rect x="2" y="2" width={Math.max(0,92*power)} height="10" rx="5" fill={power>.6?'#ff8a3d':gold}/><T x={104} y={11} s={10} a="start">POWER</T></g>
   <Btn x={236} y={126} w={58} h={22} label="Putt" down={Math.sin(Math.PI*r(u,.84,.96))}/>
   <Tap x={cup[0]-12} y={cup[1]+5} p={r(u,.06,.3)}/><Tap x={26+92*power} y={140} p={r(u,.5,.78)}/><Tap x={270} y={140} p={r(u,.8,.99)}/>
  </Green>
 },u=>{
  const k=r(u,.06,.6),p=1-(1-k)*(1-k),b=along([tee,cup],p).end,sink=r(u,.6,.68)
  return <Green strokes={u>.06?2:1}>
   <polyline points={line([tee,b])} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round"/>
   <circle cx={b[0]} cy={b[1]+2*sink} r={5.5*(1-sink)} fill="#fff" stroke={ink} strokeWidth="1.6"/>
   <Burst x={cup[0]} y={cup[1]} p={r(u,.64,.9)} c="#fff" size={18}/>
   {u>.68&&<g transform={at(196,104,pop(r(u,.68,.8)))}><rect x="-52" y="-15" width="104" height="26" rx="13" fill={gold} stroke={ink} strokeWidth="1.8"/><T y={3.5} s={13} f={ink}>Sunk in 2!</T></g>}
   <Mark x={262} y={104} p={r(u,.76,.88)}/>
  </Green>
 }]

// Imposter
const imposter:Scene[]=[u=><>{[0,1,2,3].map(i=>{
   const p=r(u,.08+i*.16,.26+i*.16),w=Math.abs(Math.cos(Math.PI*p)),bad=i===2,front=p>.5
   return <g key={i} transform={`translate(${51+i*73} 82) scale(${Math.max(.02,w).toFixed(3)} 1)`}>
    <rect x="-31" y="-49" width="62" height="104" rx="10" fill={ink}/>
    <rect x="-31" y="-52" width="62" height="104" rx="10" fill={front?bad?red:cream:'#3a4bb0'} stroke={ink} strokeWidth="2"/>
    {!front?<T y={12} s={34} f="#8fa4ff">?</T>:bad?<><T y={-8} s={26}>?!</T><T y={14} s={10.5}>IMPOSTER</T><T y={30} s={8.5} f="#ffd9de">no word</T></>:<>
     <path d="M0-34l17 30q-17 8-34 0Z" fill={gold} stroke={ink} strokeWidth="1.8" strokeLinejoin="round"/><circle cx="-3" cy="-14" r="3" fill={red}/><circle cx="5" cy="-8" r="2.6" fill={red}/>
     <T y={18} s={14} f={ink}>PIZZA</T><T y={32} s={8.5} f="#6b7699">secret word</T></>}
   </g>})}
  </>,u=>{
  const hx=(i:number)=>52+i*72,caught=r(u,.86,.96)
  return <>
   {['cheesy','round','um… hot?','oven'].map((t,i)=><Say key={i} x={hx(i)} y={62} w={64} text={t} p={u<.6?r(u,.04+i*.12,.14+i*.12):1-r(u,.6,.66)} c={cream}/>)}
   {u>.6&&<circle cx={hx(2)} cy="118" r={18+3*Math.sin(u*50)} fill="none" stroke={red} strokeWidth="3" opacity={r(u,.6,.7)}/>}
   {[0,1,2,3].map(i=><Head key={i} x={hx(i)} y={118} s={1.15} c={i===2?caught?red:pink:[gold,sky,pink,mint][i]} mood={i===2?caught?1:u<.6?3:0:0}/>)}
   {[0,1,3].map((i,k)=>{const p=ez(r(u,.62+k*.06,.76+k*.06));return p>0&&<g key={i} transform={at(mx(hx(i),hx(2)-16+k*16,p),mx(96,84-18*Math.sin(Math.PI*p),p))}><rect x="-8" y="-6" width="16" height="12" rx="3" fill={gold} stroke={ink} strokeWidth="1.5"/><path d="M-3.5 0l2.4 2.6 4.6-5.2" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round"/></g>})}
   {caught>0&&<g transform={at(160,36,pop(caught),-5)}><rect x="-58" y="-17" width="116" height="28" rx="8" fill={red} stroke="#fff" strokeWidth="2.5"/><T y={4} s={16}>CAUGHT!</T></g>}
  </>
 }]

// Mafia
const seat=(i:number):Pt=>[48+i*56,116-14*Math.sin(Math.PI*i/4)]
const Hat=({x,y}:{x:number,y:number})=><g transform={at(x,y-13)}><ellipse rx="17" ry="4" fill="#0a0d24" stroke={ink} strokeWidth="1.5"/><path d="M-10-1q0-13 10-13t10 13Z" fill="#0a0d24" stroke={ink} strokeWidth="1.5"/><path d="M-10-3h20" stroke={red} strokeWidth="2.5"/></g>
const mafia:Scene[]=[u=>{
  const m=seat(1),v=seat(3),d=seat(4),aim=ez(r(u,.2,.46)),saved=r(u,.62,.78),miss=r(u,.8,.96)
  return <>
   <rect width="320" height="170" fill="#060a24" opacity=".55"/>
   <circle cx="276" cy="32" r="16" fill="#fff3c4"/><circle cx="270" cy="28" r="3.5" fill="#e8d896"/><circle cx="281" cy="38" r="2.5" fill="#e8d896"/>
   {[[40,22],[92,40],[150,18],[206,34],[120,60],[236,62]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={1.4+.6*Math.sin(u*40+i*2)} fill="#fff"/>)}
   {[0,1,2,3,4].map(i=>{const [x,y]=seat(i),up=(i===1&&u>.1)||(i===4&&u>.5);return <g key={i}><Head x={x} y={y} s={1.15} c={[gold,'#b9a4ff',sky,pink,mint][i]} mood={up?0:2}/>{!up&&<T x={x+17} y={y-14-3*Math.sin(u*14+i)} s={10} f="#c8d3ff">z</T>}</g>})}
   {u>.1&&<Hat x={m[0]} y={m[1]-1}/>}
   {u>.5&&<g transform={at(d[0],d[1]-28,pop(r(u,.5,.6)))}><circle r="9" fill="#fff" stroke={ink} strokeWidth="1.8"/><path d="M-5 0h10M0-5v10" stroke={green} strokeWidth="3.4" strokeLinecap="round"/></g>}
   {saved>0&&<path transform={at(v[0],v[1],pop(saved)*1.2)} d="M0-22q10 6 19 5q1 24-19 36q-20-12-19-36q9 1 19-5Z" fill={mint} fillOpacity=".5" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round"/>}
   {u>.18&&miss<1&&<g transform={at(mx(m[0],v[0],aim)+miss*26*Math.sin(miss*9),mx(m[1],v[1],aim)-miss*40,1+.08*Math.sin(u*60))} opacity={1-miss} fill="none" stroke={red} strokeWidth="3"><circle r="17"/><path d="M-24 0h13M11 0h13M0-24v13M0 11v13"/></g>}
  </>
 },u=>{
  const m=seat(1),out=r(u,.6,.72),gone=ez(r(u,.8,.98))
  return <>
   <rect width="320" height="170" fill="#62a8ff" opacity=".42"/>
   <g transform={at(42,32,1,u*120)}><g stroke={gold} strokeWidth="3" strokeLinecap="round">{Array.from({length:8},(_,i)=><path key={i} d="M0-19V-25" transform={`rotate(${i*45})`}/>)}</g><circle r="14" fill={gold} stroke={ink} strokeWidth="1.8"/></g>
   {[0,1,2,3,4].map(i=>{const [x,y]=seat(i),bad=i===1;return <g key={i} transform={bad?`translate(0 ${(gone*70).toFixed(1)})`:undefined} opacity={bad?1-gone:1}>
    <Head x={x} y={y} s={1.15} c={bad&&out>0?red:[gold,'#b9a4ff',sky,pink,mint][i]} mood={bad?out>0?1:0:0} rot={bad?gone*40:0}/>{bad&&out>0&&<Hat x={x} y={y-1}/>}</g>})}
   {[[1,.14],[2,.24],[1,.34],[1,.46]].map(([i,t],k)=>{const [x,y]=seat(i),n=[0,0,1,2][k],p=r(u,t,t+.1);return p>0&&gone<.2&&<g key={k} transform={at(x-(i===1?13:0)+n*13,y-30-(1-ez(p))*26,pop(p))}><rect x="-6" y="-7" width="12" height="14" rx="3" fill={gold} stroke={ink} strokeWidth="1.5"/><path d="M-3 0l2 2.4 4-4.8" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round"/></g>})}
   {out>0&&<g transform={at(188,40,pop(r(u,.66,.78)),-4)}><rect x="-70" y="-17" width="140" height="28" rx="14" fill={green} stroke={ink} strokeWidth="2"/><T y={4.5} s={14.5}>Mafia caught!</T></g>}
  </>
 }]

// Buzzer
const buzz:Scene[]=[u=>{
  const hit=u>.6,p=r(u,.48,.7)
  return <>
   <Question x={78} y={10} w={164} h={40} lines={['','']}/>
   {[0,1,2].map(i=><path key={i} d={`M${252+i*7} ${22-i*4}q${5+i*2} ${8+i*4} 0 ${16+i*8}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity={.25+.75*Math.max(0,Math.sin(u*26-i*.9))}/>)}
   {[0,1,2].map(i=>{const me=i===1,on=me&&hit,dx=on?1.5*Math.sin(u*130)*(1-r(u,.6,.8)):0;return <Phone key={i} x={42+i*88+dx} y={62} w={60} h={98}>
    <circle cx="26" cy="46" r="20" fill={on?'#b98a00':hit?'#6b7699':'#9e1b38'} stroke={ink} strokeWidth="1.6"/>
    <circle cx="26" cy={me?42+4*Math.sin(Math.PI*r(u,.5,.62)):42} r="20" fill={on?gold:hit?'#aab1cc':red} stroke={ink} strokeWidth="1.6"/>
    <T x={26} y={me?46+4*Math.sin(Math.PI*r(u,.5,.62)):46} s={10} f={on?ink:'#fff'}>BUZZ</T>
   </Phone>})}
   <Burst x={160} y={111} p={r(u,.6,.86)} size={42} n={10}/>
   <Tap x={170} y={118} p={p}/>
  </>
 },u=>{
  const hx=[70,160,250],second=u>.5,a=second?2:1
  return <>
   <ellipse cx={hx[a]} cy="140" rx="30" ry="7" fill={gold} opacity=".35"/>
   <path d={`M${hx[a]-22} 142L${hx[a]-9} 4h18L${hx[a]+22} 142Z`} fill={gold} opacity=".13"/>
   {hx.map((x,i)=><Head key={i} x={x} y={120-(i===2&&u>.8?7*Math.abs(Math.sin(u*40)):0)} s={1.3} c={[sky,gold,mint][i]} mood={i===a?u>.8||(!second&&u>.3)?i===1?1:0:3:i===1&&second?1:0}/>)}
   <Say x={160} y={62} w={62} text="Rome?" p={second?1-r(u,.5,.56):r(u,.08,.18)}/>
   <Mark x={200} y={70} ok={false} p={second?1-r(u,.5,.56):r(u,.28,.38)}/>
   {u>.42&&u<.72&&<path d="M186 112q22-22 40-4m-9-3l9 3 1-9" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" opacity={r(u,.42,.5)*(1-r(u,.64,.72))}/>}
   <Say x={250} y={62} w={62} text="Paris!" p={r(u,.6,.7)}/>
   <Mark x={290} y={70} p={r(u,.78,.88)}/>
   <Burst x={250} y={120} p={r(u,.8,1)} size={24}/>
  </>
 }]

// Type your answer
function Typer({word,k,sent=0,down=0}:{word:string,k:number,sent?:number,down?:number}){
 return <Phone x={200} y={10} w={96} h={150}>
  <rect x="7" y="10" width="74" height="24" rx="7" fill={sent?'#e3e7f5':'#fff'} stroke={ink} strokeWidth="1.6"/>
  <T x={14} y={27} s={14} f={ink} a="start">{word}{!sent&&k%2?'|':''}</T>
  <Btn x={7} y={41} w={74} h={19} c={sent?'#c9cfe6':mint} label={sent?'Sent ✓':'Send'} s={10} down={down}/>
  {Array.from({length:21},(_,i)=><rect key={i} x={7+i%7*10.8} y={76+Math.floor(i/7)*17} width="9" height="14" rx="3" fill={!sent&&i===(k*5+3)%21?gold:'#d7dcee'} stroke={ink} strokeWidth=".8" opacity={sent?.45:1}/>)}
 </Phone>
}
const text:Scene[]=[u=>{
  const n=Math.floor(r(u,.16,.8)*5.99)
  return <>
   <Question x={16} y={34} w={164} h={52} lines={['Capital of','France?']}/>
   <g transform="translate(98 122)"><rect x="-40" y="-13" width="80" height="24" rx="12" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/><T y={3.5} s={12}>{30-Math.floor(u*5)}s left</T></g>
   <Typer word={'PARIS'.slice(0,n)} k={u>.16&&u<.8?Math.floor(u*24):0}/>
   <Tap x={236+((Math.floor(r(u,.16,.8)*6)*29)%60)} y={112+((Math.floor(r(u,.16,.8)*6)*17)%34)} p={u>.16&&u<.8?r(u,.16,.8)*6%1:0}/>
  </>
 },u=>{
  const sent=u>.2?1:0,k=r(u,.26,.68),judged=r(u,.72,.84)
  return <>
   <Typer word="PARIS" k={0} sent={sent} down={Math.sin(Math.PI*r(u,.1,.26))}/>
   <Tap x={262} y={70} p={r(u,.06,.28)}/>
   {judged<=0?<g transform="translate(98 84)">
    <circle r="38" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/>
    <circle r="30" fill="none" stroke="#2c3a8a" strokeWidth="7"/>
    <circle r="30" fill="none" stroke={k>.7?red:gold} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(188.5*(1-k)).toFixed(1)} 189`} transform="rotate(-90)"/>
    <T y={8} s={24}>{Math.ceil(5*(1-k))}</T>
   </g>:<g transform={at(98,84,pop(judged))}>
    <rect x="-70" y="-33" width="140" height="66" rx="14" fill={cream} stroke={ink} strokeWidth="2"/>
    <T y={-13} s={9.5} f="#6b7699">HOST CHECKS</T><T x={-12} y={14} s={22} f={ink}>PARIS</T>
   </g>}
   <Mark x={148} y={92} p={r(u,.82,.92)}/>
  </>
 }]

// A B C D
const hues=[red,'#4f8fe8',gold,green]
const choice:Scene[]=[u=><>
   <Question x={60} y={10} w={200} h={40} lines={['','']}/>
   {[0,1,2,3].map(i=>{const p=r(u,.14+i*.15,.26+i*.15);return p>0&&<g key={i} transform={at(105+i%2*110,82+Math.floor(i/2)*48,pop(p)*(1+.03*Math.sin(u*40+i)*+(u>.8)))}>
    <rect x="-50" y="-16" width="100" height="38" rx="11" fill={ink}/><rect x="-50" y="-19" width="100" height="38" rx="11" fill={hues[i]} stroke={ink} strokeWidth="1.8"/>
    <circle cx="-31" cy="0" r="11" fill="#fff" stroke={ink} strokeWidth="1.6"/><T x={-31} y={4.5} s={13} f={ink}>{'ABCD'[i]}</T>
    <rect x="-13" y="-3" width="50" height="6" rx="3" fill="#fff" opacity=".8"/>
   </g>})}
  </>,u=>{
  const locked=u>.34,shut=ez(r(u,.34,.46))
  return <>
   <Phone x={36} y={8} w={92} h={154}>
    {[0,1,2,3].map(i=><g key={i} opacity={locked&&i!==1?.3:1}><Btn x={8} y={9+i*32} w={68} h={24} c={hues[i]} fc={i===2?ink:'#fff'} label={'ABCD'[i]} s={13} down={i===1?locked?1:Math.sin(Math.PI*r(u,.2,.34)):0}/></g>)}
    {locked&&<rect x="5" y="38" width="74" height="33" rx="11" fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="4 3" strokeDashoffset={u*60}/>}
   </Phone>
   <Tap x={102} y={72} p={r(u,.14,.4)}/>
   <g transform={at(222,82,locked?1+.12*Math.sin(Math.PI*r(u,.44,.56)):1)} opacity={locked?1:.35}>
    <path d="M-17 0V-16a17 17 0 0 1 34 0V0" fill="none" stroke={ink} strokeWidth="11" transform={`translate(0 ${(-14*(1-shut)).toFixed(1)})`}/>
    <path d="M-17 0V-16a17 17 0 0 1 34 0V0" fill="none" stroke="#d7dcee" strokeWidth="6.5" transform={`translate(0 ${(-14*(1-shut)).toFixed(1)})`}/>
    <rect x="-31" y="-4" width="62" height="50" rx="11" fill={locked?'#4f8fe8':'#6b7699'} stroke={ink} strokeWidth="2.5"/>
    <T y={30} s={26}>B</T>
   </g>
   {locked&&<T x={222} y={150} s={13} o={r(u,.44,.54)}>Locked in!</T>}
   <Mark x={264} y={50} p={r(u,.72,.84)}/>
  </>
 }]

// Tic-tac-toe
function Cross({u,moves,was=[],win=0,done=0}:{u:number,moves:[number,number][],was?:number[],win?:number,done?:number}){
 const all:[number,number][]=[...was.map((c):[number,number]=>[c,-1]),...moves]
 const next=all.findIndex(([,t])=>u<t+.08),turn=(next<0?all.length:next)%2
 const xy=(c:number):Pt=>[124+c%3*36,43+Math.floor(c/3)*36]
 return <>
  <rect x="100" y="19" width="120" height="120" rx="16" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/>
  <path d="M142 28V130M178 28V130M109 61H211M109 97H211" stroke="#fff" strokeOpacity=".75" strokeWidth="3.5" strokeLinecap="round"/>
  {all.map(([c,t],i)=>{const p=t<0?1:r(u,t+.07,t+.15),[x,y]=xy(c);return p>0&&<g key={i} transform={at(x,y,pop(p))}>{i%2?<circle r="10" fill="none" stroke={pink} strokeWidth="5.5"/>:<path d="M-9-9l18 18m0-18l-18 18" stroke={sky} strokeWidth="5.5" strokeLinecap="round"/>}</g>})}
  {moves.map(([c,t],i)=><Tap key={i} x={xy(c)[0]+2} y={xy(c)[1]+3} p={r(u,t,t+.16)}/>)}
  {win>0&&<path d={`M${xy(3)[0]-12} ${xy(3)[1]}H${mx(xy(3)[0]-12,xy(5)[0]+12,ez(win)).toFixed(1)}`} stroke={gold} strokeWidth="6" strokeLinecap="round"/>}
  {[0,1].map(i=><g key={i} opacity={done?1:turn===i?1:.5}>
   {(done?i===0:turn===i)&&<circle cx={i?270:50} cy="72" r={22+1.5*Math.sin(u*40)} fill="none" stroke={gold} strokeWidth="3"/>}
   <Head x={i?270:50} y={72-(done&&!i?6*Math.abs(Math.sin(u*40)):0)} s={1.25} c={i?pink:sky} mood={done&&i?1:0}/>
   <T x={i?270:50} y={116} s={18} f={i?pink:sky}>{i?'O':'X'}</T>
  </g>)}
  <Mark x={72} y={48} p={done}/>
 </>
}
const grid:Scene[]=[u=><Cross u={u} moves={[[4,.06],[0,.3],[2,.54],[6,.78]]}/>,
 u=><Cross u={u} was={[4,0,2,6]} moves={[[3,.06],[8,.3],[5,.54]]} win={r(u,.7,.82)} done={r(u,.82,.92)}/>]

// Dots & Boxes
const dot=(i:number,j:number):Pt=>[110+i*50,30+j*50]
type Edge=[number,number,number,number,number,number] // x1 y1 x2 y2 who start
function Boxes({u,edges,was=[],claim=0,score=0,again=0}:{u:number,edges:Edge[],was?:Edge[],claim?:number,score?:number,again?:number}){
 const all=[...was.map((e):Edge=>[e[0],e[1],e[2],e[3],e[4],-1]),...edges]
 const next=edges.find(e=>u<e[5]+.1),turn=next?next[4]:1-edges[edges.length-1][4]
 return <>
  {claim>0&&<g transform={at(135,55,pop(claim))}><rect x="-22" y="-22" width="44" height="44" rx="6" fill={sky} opacity=".85"/><Head x={0} y={0} s={.85} c={sky}/></g>}
  {all.map(([a,b,c,d,who,t],i)=>{const p=t<0?1:ez(r(u,t+.06,t+.16)),s=dot(a,b),e=dot(c,d);return p>0&&<path key={i} d={`M${s[0]} ${s[1]}L${mx(s[0],e[0],p).toFixed(1)} ${mx(s[1],e[1],p).toFixed(1)}`} stroke={who?pink:sky} strokeWidth="6" strokeLinecap="round"/>})}
  {[0,1,2].flatMap(i=>[0,1,2].map(j=><circle key={i+'-'+j} cx={dot(i,j)[0]} cy={dot(i,j)[1]} r="6" fill="#fff" stroke={ink} strokeWidth="2"/>))}
  {edges.map(([a,b,c,d,,t],i)=><Tap key={i} x={(dot(a,b)[0]+dot(c,d)[0])/2+2} y={(dot(a,b)[1]+dot(c,d)[1])/2+3} p={r(u,t,t+.17)}/>)}
  {[0,1].map(i=><g key={i} opacity={turn===i?1:.5}>
   {turn===i&&<circle cx={i?272:48} cy="62" r={22+1.5*Math.sin(u*40)} fill="none" stroke={gold} strokeWidth="3"/>}
   <Head x={i?272:48} y={62} s={1.25} c={i?pink:sky}/>
   <T x={i?272:48} y={108} s={20} f={i?pink:sky}>{i?0:score}</T>
  </g>)}
  {claim>0&&claim<1&&<T x={135} y={28-14*claim} s={16} f={gold} o={1-claim*claim}>+1</T>}
  {again>0&&<g transform={at(48,136,pop(again))}><rect x="-36" y="-12" width="72" height="22" rx="11" fill={gold} stroke={ink} strokeWidth="1.8"/><T y={3.5} s={11} f={ink}>Go again!</T></g>}
 </>
}
const first:Edge[]=[[0,0,1,0,0,.04],[0,0,0,1,1,.28],[1,0,2,0,0,.52],[0,1,1,1,1,.76]]
const dots:Scene[]=[u=><Boxes u={u} edges={first}/>,
 u=><Boxes u={u} was={first} edges={[[1,0,1,1,0,.04],[2,0,2,1,0,.5]]} claim={r(u,.2,.34)} score={u>.22?1:0} again={r(u,.34,.44)*(u<.72?1:1-r(u,.72,.8))}/>]

// Charades
function Actor({x,y,u,s=1,jump=0}:{x:number,y:number,u:number,s?:number,jump?:number}){
 const w=Math.sin(u*Math.PI*2*5),h=jump?9*Math.abs(Math.sin(u*40)):0
 return <g transform={at(x,y-h,s)}>
  <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
   <path d={`M0-30V8M0 8L${-12-2*w} 38M0 8L${12+2*w} 38M0-22L-22-30L${-9+3*w}-54M0-22L22-12L${14-3*w} ${8+4*w}`}/></g>
  <g fill="none" stroke={gold} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
   <path d={`M0-30V8M0 8L${-12-2*w} 38M0 8L${12+2*w} 38M0-22L-22-30L${-9+3*w}-54M0-22L22-12L${14-3*w} ${8+4*w}`}/></g>
  <Head x={0} y={-46} s={1.15} rot={6*w} mood={jump?0:0}/>
  {!jump&&<g stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity={.4+.4*Math.abs(w)}><path d="M-34-50l-7-4M-36-38h-8M34-6l8 2M32 8l6 6"/></g>}
 </g>
}
const charades:Scene[]=[u=><>
   <Phone x={26} y={20} w={88} h={130}>
    <rect x="8" y="8" width="64" height="16" rx="8" fill={ink}/><T x={40} y={19.5} s={9}>SECRET CLUE</T>
    <g transform={at(40,62,pop(r(u,.06,.2)))}><rect x="-32" y="-20" width="64" height="40" rx="10" fill={gold} stroke={ink} strokeWidth="1.8"/><T y={5} s={15} f={ink}>Monkey</T></g>
    <T x={40} y={104} s={8.5} f="#6b7699">only you see this</T>
   </Phone>
   <Actor x={196} y={98} u={u}/>
   <g transform={at(268,40,pop(r(u,.34,.48)))}><circle r="19" fill="#fff" stroke={ink} strokeWidth="2"/><path d="M-9-3q9 9 18 0M-7 5h14" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round"/><circle r="19" fill="none" stroke={red} strokeWidth="4"/><path d="M-13 13L13-13" stroke={red} strokeWidth="4" strokeLinecap="round"/></g>
   {u>.5&&<T x={268} y={76} s={10} o={r(u,.5,.6)}>No talking</T>}
  </>,u=><>
   <Actor x={62} y={96} u={u} s={.92} jump={u>.74?1:0}/>
   {u>.14&&<><ellipse cx="226" cy="142" rx="28" ry="6" fill={gold} opacity=".35"/><path d="M206 144L218 6h16L246 144Z" fill={gold} opacity=".12"/></>}
   {[176,226,276].map((x,i)=><Head key={i} x={x} y={122} s={1.25} c={[sky,mint,pink][i]} mood={i===1&&u>.36&&u<.62?3:0}/>)}
   <Burst x={226} y={122} p={r(u,.12,.36)} size={22}/>
   {u>.1&&u<.4&&<g transform={at(226,84,pop(r(u,.1,.2)))} opacity={1-r(u,.32,.4)}><rect x="-26" y="-11" width="52" height="20" rx="10" fill={red} stroke={ink} strokeWidth="1.8"/><T y={3.5} s={11}>BUZZ!</T></g>}
   <Say x={226} y={62} w={74} text="Monkey!" p={r(u,.4,.5)}/>
   <Mark x={278} y={70} p={r(u,.64,.76)}/>
   <Burst x={62} y={50} p={r(u,.74,1)} size={26}/>
  </>]

// Draw & Guess
const house:Pt[]=[[26,98],[26,66],[52,44],[78,66],[78,98],[26,98]],door:Pt[]=[[46,98],[46,78],[58,78],[58,98]]
const inks=[red,'#4f8fe8',gold,green,ink]
const draw:Scene[]=[u=>{
  const a=along(house,r(u,.1,.6)),b=along(door,r(u,.68,.9)),pen=u<.64?a.end:b.end,col=u<.64?0:1
  return <>
   <Phone x={102} y={6} w={116} h={158}>
    <rect x="22" y="6" width="64" height="17" rx="8.5" fill={gold} stroke={ink} strokeWidth="1.5"/><T x={54} y={18.5} s={10} f={ink}>HOUSE</T>
    <rect x="6" y="29" width="96" height="82" rx="8" fill="#fff" stroke={ink} strokeWidth="1.6"/>
    <g transform="translate(2 4)" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
     {u>.1&&<polyline points={line(a.done)} stroke={red}/>}{u>.68&&<polyline points={line(b.done)} stroke="#4f8fe8"/>}
    </g>
    {inks.map((c,i)=><g key={i}><circle cx={14+i*20} cy="126" r="7" fill={c} stroke={ink} strokeWidth="1.5"/>{i===col&&<circle cx={14+i*20} cy="126" r="10" fill="none" stroke={ink} strokeWidth="1.8"/>}</g>)}
   </Phone>
   <Tap x={102+4+2+pen[0]} y={6+7+4+pen[1]} p={u>.08&&u<.92&&!(u>.61&&u<.68)?.3:u>.61&&u<.68?r(u,.61,.68)*.9+.05:0}/>
   <Tap x={102+4+34} y={6+7+128} p={r(u,.6,.7)}/>
  </>
 },u=><>
   <rect x="20" y="14" width="178" height="112" rx="10" fill="#0a1030" stroke="#8fa4ff" strokeWidth="1.5"/>
   <rect x="26" y="20" width="166" height="100" rx="5" fill="#fff"/>
   <path d="M88 126l-8 16h58l-8-16" fill="#0a1030" stroke="#8fa4ff" strokeWidth="1.5"/>
   <g transform="translate(46 0) scale(1.12)" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points={line(house)} stroke={red}/><polyline points={line(door)} stroke="#4f8fe8"/>
    <circle cx="104" cy="38" r="9" stroke={gold} strokeDasharray={`${(57*r(u,.02,.3)).toFixed(1)} 60`}/>
   </g>
   {u>.3&&<><ellipse cx="238" cy="146" rx="26" ry="6" fill={gold} opacity=".35"/></>}
   {[238,292].map((x,i)=><Head key={i} x={x} y={128} s={1.2} c={[mint,pink][i]} mood={!i&&u>.5&&u<.7?3:0}/>)}
   <Burst x={238} y={128} p={r(u,.3,.52)} size={22}/>
   {u>.28&&u<.54&&<g transform={at(238,92,pop(r(u,.28,.38)))} opacity={1-r(u,.48,.54)}><rect x="-26" y="-11" width="52" height="20" rx="10" fill={red} stroke={ink} strokeWidth="1.8"/><T y={3.5} s={11}>BUZZ!</T></g>}
   <Say x={246} y={64} w={66} text="House!" p={r(u,.54,.64)}/>
   <Mark x={296} y={72} p={r(u,.74,.86)}/>
  </>]

// Hangman
const keys='AENSBTR'
function Word({u,shown,used,bad='',misses=0,taps,solved=0,shake=0}:{u:number,shown:(i:number)=>number,used:string,bad?:string,misses?:number,taps:[string,number][],solved?:number,shake?:number}){
 return <>
  <g transform={`translate(${(shake*3*Math.sin(u*160)).toFixed(1)} 0)`}>{'BANANA'.split('').map((ch,i)=>{const p=shown(i),w=Math.abs(Math.cos(Math.PI*p)),up=solved?5*Math.abs(Math.sin(Math.PI*r(solved,i*.1,i*.1+.5))):0
   return <g key={i} transform={`translate(${60+i*40} ${44-up}) scale(${Math.max(.04,w).toFixed(3)} 1)`}>
    <rect x="-16" y="-19" width="32" height="42" rx="8" fill={ink}/><rect x="-16" y="-22" width="32" height="42" rx="8" fill={p>.5?solved?mint:cream:'#3a4bb0'} stroke={ink} strokeWidth="1.8"/>
    {p>.5?<T y={7} s={22} f={ink}>{ch}</T>:<path d="M-8 12h16" stroke="#8fa4ff" strokeWidth="3" strokeLinecap="round"/>}
   </g>})}</g>
  {keys.split('').map((k,i)=>{const t=taps.find(([c])=>c===k),d=t?Math.sin(Math.PI*r(u,t[1],t[1]+.14)):0;return <Btn key={k} x={22+i*40} y={86} w={34} h={30} c={bad.includes(k)?red:used.includes(k)?mint:'#fff'} fc={bad.includes(k)?'#fff':ink} label={k} s={15} down={d} o={used.includes(k)||bad.includes(k)?.75:1}/>})}
  <T x={104} y={150} s={10.5} f="#c8d3ff" a="end">MISSES</T>
  {[0,1,2,3,4,5].map(i=><circle key={i} cx={118+i*18} cy="146" r="6" fill={i<misses?red:'none'} stroke={i<misses?ink:'#8fa4ff'} strokeWidth="1.8"/>)}
  {taps.map(([k,t])=><Tap key={k} x={22+keys.indexOf(k)*40+19} y={104} p={r(u,t-.06,t+.14)}/>)}
 </>
}
const hang:Scene[]=[u=><Word u={u} taps={[['A',.12],['N',.56]]} used={(u>.2?'A':'')+(u>.64?'N':'')}
  shown={i=>'A'===('BANANA'[i])?r(u,.22+i*.02,.36+i*.02):'N'===('BANANA'[i])?r(u,.66+i*.02,.8+i*.02):0}/>,
 u=><Word u={u} taps={[['S',.1],['B',.5]]} used={'AN'+(u>.58?'B':'')} bad={u>.18?'S':''} misses={u>.2?1:0} shake={u>.18&&u<.34?1:0}
  shown={i=>i?1:r(u,.58,.72)} solved={r(u,.72,1)}/>]

// Twenty-One
function Card({x,y,rank,suit,rot=0,o=1}:{x:number,y:number,rank:string,suit:number,rot?:number,o?:number}){
 const c=suit<2?red:ink
 return <g transform={at(x,y,1,rot)} opacity={o}>
  <rect x="-17" y="-21" width="34" height="48" rx="6" fill={ink}/><rect x="-17" y="-24" width="34" height="48" rx="6" fill="#fff" stroke={ink} strokeWidth="1.8"/>
  <T x={-12} y={-9} s={13} f={c} a="start">{rank}</T>
  <path transform="translate(4 9) scale(1.25)" fill={c} d={suit===0?'M0 5C-9-2-4-9 0-4C4-9 9-2 0 5Z':suit===1?'M0-7l5.5 7-5.5 7-5.5-7Z':'M0-7C9 1 5 6 1 3l2 4h-6l2-4C-5 6-9 1 0-7Z'}/>
 </g>
}
function Total({x,y,n,c=gold,p=1,s=1}:{x:number,y:number,n:number|string,c?:string,p?:number,s?:number}){
 return <g transform={at(x,y,s*(1+.25*Math.sin(Math.PI*cl(p))))}><circle r="19" fill={ink} cy="3"/><circle r="19" fill={c} stroke={ink} strokeWidth="2"/><T y={7} s={String(n).length>2?13:20} f={ink}>{n}</T></g>
}
const cards:Scene[]=[u=>{
  const inn=ez(r(u,.46,.64)),hit=u>.62
  return <>
   <Total x={60} y={56} n={hit?20:14} p={hit?r(u,.62,.76):0}/>
   <T x={60} y={98} s={10} f="#c8d3ff">YOUR TOTAL</T>
   <Card x={126} y={52} rank="9" suit={2} rot={-5}/><Card x={166} y={52} rank="5" suit={0} rot={2}/>
   {inn>0&&<Card x={mx(340,206,inn)} y={52} rank="6" suit={1} rot={mx(40,7,inn)}/>}
   <Btn x={104} y={110} w={70} h={28} label="Hit" s={13} down={Math.sin(Math.PI*r(u,.32,.46))}/>
   <Btn x={186} y={110} w={70} h={28} c={u>.9?mint:'#fff'} label="Stand" s={13} down={u>.9?1:Math.sin(Math.PI*r(u,.8,.9))*+(u<.9)}/>
   <Tap x={150} y={128} p={r(u,.26,.5)}/><Tap x={232} y={128} p={r(u,.74,.98)}/>
  </>
 },u=>{
  const flip=Math.floor(u*5)%2,a=r(u,.4,.52),b=r(u,.62,.74)
  return <>
   <Card x={44} y={50} rank="A" suit={2} rot={-5}/><Card x={92} y={50} rank="K" suit={0} rot={4}/>
   <g transform="translate(44 104)"><rect x="-27" y="-12" width="54" height="22" rx="11" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/><T x={-13} y={4} s={13} f={flip?'#8fa4ff':gold}>1</T><T y={3} s={8.5} f="#c8d3ff">or</T><T x={14} y={4} s={13} f={flip?gold:'#8fa4ff'}>11</T></g>
   <g transform="translate(92 104)"><rect x="-17" y="-12" width="34" height="22" rx="11" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/><T y={4} s={13} f={gold}>10</T></g>
   <path d="M136 16V154" stroke="#8fa4ff" strokeOpacity=".4" strokeWidth="2" strokeDasharray="4 5"/>
   {a>0&&<g transform={at(226,50,pop(a))}><rect x="-76" y="-30" width="152" height="60" rx="14" fill="#0b1238" stroke={u>.8?mint:'#8fa4ff'} strokeWidth={u>.8?3:1.5}/><Card x={-52} y={-1} rank="K" suit={2}/><Card x={-28} y={-1} rank="Q" suit={1}/><Total x={24} y={-2} n={20} c={mint} s={.9}/></g>}
   <Mark x={282} y={48} p={r(u,.5,.6)}/>
   {b>0&&<g transform={at(226,122,pop(b))} opacity={u>.8?.7:1}><rect x="-76" y="-30" width="152" height="60" rx="14" fill="#0b1238" stroke="#8fa4ff" strokeWidth="1.5"/><Card x={-58} y={-1} rank="K" suit={0}/><Card x={-40} y={-1} rank="7" suit={2}/><Card x={-22} y={-1} rank="6" suit={1}/><Total x={24} y={-2} n="BUST" c={red} s={.9}/></g>}
   <Mark x={282} y={120} ok={false} p={r(u,.72,.82)}/>
  </>
 }]

const snap:Scene[]=[false,true].map(pair=>u=><>
 <T x={160} y={24} s={15} f={gold}>{pair?'Match two to play again':'Flip two cards'}</T>
 {[0,1,2,3].map(i=>{
 const x=28+68*i,t=i===0?.16:i===2?.51:2,open=u>t&& (pair||u<.83)
 return <g key={i}>
 <Btn x={x} y={43} w={58} h={71} c={open?cream:sky} label={open?'':'?'} s={25}/>
 {open&&<Head x={x+29} y={78} s={1.4*pop(r(u,t,t+.1))} c={i===0||pair?gold:pink}/>}
 <Tap x={x+29} y={85} p={r(u,t-.1,t+.13)}/></g>
 })}
 <T x={160} y={145} o={r(u,.61,.69)} s={16} f={mint}>{pair?'+1 pair!':'Next player'}</T>
</>)
const vault:Scene[]=[false,true].map(offer=>u=><>
 <T x={160} y={25} s={16} f={gold}>{offer?'Bank the offer or keep playing?':'Keep one case, open the rest'}</T>
 {[0,1,2,3].map(i=>{
 const held=i===0&&u>.2||i===3&&u>.55
 return <Btn key={i} x={28+i*68} y={48} w={58} h={42} c={held||offer&&i%3===0?gold:red} label={offer&&i===2?'£500':String(i+1)} s={16}/>
 })}
 {offer?<><Btn x={41} y={110} w={113} h={30} c={mint} label="Bank £60,000"/><Btn x={164} y={110} w={114} h={30} label="Keep playing"/><Tap x={95} y={126} p={r(u,.48,.85)}/></>:<>
 <Head x={57} y={119} c={mint}/><Head x={261} y={119} c={pink}/><Tap x={57} y={72} p={r(u,.1,.35)}/><Tap x={261} y={72} p={r(u,.45,.7)}/></>}
</>)
const hunt:Scene[]=[false,true].map(review=>u=>{
 const x=50+162*ez(r(review?1-u:u,.12,.64))
 return <>
 <T x={160} y={24} s={15} f={gold}>{review?'Replay the trail & vote':'Walk to a shrine and light it'}</T>
 <rect x="22" y="38" width="276" height="81" rx="15" fill="#19555b"/>
 <path d="M50 80H260" stroke={mint} strokeDasharray="4 4" strokeWidth="3"/>
 <circle cx={252} cy={80} r={18} fill={x>200?gold:ink}/>
 <Burst x={252} y={80} p={r(u,.59,.84)}/>
 <Head x={x} y={80+Math.sin(u*36)*3} c={sky}/>
 {review&&<Head x={150} y={53} c={red} mood={1}/>}
 <T x={160} y={143} f={mint} s={14}>{review?'Who was nearby?':x>200?'1 / 8 lit':'Keepers vs two Shadows'}</T>
 </>
})

const kart:Scene[]=[false,true].map(power=>u=><>
 <path d="M0 15h320v143H0" fill="#171433"/><path d="M0 53H320V158H0" fill="#313059"/>
 {[-1,1].map(i=><g key={i} transform={'translate(160 0) scale('+i+' 1)'}><path d="M25 53L160 80M25 49L160 23" stroke="#ff4285" strokeWidth="5"/><path d="M28 55L160 144" stroke="#45faff" strokeWidth="7"/></g>)}
 <path d="M132 53H188L320 158H0Z" fill="#555878"/>
 {[0,1,2,3,4].map(i=>{
 const t=(i/5+u*2)%1
 return <path key={i} d={'M159 '+(53+t*t*105)+'h4v9h-4Z'} fill="white"/>
 })}
 <g transform={at(160+Math.sin(u*6)*53,119)}>
 <Btn x={-30} y={-8} w={60} h={22} c={red}/>
 <Head x={0} y={-19} s={1.3}/>
 {[-1,1].map(j=><g key={j}><rect x={j*24-6} y={3} width="12" height="16" rx="4" fill={ink}/>
 {power&&u>.36&&<path d={'M'+j*14+' 14l5 0 -2 22 -7 -22'} fill={gold}/>}</g>)}
 </g>
 <Btn x={58} y={20} w={204} h={24} label={power?'Hold Gas · hit the flames':'Steer left & right · 3 laps'}/>
 {power&&<Burst x={160} y={100} p={r(u,.33,.8)}/>}
</>)

function pictureDemo(memory:boolean):Scene[]{
 if(!memory)return [false,true].map(reveal=>u=><g textAnchor="middle" fill="white">
 <text x="160" y="28" fontSize="17">Three pictures · One word</text>
 {['a#24','a#25','d#34'].map((id,i)=><g key={id} transform={'translate('+(23+i*94)+' '+(44-4*Math.sin(6*u+i))+')'}>
 <rect width="86" height="80" rx="12"/><svg x="9" y="6" width="68" height="68"><Clue src={'/clue-'+id[0]+'.webp'+id.slice(1)}/></svg></g>)}
 <text x="160" y="148" fill="#ffda57" fontSize="17">{reveal?'Buttercup!':'Buzz when you know'}</text></g>)
 const paths=['groceries/strawberry','kitchen-accessories/spoon','groceries/lemon','groceries/apple']
 return [false,true].map(reveal=>u=><g textAnchor="middle" fill="white">
 <text x={160} y={30} fontSize={17}>{reveal?'List what you remember':'Look closely'}</text>
 <rect x="8" y="42" width="304" height="78" rx="14"/>
 {reveal?<text x="160" y="90" fontSize="20" fill="#152156">Spoon, apple, lemon…</text>:paths.map((path,i)=><image key={path} x={130+(i-1.5)*72} y={50-4*Math.sin(6*u+i)} width="60" height="60" href={'https://cdn.dummyjson.com/product-images/'+path+'/1.webp'}/>)}
 <text x={160} y={146} fill="#ffda57" fontSize={18}>{reveal?'60 seconds':'30 seconds'}</text></g>)
}
export const scenes:Record<PlayKind,Scene[]>={who:[0,1].map(step=>u=><>{['👩🏾‍🦱','👨🏻‍🦰','👵🏼','🧔🏽'].map((face,i)=><g key={i} transform={'translate('+(12+75*i)+' 34)'}><rect width="68" height="78" rx="9" fill={i===2&&u>.3?gold:cream}/><text x="34" y="53" fontSize="42">{face}</text>{!!step&&i!==2&&u>.2*i&&<path d="M6 6L62 72M62 6L6 72" stroke="#ff276d" strokeWidth="8"/>}</g>)}<text x="160" y="142" fontSize="17">{step?'Cross out the others':'Pick a secret face'}</text></>),memory:pictureDemo(true),rebus:pictureDemo(false),kart,hunt,vault,snap,circuit,bash,race,golf,imposter,mafia,buzz,text,choice,grid,dots,charades,draw,hang,cards}

export function Stage({kind,t}:{kind:PlayKind,t:number}){
 const step=t<LEN?0:1,u=cl((t-step*LEN)/LEN)
 return <svg className="demoStage" viewBox="0 0 320 170" role="img" aria-label="Animated preview">
  <rect width="320" height="170" fill="#16205a"/>
  <g fill="#fff" opacity=".07">{Array.from({length:14},(_,i)=><circle key={i} cx={(i*83+17)%320} cy={(i*59+11)%170} r={i%3+1.5}/>)}</g>
  <g opacity={Math.min(1,u*9,(1-u)*9)}>{scenes[kind][step](u)}</g>
  {[0,1].map(i=><g key={i} transform={`translate(${6+i*155} 163)`}><rect width="153" height="4" rx="2" fill="#fff" opacity=".2"/><rect width={153*(i<step?1:i>step?0:u)} height="4" rx="2" fill={i?mint:gold}/></g>)}
 </svg>
}

export function Demo({kind,lines,price}:{kind:PlayKind,lines:string[],price?:boolean}){
 const [t,set]=useState(0),[still,rest]=useState(false)
 useEffect(()=>{
  const calm=matchMedia('(prefers-reduced-motion:reduce)')
  if(calm.matches){rest(true);set(LEN*.62);return}
  let id=0,from=0,last=0
  const frame=(now:number)=>{
   from=from||now
   if(now-last>30){last=now;set((now-from)/1000%(LEN*2))}
   id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  return()=>cancelAnimationFrame(id)
 },[kind])
 const step=t<LEN?0:1
 return <>
  <div className="demo">{price?<svg className="demoStage" viewBox="0 0 320 170"><rect width="320" height="170" fill="#271453"/>{['a','d'].map((sheet,i)=><g key={sheet} transform={'translate('+(32+i*142)+' 15)'}><rect width="112" height="110" rx="18" fill="white"/><svg x="10" y="8" width="90" height="90"><Clue src={'/clue-'+sheet+'.webp#'+(i?12:21)}/></svg><text x="56" y="139" textAnchor="middle" fontSize="23" fill="#ffe055">{i?step?'£280 ↑':'£ ?':'£20'}</text></g>)}</svg>:<Stage kind={kind} t={t}/>}</div>
  {lines.map((line,i)=><div key={i} className={still||i===step?'on':undefined}><b>{i+1}</b><span>{line}</span></div>)}
 </>
}
