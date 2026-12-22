import assert from 'node:assert/strict'
import {relay} from './circuit.mjs'
import {spawn,step,tracks,gates,bumpers,sweepers,left,right,rows,progress} from './app/course.ts'
import {setTimeout as wait} from 'node:timers/promises'

for(const map of tracks)for(let i=0;i<24;i++){
 const {gates,bumpers,sweepers}=map
 const b=spawn(i)
 let won=false
 for(let j=0;j<3600&&!won;j++){
 const turning=b.y>rows[b.cp]+40&&b.cp>0
 const up=turning||b.cp<3&&(b.cp%2?b.x<=map.turns[b.cp]:b.x>=map.turns[b.cp])
 const x=up?0:b.cp%2?-1:1,y=up?-1:0
 const jump=[...gates,...bumpers,...sweepers].some(([gx,gy])=>(gx-b.x)*x>35&&(gx-b.x)*x<82&&Math.abs(gy-b.y)<75)
 won=step(b,x,y,jump,j/60,1/60,false,map)
 }

 assert.ok(won,map.name+' spawn '+i+' can finish')
}
for(const map of tracks){
 const corners=[left,...map.turns,left]
 const marks=rows.flatMap((y,i)=>[progress(corners[i],y,map),progress(corners[i+1],y,map)])
 assert.ok(marks.every((n,i)=>!i||n>marks[i-1]))
 assert.equal(marks.at(-1),100)
}
const free=spawn(2)
step(free,1,0,false,0,.016)
step(free,-1,0,false,.016,.016)
assert.ok(free.dx<0)
step(free,0,0,false,.032,.016)
assert.equal(free.dx,0)
console.log('Four maps, 96 simulated finishes, turn progress and direct steering passed')
const route=rows.flatMap((y,i)=>[[i%2?right:left,y],[i%2?left:right,y]])
assert.equal(rows.length,4)
const percents=route.map(([x,y])=>progress(x,y))
assert.equal(percents[0],0)
assert.equal(percents.at(-1),100)
assert.ok(percents.every((n,i)=>!i||n>percents[i-1]))
assert.ok(progress(right,700)>progress(right,782))
assert.ok(progress(800,609)>progress(1000,609))
const spin={...spawn(2),x:sweepers[0][0],y:sweepers[0][1]}
const clear={...spin,jump:.7}
step(spin,0,0,false,1,.016)
assert.equal(spin.hit,1)
step(clear,0,0,false,1,.016)
assert.equal(clear.hit,-1)
const dash=spawn(2)
step(dash,1,0,false,1,.016,true)
assert.equal(dash.charged,5)
step(dash,1,0,false,2,.016,true)
assert.equal(dash.charged,5)
const blocked=spawn(1)
for(let i=0;i<180;i++)step(blocked,1,0,false,i/60,1/60)
assert.equal(blocked.x,377)
const server=relay(),ids=['a','b','c','d','e'],epoch=4,now=Date.now()
const g={epoch,session:{ids,kind:'circuit',duration:60,ends:now+60000}}
const observe=(me)=>server.observe({g,me,rev:1,now},'key-'+me)
let frame
try{
 ids.forEach(observe)
 server.stream({url:'/circuit?epoch=4'},{writeHead(){},on(){},end(){},write(s){if(s.startsWith('data:'))frame=JSON.parse(s.slice(6))}})
 const cmd={epoch,x:1,y:0,seq:now}
 assert.ok(!server.input({...cmd,key:'unknown'}))
 ids.forEach((id,i)=>{
 const key='key-'+id
 assert.ok(server.input({...cmd,key,jump:i===1?now:0,dash:i===2?now:0}))
 assert.ok(!server.input({...cmd,key}))
 assert.ok(!server.input({...cmd,key,seq:now+1,epoch:3}))
 })
 await wait(200)
 assert.ok(frame.players.every(b=>b.x>left))
 assert.ok(frame.players[1].z>0)
 assert.ok(frame.players[2].boost>0)
 assert.equal(frame.players[0].z,0)
 await wait(700)
 assert.ok(frame.players.every(b=>Math.abs(b.dx)<1))
 assert.ok(!JSON.stringify(frame).includes('key-'))
 console.log('All spawns finish, gates block, five paired controls stream, stale controls expire')
}finally{server.stop()}

