import {getDb} from '../../../db'
import {rooms} from '../../../db/schema'
import {eq,and} from 'drizzle-orm'
import {env} from 'cloudflare:workers'
import {initial,Game,standings,Outcome} from '../../game'
const err=(error:string)=>Response.json({error},{status:400})
export async function POST(req:Request){
 const b=await req.json() as {key:string,act:string,pid:string,epoch:number,spin:number,mode:number,name:string,face:number,code:string,results:Record<string,Outcome>,round:number,match:string}
 const {key,act,pid}=b,id='aminleague01'
 if(typeof key!=='string'||!/^[-a-f0-9]{36}$/.test(key))return err('Invalid player')
 const secret=(env as unknown as {AMIN_ADMIN?:string}).AMIN_ADMIN
 const headers=new Headers({'Cache-Control':'no-store'})
 const cookie=req.headers.get('cookie')?.match(/(?:^|; *)amin_session=(\d+)\.([a-f0-9]+)/)
 async function sign(expiry:string){
 const bytes=new TextEncoder()
 const k=await crypto.subtle.importKey('raw',bytes.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,bytes.encode(expiry)))).map(v=>v.toString(16).padStart(2,'0')).join('')
 }
 let host=!!(secret&&cookie&&Number(cookie[1])>Date.now()&&cookie[2]===await sign(cookie[1]))
 if(act==='login'||act==='logout'){
 host=act==='login'
 if(host&&(!secret||b.code!==secret))return err('Invalid admin code')
 const expiry=String(Date.now()+43200000)
 headers.set('Set-Cookie','amin_session='+(host?expiry+'.'+await sign(expiry):'')+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(host?43200:0))
 }
 const db=getDb()
 const passive=['read','login','logout'].includes(act)
 for(let i=0;i<8;i++){
 const [r]=await db.select().from(rooms).where(eq(rooms.id,id))
 if(!r){await db.insert(rooms).values({id,owner:'league',data:JSON.stringify(initial),rev:0}).onConflictDoNothing();continue}
 const g:Game & {rosterVersion?:number}=JSON.parse(r.data)
 // Replace only the untouched, unpaired demo league. Never reset a live game.
 const roster=(env as unknown as {AMIN_ROSTER?:string}).AMIN_ROSTER?.split(',').map(n=>n.trim())
 const seed=roster?.length===12 && !g.history.length && !g.spin && !g.open && !g.winner &&
   g.players.length===initial.players.length && g.players.every((x,j)=>!x.key&&!x.score&&x.id===initial.players[j].id&&x.name===initial.players[j].name&&x.face===j)
 if(seed)g.players=roster.map((name,i)=>({id:'family-'+i,name,face:48000+i,score:0,form:[]}))
 const extend=roster?.length===12 && g.rosterVersion!==12 && g.players.some(x=>x.id.startsWith('family-'))
 if(extend){
 const existing=g.players.find(x=>x.id==='family-11'||x.name.toLowerCase()===roster[11].toLowerCase())
 if(existing)existing.face=48011
 else if(g.players.length<24)g.players.push({id:'family-11',name:roster[11],face:48011,score:0,form:[]})
 g.rosterVersion=12
 }
 const ps=g.players,p=ps.find(x=>x.id===pid),mine=ps.find(x=>x.key===key)
 const name=String(b.name||'').trim().slice(0,18),face=Math.abs(Number(b.face)|0)%50000
 function reset(){g.epoch++;g.open=false;g.winner=''}
 function clear(){g.teams=[[],[]];g.pick='';g.spin=0}
 if(act==='cheer'){
 if(!mine||![0,1,2,3].includes(b.face))return err('Join to cheer')
 const at=Date.now()
 g.cheers=[...(g.cheers||[]).filter(x=>at-x.at<3500).slice(-11),{id:crypto.randomUUID(),name:mine.name,face:mine.face,icon:b.face,at}]
 }else if(act==='join'||act==='add'){
 if(!host&&act==='add')return err('Host only')
 if(!name)return err('Enter a name')
 if(ps.length>=24)return err('Room full')
 if(ps.some(x=>x.name.toLowerCase()===name.toLowerCase()))return err('Choose another name')
 if(act==='join'&&mine)return err('Already joined')
 ps.push({id:crypto.randomUUID(),name,face,score:0,form:[],key:act==='join'?key:undefined})
 }else if(act==='claim'){
 if(!p||p.key||mine)return err('Player unavailable')
 p.key=key
 }else if(act==='buzz'){
 if(!mine||!g.open||g.epoch!==b.epoch)return err('Buzzers closed')
 g.winner=mine.id;g.open=false
 }else if(!passive){
 if(!host)return err('Only the host can do that')
 switch(act){
 case 'edit':if(p&&name){if(ps.some(x=>x!==p&&x.name.toLowerCase()===name.toLowerCase()))return err('Choose another name');p.name=name;p.face=face}break
 case 'remove':g.players=ps.filter(x=>x!==p);if(g.winner===pid)reset();clear();break
 case 'release':if(p)delete p.key;break
 case 'record':{
 if(g.round!==b.round)return err('Round changed. Reopen the result form.')
 const entries=Object.entries(b.results||{})
 if(!entries.length||entries.some(([id,v])=>!ps.some(x=>x.id===id)||!['W','D','L'].includes(v)))return err('Choose valid results')
 g.history.push({id:crypto.randomUUID(),round:g.round,results:b.results})
 g.round++;reset();g.mode=0;break
 }
 case 'undo':{
 const last=g.history.at(-1)
 if(!last||last.id!==b.match)return err('Results have changed')
 g.round=last.round;g.history.pop();reset();break
 }
 case 'finale':g.finale=true;g.mode=0;reset();break
 case 'resume':g.finale=false;break
 case 'mode':if([0,1,2].includes(b.mode)){g.mode=b.mode;if(g.mode!==2)reset()}break
 case 'open':reset();g.open=true;break
 case 'close':reset();break
 case 'restart':case 'empty':if(act==='empty')g.players=[];ps.forEach(x=>x.score=0);g.finale=false;g.history=[];g.round=1;clear();reset();break
 case 'clear':clear();break
 case 'spin':{const pool=ps.filter(x=>!g.teams.flat().includes(x.id));if(!pool.length||g.spin!==b.spin)return err('Draw already updated');g.pick=pool[Math.floor(Math.random()*pool.length)].id;g.spin++;g.teams[(g.spin-1)%2].push(g.pick);break}
 default:return err('Unknown action')
 }}
 standings(g)
 const changed=!passive||seed||extend
 if(changed){const result=await db.update(rooms).set({data:JSON.stringify(g),rev:r.rev+1}).where(and(eq(rooms.id,id),eq(rooms.rev,r.rev)));if(!result.meta.changes)continue}
 return Response.json({g:{...g,players:g.players.map(x=>({...x,key:x.key?'paired':''}))},rev:r.rev+Number(changed),host,me:g.players.find(x=>x.key===key)?.id||''},{headers})
 }
 return err('Busy, try again')
}
