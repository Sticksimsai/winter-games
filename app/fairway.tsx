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
 const tint=[['#135035','#218451','#76af44'],['#085d63','#168978','#79c85d'],['#244668','#287783','#92ccd1']][index]
 return <g transform={'translate('+u+' '+v+') scale('+k*size+')'}>
 <ellipse cx="25" cy="2" rx="51" ry="10" fill="#14403045" transform="rotate(9)"/>
 <path d="M-6 0L-4-74H5L8 0Z" fill="#703926"/>
 {[0,1,2].map(i=><g key={i} transform={'translate(0 '+(-28*i)+') scale('+(1-.15*i)+')'}>
 <path d="M-47-28L0-121L47-28L3-16Z" fill={tint[0]}/><path d="M-47-28L0-121L3-16Z" fill={tint[1]}/><path d="M-47-28L0-121L-17-43Z" fill={tint[2]}/>
 </g>)}</g>
}
const Landscape=memo(function Landscape({index}:{index:number}){
 const c=courses[index],[hx,hy]=c.hole,[u,v,k]=project(hx,hy)
 const [sky,haze,grass,light]=[['#ff7956','#ffd687','#79c943','#8bd847'],['#48bdee','#fff7bb','#3cbd78','#52cf80'],['#746aca','#ffbfab','#48ac97','#61c79e']][index]
 return <>
 <defs><linearGradient id="dawn" x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={haze}/></linearGradient>
 <radialGradient id="pearl" cx=".3" cy=".22" r=".8"><stop stopColor="white"/><stop offset=".5" stopColor="#e5ffff"/><stop offset=".85" stopColor="#80bde1"/><stop offset="1" stopColor="#446388"/></radialGradient></defs>
 <rect width="1200" height="170" fill="url(#dawn)"/><circle cx="850" cy="76" r="58" fill="#fff5b9"/>
 <path d="M0 118V32L123 96 256 20 410 102 570 68 720 110 980 24 1200 100V125Z" fill="#724269" opacity=".35"/>
 <path d="M0 130V91L114 46 316 116 407 83 650 120 872 78 945 86 1080 30 1200 65V140Z" fill="#255c62" opacity=".62"/>
 {index===2&&<path d="M40 76L114 46 192 73 135 68 117 80 94 66ZM996 59L1080 30 1166 55 1103 52 1078 66 1048 49Z" fill="white"/>}
 <rect y="110" width="1200" height="550" fill={index===1?'#36bacc':index===2?'#cce5e5':'#74ab49'}/>
 {index===1&&Array.from({length:28},(_,i)=><path key={i} className="waterBlink" d={'M'+(i*413%1170)+' '+(130+i*53%480)+'h58'} stroke="#b4fff4" strokeWidth="4" strokeLinecap="round" style={{animationDelay:-i*.3+'s'}}/>)}
 <polygon points={rect(-100,-40,1050,530)} fill="#4a892d"/>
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
function Marble({ball,offset}:{ball:Ball,offset:number}){
 const ref=useRef<SVGGElement>(null)
 useEffect(()=>{
 const node=ref.current!,path=ball.path
 let frame=0
 function draw(){
 const remain=ball.until-Date.now()-offset
 const n=Math.max(0,Math.min(path.length-1,(1-(remain-180)/(path.length*38))*(path.length-1)))
 const [x,y]=path[Math.floor(n)]||[ball.x,ball.y],[x2,y2]=path[Math.ceil(n)]||[x,y]
 const f=n%1,[u,v,k]=project(x+(x2-x)*f,y+(y2-y)*f)
 const scale=k*(ball.sunk?Math.min(1,Math.max(0,remain/180)):1)
 node.setAttribute('transform','translate('+u+' '+v+') scale('+scale+')')
 if(remain>0)frame=requestAnimationFrame(draw)
 }
 draw();return()=>cancelAnimationFrame(frame)
 },[ball.id,ball.shots,ball.until,offset])
 return <g ref={ref}><ellipse rx="23" ry="7" cx="7" fill="#083c3b66"/><circle cy="-16" r="18" fill="url(#pearl)" stroke="#f1ffff" strokeWidth="2"/></g>
}
export function Fairway({index,ball,aim,offset}:{index:number,ball:Ball,aim?:number[],offset:number}){
 const path=aim?putt(ball,index,aim[0],aim[1],0).path:[]
 return <svg viewBox="0 0 1200 638" className="fairway" aria-label={courses[index].title+' golf course'}>
 <Landscape index={index}/>
 {path.length>0&&<polyline points={path.map(([x,y])=>point(x,y,4)).join(' ')} stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 16" className="puttLine" fill="none"/>}
 <Marble ball={ball} offset={offset}/>
 </svg>
}
