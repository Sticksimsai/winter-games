import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import {Play} from './app/play'
import {initial} from './app/game'

// Offline practice uses no room credentials, league state or paid services.
const mode=new URLSearchParams(location.search).get('screen')
function Practice(){
 const [kind,set]=useState('who')
 const tv=mode==='tv',self=tv?undefined:initial.players[0]
 const [who,update]=useState({order:Array.from({length:30},(_,i)=>i),moves:0,out:[[2,7,13,21],[]],secrets:[tv?-2:3,-2],winner:-1,turn:0})
 const [saved,save]=useState({})
 const g={...initial,mode:2,open:true,names:['Coral','Frost'],teams:[['0'],['1']],session:{kind,who,ids:['0','1'],duration:90,ends:Date.now()+60000,answers:{0:saved.answer},notes:{0:saved.note},submitted:[],options:[]}}
 async function go(act,data){
 if(act==='remember')save(data)
 if(act==='mystery'){
 const {answer,index}=data
 const out=who.out[0]
 if(answer==='flip')update({...who,out:[out.includes(index)?out.filter(i=>i!==index):[...out,index],[]]})
 if(answer==='pass')update({...who,out:[[],[]]})
 if(answer==='guess')alert(index===4?'Correct!':'It was Ruby. Try again!')
 }
 }
 return <div className={tv?'tv showtime':''}>
 <div className="practiceBar"><b>Practice</b><button className={kind==='who'?'yellow':''} onClick={()=>set('who')}>Who’s Who</button>{!tv&&<button className={kind==='memory'?'yellow':''} onClick={()=>set('memory')}>Memory Tray</button>}</div>
 <Play key={kind} g={g} self={self} host={false} online offset={0} go={go}/>
 </div>
}
function Sizes(){
 const [size,resize]=useState(390)
 return <><div className="practiceBar">{[320,390,820,1024].map(n=><button key={n} onClick={()=>resize(n)}>{n}px</button>)}<a href="?screen=tv">TV</a></div><iframe title="Practice" src="?screen=phone" width={size} height={size>400?980:780} style={{display:'block',border:0,margin:'auto'}}/></>
}
createRoot(document.getElementById('root')).render(mode==='sizes'?<Sizes/>:<Practice/>)