const {createServer}=await import('node:http')
const {once}=await import('node:events')
const {WebSocket}=await import('ws')
const {attachControls}=await import('./controls.mjs')
const web=createServer(),socketRace=relay(),pads=[]
attachControls(web,socketRace)
web.listen(0,'127.0.0.1')
await once(web,'listening')
const addr='127.0.0.1:'+web.address().port
try{
 const t=Date.now()
 const state={epoch,session:{...g.session,ends:t+60000}}
 ids.forEach(me=>socketRace.observe({g:state,me,rev:1,now:t},'key-'+me))
 await Promise.all(ids.map(async id=>{
 const ws=new WebSocket('ws://'+addr+'/stick',{origin:'http://'+addr})
 pads.push(ws)
 await once(ws,'open')
 const payload={epoch,seq:t,x:1,y:0,key:'key-'+id}
 for(const expected of [true,false]){
 ws.send(JSON.stringify(payload))
 const [data]=await once(ws,'message')
 assert.deepEqual(JSON.parse(data),{seq:t,ok:expected})
 }
 }))
 console.log('Five simultaneous WebSocket controls acknowledged and duplicate packets rejected')
}finally{
 pads.forEach(ws=>ws.terminate())
 socketRace.stop()
 web.close()
}

const {drive,kartStart,road,laps,lap,finishLine,pads:flames,grid,slipstream}=await import('./app/kart.ts')
for(let i=0;i<24;i++){
 const k=kartStart(i)
 let won=false
 for(let n=0;n<6000&&!won;n++)won=drive(k,0,0,true,n/60,1/60,true)
 assert.ok(won&&k.d===3*lap)
}
assert.equal(laps,3)
assert.equal(finishLine,3*lap)
for(let i=0;i<lap;i+=.25){
 const a=road(i),b=road(i+.25)
 assert.ok(a.width>1&&Math.hypot(a.x-b.x,a.z-b.z)<.38)
 assert.ok(Math.cos(a.yaw-b.yaw)>.97)
 for(const lane of [-7.2,7.2]){
 const p=road(i,lane),q=road(i+.25,lane)
 assert.ok((q.x-p.x)*Math.cos(p.yaw)+(q.z-p.z)*Math.sin(p.yaw)>0)
 }
}
{
 // No gas, no go. Gas moves, lifting off coasts, pulling back brakes harder.
 const k=kartStart(1)
 for(let n=0;n<60;n++)drive(k,0,0,false,n/60,1/60,true)
 assert.equal(k.v,0)
 for(let n=0;n<60;n++)drive(k,.6,0,true,1+n/60,1/60,true)
 assert.ok(k.v>15&&k.lane>0&&k.boost===0)
 const coast={...k},stop={...k}
 for(let n=0;n<30;n++){drive(coast,0,0,false,2+n/60,1/60,true);drive(stop,0,1,false,2+n/60,1/60,true)}
 assert.ok(coast.v<k.v&&stop.v<coast.v)
 // Flame pads sit on the road, clear of the grid, and boost a kart that drives over one.
 assert.equal(flames.length,8)
 for(const p of flames){
 assert.ok(p.d>20&&p.d<lap-20&&Math.abs(p.lane)<5)
 const miss={...kartStart(0),d:p.d+lap,lane:p.lane>0?p.lane-6:p.lane+6,v:25},hit={...miss,lane:p.lane}
 drive(miss,0,0,true,5,1/60,true);drive(hit,0,0,true,5,1/60,true)
 assert.ok(hit.boost>5&&miss.boost===0)
 }
 assert.equal(grid,8)
}
for(const lane of [-7,0,7]){
 const start=road(0,lane),end=road(lap,lane)
 assert.ok(Math.hypot(start.x-end.x,start.z-end.z)<1e-5)
}
const tow=[{...kartStart(0),d:6,v:25},kartStart(0)]
slipstream(tow)
assert.ok(tow[1].draft&&!tow[0].draft)
const kartRace=relay(),stamp=Date.now()
try{
 const ids=Array.from({length:12},(_,i)=>String(i))
 // Karts hold on the grid until the lights go out.
 ids.forEach(me=>kartRace.observe({g:{epoch,session:{ids,kind:'kart',duration:100,ends:stamp+100000-grid*1000+900}},me,rev:1,now:stamp},'pilot-'+me))
 kartRace.stream({url:'/circuit?epoch=4'},{writeHead(){},on(){},end(){},write(s){if(s.startsWith('data:'))frame=JSON.parse(s.slice(6))}})
 ids.forEach((id,i)=>assert.ok(kartRace.input({epoch,key:'pilot-'+id,x:i===0?.5:0,y:0,seq:stamp,gas:i!==2})))
 await wait(240)
 assert.ok(frame.t<grid&&frame.players.every(k=>k.v===0&&k.d<=0))
 await wait(700)
 ids.forEach((id,i)=>assert.ok(kartRace.input({epoch,key:'pilot-'+id,x:i===0?.5:0,y:0,seq:stamp+1,gas:i!==2})))
 await wait(300)
 assert.ok(frame.t>grid&&frame.players.every((k,i)=>i===2?k.v===0:k.v>0))
 assert.equal(frame.players.length,12)
 assert.ok(frame.players[0].lane>kartStart(0).lane)
 assert.ok(frame.players[1].d>frame.players[2].d)
 const speed=frame.players[1].v
 await wait(245)
 assert.ok(frame.players[1].v>speed,'a short radio gap must not brake a held pedal')
 await wait(955)
 assert.ok(frame.players.every(k=>k.v<1))
 console.log('Kart race, 24 three-lap finishes, gas, flame pads, grid hold, drafting, twelve controls and disconnect braking passed')
}finally{kartRace.stop()}

