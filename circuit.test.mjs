import assert from 'node:assert/strict'
import {relay} from './circuit.mjs'
import {spawn,step,gates,bumpers} from './app/course.ts'
import {setTimeout as wait} from 'node:timers/promises'

for(let i=0;i<24;i++){
 const b=spawn(i)
 let won=false
 for(let j=0;j<3600&&!won;j++){
 const up=b.cp===0&&b.x>=1080||b.cp===1&&b.x<=120
 const x=up?0:b.cp===1?-1:1,y=up?-1:0
 const jump=[...gates,...bumpers].some(([gx,gy])=>(gx-b.x)*x>35&&(gx-b.x)*x<67&&Math.abs(gy-b.y)<75)
 won=step(b,x,y,jump,j/60,1/60)
 }
 assert.ok(won,'Spawn '+i+' can finish')
}
const blocked=spawn(1)
for(let i=0;i<180;i++)step(blocked,1,0,false,i/60,1/60)
assert.equal(blocked.x,347)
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
 assert.ok(server.input({...cmd,key,jump:i===1?now:0}))
 assert.ok(!server.input({...cmd,key}))
 assert.ok(!server.input({...cmd,key,seq:now+1,epoch:3}))
 })
 await wait(200)
 assert.ok(frame.players.every(b=>b.x>78))
 assert.ok(frame.players[1].z>0)
 assert.equal(frame.players[0].z,0)
 await wait(700)
 assert.ok(frame.players.every(b=>Math.abs(b.dx)<1))
 assert.ok(!JSON.stringify(frame).includes('key-'))
 console.log('All spawns finish, gates block, five paired controls stream, stale controls expire')
}finally{server.stop()}
