import {kartStart,drive,slipstream,grid} from './app/kart.ts'
import {spawn,step,tracks} from './app/course.ts'

// The single Render process owns the race. Only the league backend awards points.
export function relay(){
 let race,revision=-1
 const viewers=new Set()
 function send(res){
 if(res.destroyed||!race)return
 if(res.writableNeedDrain){
 if(!res.waitingFrame){res.waitingFrame=true;res.once('drain',()=>{res.waitingFrame=false;if(viewers.has(res))send(res)})}
 return
 }
 // All TVs and phones see the same snapshot. Encode it only once per tick.
 if(!race.packet){
 const {players,t,winner,done}=race
 race.packet='data: '+JSON.stringify({players,t,winner,done},(k,v)=>typeof v==='number'?Math.round(v*100)/100:v)+'\n\n'
 }
 res.write(race.packet)
 }
 function stop(){
 if(race)clearInterval(race.timer)
 for(const r of viewers)r.end()
 viewers.clear();race=undefined
 }
 function tick(){
 const r=race,now=Date.now(),target=Math.min(r.duration,(now-r.start)/1000)
 if(target<0||r.done)return
 r.t=Math.max(r.t,target-.2)
 while(r.t<target&&!r.done){
 const dt=Math.min(.016,target-r.t)
 r.t+=dt
 if(r.kart)slipstream(r.players)
 r.players.forEach((b,i)=>{
 const c=r.controls[i],age=now-c.at,active=age<420&&(!r.kart||r.t>=grid)
 // Centre stale steering first. A held pedal can survive a missed heartbeat,
 // but never override an explicit brake, release or sustained disconnect.
 const grace=r.kart&&r.t>=grid&&age<680&&!!c.gas&&c.y<=.55
 if((r.kart?drive(b,active?c.x:0,active?c.y:0,(active||grace)&&!!c.gas,r.t,dt,active||grace):step(b,active?c.x:0,active?c.y:0,active&&c.jump,r.t,dt,active&&c.dash,r.track))&&!r.done){
 r.winner=i;r.done=true
 }
 c.jump=false;c.dash=false
 })
 }
 if(target>=r.duration)r.done=true
 if(r.done)clearInterval(r.timer)
 if(r.done||now-(r.sent||0)>=30){r.sent=now;r.packet=null;viewers.forEach(send)}
 }
 function observe(data,key){
 const g=data.g,s=g?.session
 if(!g||data.rev<revision)return
 revision=data.rev
 const kart=s?.kind==='kart'
 if(!kart&&s?.kind!=='circuit'||s.startAt===0){if(race)stop();return}
 if(!race||race.epoch!==g.epoch){
 stop()
 const players=s.ids.map((_,i)=>kart?kartStart(i):spawn(i))
 race={kart,track:tracks[s.track]??tracks[0],epoch:g.epoch,start:Date.now()+s.ends-data.now-s.duration*1000,duration:s.duration,t:0,players,controls:players.map(()=>({at:0,seq:0})),winner:-1,done:false,timer:setInterval(tick,1000/60)}
 }
 race.controls.forEach((c,i)=>{
 const id=s.ids[i]
 if(c.key&&((c.key===key&&data.me!==id)||g.players&&!g.players.find(p=>p.id===id)?.key))race.controls[i]={at:0,seq:0}
 if(data.me===id){
 if(c.key!==key)race.controls[i]={key,at:0,seq:0}
 else c.key=key
 }
 })
 if(s.stopped&&!race.done){tick();race.done=true;race.packet=null;clearInterval(race.timer);viewers.forEach(send)}
 }
 function stream(req,res){
 if(!race||req.url!=='/circuit?epoch='+race.epoch)return res.writeHead(409).end()
 res.socket?.setNoDelay(true)
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
 res.write('retry: 800\n\n')
 viewers.add(res);res.on('close',()=>viewers.delete(res));send(res)
 }
 function input({key,epoch,x,y,jump,dash,gas,seq}){
 if(!race||race.done||race.epoch!==epoch||!key||Date.now()<race.start)return false
 const c=race.controls.find(v=>v.key===key)
 if(!c||![x,y,seq].every(Number.isFinite)||Math.abs(x)>1||Math.abs(y)>1||seq<=c.seq||seq>Date.now()+86400000)return false
 // Repeat the jump ID on nearby steering packets to survive packet reordering.
 if(Number.isFinite(jump)&&jump>(c.lastJump||0)&&jump<=seq){
 c.lastJump=jump;c.jump=true
 }
 if(Number.isFinite(dash)&&dash>(c.lastDash||0)&&dash<=seq){c.lastDash=dash;c.dash=true}
 Object.assign(c,{x,y,gas:gas===true,at:Date.now(),seq})
 return true
 }
 return {observe,input,stream,stop}
}
