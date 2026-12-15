import {memo,useEffect,useRef} from 'react'
import {courses,putt,type Ball} from './arena'

// Perspective projection: +x runs up the fairway, +y goes to the right.
function project(x:number,y:number,h=0){
 const k=1050/(820+x)
 return [600+(y-225)*1.58*k,100+(900-x)*.46*k-h*k,k]
}
const point=(x:number,y:number,h=0)=>project(x,y,h).slice(0,2).join(',')
function rect(x:number,y:number,w:number,d:number,h=0){
 return [point(x,y,h),point(x+w,y,h),point(x+w,y+d,h),point(x,y+d,h)].join(' ')
}
function Timber({box:[x,y,w,d],h=28}:{box:number[],h?:number}){
 return <g>
 <polygon points={rect(x-14,y+5,w,d)} fill="#244c3280"/>
 {[y,y+d].map(v=><polygon key={v} points={[point(x,v),point(x+w,v),point(x+w,v,h),point(x,v,h)].join(' ')} fill={v===y?'#74362b':'#954529'}/>)}
 <polygon points={[point(x,y),point(x,y+d),point(x,y+d,h),point(x,y,h)].join(' ')} fill="#713121"/>
 <polygon points={rect(x,y,w,d,h)} fill="#e88641" stroke="#ffbc62" strokeWidth="2"/>
 <polygon points={rect(x,y,w,d*.23,h)} fill="#ffa95a"/>
 </g>
}
function Pine({x,y,size,index}:{x:number,y:number,size:number,index:number}){
 const [u,v,k]=project(x,y)
 const tint=[['#135035','#218451','#76af44'],['#085d63','#168978','#79c85d'],['#244668','#287783','#92ccd1'],['#18245c','#403682','#9d80fd']][index]
 return <g transform={'translate('+u+' '+v+') scale('+k*size+')'}>
 <ellipse cx="25" cy="2" rx="51" ry="10" fill="#14403045" transform="rotate(9)"/>
 <path d="M-6 0L-4-74H5L8 0Z" fill="#703926"/>
 {[0,1,2].map(i=><g key={i} transform={'translate(0 '+(-28*i)+') scale('+(1-.15*i)+')'}>
 <path d="M-47-28L0-121L47-28L3-16Z" fill={tint[0]}/><path d="M-47-28L0-121L3-16Z" fill={tint[1]}/><path d="M-47-28L0-121L-17-43Z" fill={tint[2]}/>
 </g>)}</g>
}
const greens=[['#68b63b','#84d443'],['#18a975','#3cc988'],['#339779','#52b894'],['#186b77','#23858a']]
function Vista({index}:{index:number}){
 return <>
 {index===0&&<g transform="translate(204 196)">
 <ellipse rx="85" ry="14" fill="#27402755"/>
 <path d="M-43 0L-28-110H28L43 0" fill="#fff0bc"/><path d="M-40-109L0-153L40-109Z" fill="#bc4437"/>
 <path d="M-12 0V-30A12 12 0 0 1 12-30V0" fill="#76372f"/>
 <g className="millSails">{[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+')'} d="M0 0L-5-91H17L12-30H0Z" fill="#fff9e0" stroke="#7b3f2f" strokeWidth="4"/>)}
 <circle r="11" fill="#e39134" stroke="#864424" strokeWidth="4"/></g></g>}
 {index===1&&[0,1].map(i=><g key={i} className="sailBoat" style={{animationDelay:-i*4+'s'}}><g transform={'translate('+(i?1070:113)+' '+(i?245:160)+')'}>
 <path d="M-56 0H56L32 20H-35Z" fill="#952e2a"/><path d="M0-95V-7H-43Z" fill="#fff9ee"/><path d="M7-77L48-7H7Z" fill="#ff7550"/></g></g>)}
 {index===2&&<g transform="translate(1010 190)">
 <path d="M-82 0V-70L0-120L82-70V0Z" fill="#9c5333"/><path d="M-100-61L0-134L100-61" stroke="white" strokeWidth="17" fill="none"/>
 <path d="M-23 0V-47H23V0" fill="#542e2b"/><path d="M-67-47H-35V-15H-67ZM35-47H67V-15H35Z" fill="#ffc564"/>
 </g>}
 {index===3&&Array.from({length:45},(_,i)=><circle key={i} className="waterBlink" cx={i*437%1200} cy={i*27%95} r={1+i%3} fill="white" style={{animationDelay:-i*.34+'s'}}/>)}
 {Array.from({length:38},(_,i)=>{
 const [x,y,k]=project((i*71)%860,i%2?495+i%5*19:-48-i%5*24)
 return <g key={i} transform={'translate('+x+' '+y+') scale('+k+')'}><ellipse rx="18" ry="5" fill="#16285444"/>
 <path d="M-8 0L-19-17L-4-9L0-26L6-9L19-18L11 0Z" fill={index===2?'white':'#287354'}/>
 <circle cy="-19" r={index===3?9:6} fill={index===3?'#88fdff':i%3?'#ffda61':'#fff'} className={index===3?'waterBlink':''}/></g>
 })}
 </>
}
const Landscape=memo(function Landscape({index}:{index:number}){
 const c=courses[index],[hx,hy]=c.hole,[u,v,k]=project(hx,hy)
 const [sky,haze]=[['#ff7956','#ffd687'],['#48bdee','#fff7bb'],['#746aca','#ffbfab'],['#101345','#754aa8']][index]
 const [grass,light]=greens[index]
 return <>
 <defs><linearGradient id="dawn" x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={haze}/></linearGradient>
 <radialGradient id="pearl" cx=".3" cy=".22" r=".8"><stop stopColor="white"/><stop offset=".5" stopColor="#e5ffff"/><stop offset=".85" stopColor="#80bde1"/><stop offset="1" stopColor="#446388"/></radialGradient></defs>
 <rect width="1200" height="170" fill="url(#dawn)"/><circle cx="850" cy="76" r="58" fill={index===3?"#ecedff":"#fff5b9"}/>
 <path d="M0 118V32L123 96 256 20 410 102 570 68 720 110 980 24 1200 100V125Z" fill="#724269" opacity=".35"/>
 <path d="M0 130V91L114 46 316 116 407 83 650 120 872 78 945 86 1080 30 1200 65V140Z" fill="#255c62" opacity=".62"/>
 {index===2&&<path d="M40 76L114 46 192 73 135 68 117 80 94 66ZM996 59L1080 30 1166 55 1103 52 1078 66 1048 49Z" fill="white"/>}
 <rect y="110" width="1200" height="550" fill={index===1?'#36bacc':index===2?'#cce5e5':index===3?'#21265c':'#74ab49'}/>
 {index===1&&Array.from({length:28},(_,i)=><path key={i} className="waterBlink" d={'M'+(i*413%1170)+' '+(130+i*53%480)+'h58'} stroke="#b4fff4" strokeWidth="4" strokeLinecap="round" style={{animationDelay:-i*.3+'s'}}/>)}
 <Vista index={index}/>
 <polygon points={rect(-100,-40,1050,530)} fill={index===3?"#433279":"#437d31"}/>
 {Array.from({length:15},(_,i)=><polygon key={i} points={rect(60*i,0,61,450)} fill={i%2?grass:light}/>)}
 <Timber box={[900,-13,16,476]}/><Timber box={[0,-14,900,14]}/><Timber box={[0,450,900,14]}/>
 {[0,1].map(side=><g key={side}>{[880,741,618,499,330,196,82].map((x,i)=>{
 const y=side?490+i%3*52:-40-i%3*52
 const [a,b,q]=project(x,y)
 return i%3===1?<g key={x} transform={'translate('+a+' '+b+') scale('+q+')'}><path d="M-38 0L-13-36L15-29L36 2L6 8Z" fill="#555353"/><path d="M-38 0L-13-36L15-29L0-14Z" fill="#c5b39c"/></g>:<Pine key={x} x={x} y={y} size={.78+(i+side)%3*.18} index={index}/>
 })}</g>)}
 <g transform={'translate('+u+' '+v+') scale('+k+')'}>
 <ellipse rx="39" ry="13" fill="#fff8bb"/><ellipse rx="36" ry="11" fill="#153b25"/>
 <path d="M0 0L-77 15" stroke="#30493266" strokeWidth="5"/><path d="M0 0V-137" stroke="#673729" strokeWidth="6"/>
 <path className="pinFlag" d="M0-136L-72-115L0-96Z" fill="#e73d38" stroke="#932e31" strokeWidth="3"/>
 </g>
 {c.walls.slice().sort((a,b)=>b[0]-a[0]).map(box=><Timber key={box.join()} box={box} h={39}/>)}
 </>
})
function Marble({ball,offset,overhead}:{ball:Ball,offset:number,overhead:boolean}){
 const ref=useRef<SVGGElement>(null)
 useEffect(()=>{
 const node=ref.current!,path=ball.path
 let frame=0
 function draw(){
 const remain=ball.until-Date.now()-offset
 const n=Math.max(0,Math.min(path.length-1,(1-(remain-180)/(path.length*38))*(path.length-1)))
 const [x,y]=path[Math.floor(n)]||[ball.x,ball.y],[x2,y2]=path[Math.ceil(n)]||[x,y]
 const f=n%1,bx=x+(x2-x)*f,by=y+(y2-y)*f,[u,v,k]=overhead?[by,900-bx+16,1]:project(bx,by)
 const scale=k*(ball.sunk?Math.min(1,Math.max(0,remain/180)):1)
 node.setAttribute('transform','translate('+u+' '+v+') scale('+scale+')')
 if(remain>0)frame=requestAnimationFrame(draw)
 }
 draw();return()=>cancelAnimationFrame(frame)
 },[ball.id,ball.shots,ball.until,offset,overhead])
 return <g ref={ref}><ellipse rx="23" ry="7" cx="7" fill="#083c3b66"/><circle cy="-16" r="18" fill={overhead?"#faffff":"url(#pearl)"} stroke="#f1ffff" strokeWidth="2"/></g>
}
export function Fairway({index,ball,aim,offset,overhead=false,onAim}:{index:number,ball:Ball,aim?:number[],offset:number,overhead?:boolean,onAim?:(x:number,y:number)=>void}){
 const shot=aim?putt(ball,index,aim[0],aim[1],0):undefined
 const xy=(x:number,y:number)=>overhead?[y,900-x]:project(x,y,4).slice(0,2)
 function touch(e:React.PointerEvent<SVGSVGElement>){
 const svg=e.currentTarget,ctm=svg.getScreenCTM()
 if(!onAim||!ctm)return
 const {x:u,y:v}=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse())
 if(overhead)return onAim(900-v,u)
 const x=(900*483-(v-100)*820)/(483+v-100)
 onAim(x,225+(u-600)*(820+x)/(1.58*1050))
 }
 const c=courses[index],[hx,hy]=c.hole
 const end=shot&&xy(shot.x,shot.y)
 const [dark,light]=greens[index]
 return <svg viewBox={overhead?'-32 -32 514 964':'0 0 1200 638'} className={'fairway'+(overhead?' overhead':'')} aria-label={c.title+' golf course'}
 onPointerDown={e=>{if(onAim){e.currentTarget.setPointerCapture(e.pointerId);touch(e)}}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))touch(e)}}>
 {overhead?<g>
 <rect x="-21" y="-21" width="492" height="942" rx="18" fill="#784331" stroke="#ffbf68" strokeWidth="13"/>
 {Array.from({length:15},(_,i)=><rect key={i} y={i*60} width="450" height="61" fill={i%2?dark:light}/>)}
 <circle cx={hy} cy={900-hx} r="63" fill="#fff6a9" opacity=".26"/>
 <circle cx={hy} cy={900-hx} r="24" fill="#0d2538" stroke="white" strokeWidth="5"/>
 <path d={'M'+hy+' '+(900-hx)+'v-81'} stroke="#fff" strokeWidth="6"/>
 <path d={'M'+hy+' '+(819-hx)+'l58 18-58 20Z'} fill="#ff3d49"/>
 {c.walls.map(([x,y,w,d])=><g key={x+'-'+y}>
 <rect x={y} y={900-x-w+9} width={d} height={w} fill="#613729" rx="6"/>
 <rect x={y} y={900-x-w} width={d} height={w} fill="#df8744" rx="6" stroke="#ffdc84" strokeWidth="5"/>
 </g>)}</g>:<Landscape index={index}/>}
 {shot&&end&&<g>
 <polyline points={shot.path.map(([x,y])=>xy(x,y).join(' ')).join(' ')} stroke="#11375f55" strokeWidth="10" fill="none"/>
 <polyline points={shot.path.map(([x,y])=>xy(x,y).join(' ')).join(' ')} stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 16" className="puttLine" fill="none"/>
 <circle cx={end[0]} cy={end[1]} r="17" fill="#ffd75c44" stroke="#ffe365" strokeWidth="6"/>
 </g>}
 <Marble ball={ball} offset={offset} overhead={overhead}/>
 </svg>
}