// A lost release, a second thumb and failed capture must never block the next press.
const {bindStick}=await import('./app/stick.ts')
const point=(type,pointerId,clientX=100,clientY=100)=>Object.assign(new Event(type),{pointerId,clientX,clientY,pointerType:'touch'})
globalThis.window=new EventTarget()
globalThis.document=new EventTarget()
const knob={style:{}}
const pad=Object.assign(new EventTarget(),{
 querySelector:()=>knob,
 getBoundingClientRect:()=>({left:0,top:0,width:200,height:200}),
 setPointerCapture(){throw Error('capture unavailable')}
})
let stick
const detach=bindStick(pad,(x,y)=>stick=[x,y])
pad.dispatchEvent(point('pointerdown',1,195))
assert.equal(stick[0],1)
window.dispatchEvent(point('pointerup',2))
assert.equal(stick[0],1)
pad.dispatchEvent(point('pointerdown',3,0))
assert.equal(stick[0],-1)
pad.dispatchEvent(point('lostpointercapture',1))
assert.equal(stick[0],-1)
window.dispatchEvent(point('pointermove',3,100,0))
assert.equal(stick[1],-1)
window.dispatchEvent(point('pointercancel',3))
assert.deepEqual(stick,[0,0])
for(const reason of ['blur','orientationchange','pagehide']){
 pad.dispatchEvent(point('pointerdown',5,0))
 window.dispatchEvent(new Event(reason))
 assert.deepEqual(stick,[0,0])
}
pad.dispatchEvent(point('pointerdown',6,0))
document.hidden=true
document.dispatchEvent(new Event('visibilitychange'))
assert.deepEqual(stick,[0,0])
detach()
pad.dispatchEvent(point('pointerdown',7,0))
assert.deepEqual(stick,[0,0])
delete globalThis.window
delete globalThis.document
for(const map of tracks)for(const [i,[x,y]] of map.posts.entries()){
 const racer={...spawn(0),x:x+(i%2?68:-68),y:y+119}
 for(let j=0;j<20;j++)step(racer,0,-1,false,1+j/60,1/60,false,map)
 assert.ok(racer.y<y+80,map.name+' corner '+i)
}
console.log('Pointer recovery, multitouch, failed capture, backgrounding and 12 corner entries passed')
