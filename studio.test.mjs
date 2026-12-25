import assert from 'node:assert/strict'
import {studio} from './studio.mjs'
import {readFileSync} from 'node:fs'
import {beat} from './app/pulse.js'

let now=100000,rev=0,epoch=0
const game=studio(()=>now)
const ids=Array.from({length:12},(_,i)=>'family-'+i)
function start(kind,teams=[]){
 const session={kind:kind==='price'?'text':kind,question:kind==='price'?'#price':'',duration:180,startAt:0,ends:0,ids}
 const g={epoch:++epoch,session,teams,names:teams.map((_,i)=>'Team '+i)}
 game.observe({rev:++rev,g,host:true},'screen')
 assert(!game.peek())
 session.startAt=now+3300;session.ends=session.startAt+180000
 game.observe({rev:++rev,g,host:true},'screen')
 assert(!game.act({key:ids[0],epoch,events:[]}))
 now=session.startAt;delete session.startAt
 rev++
 for(const me of ids)game.observe({rev,g,me},me)
 return g
}
const event=(key,seq,symbol,ms=now-game.peek().start)=>game.act({key,epoch,events:[{seq,key:symbol,ms}]})
const teams=[ids.slice(0,5),ids.slice(5)]
start('bash',teams)
const base=now
for(let index=0;index<16;index++){
 const start=index<12?index*1150:13800+(index-12)*850
 now=base+start+Math.round(beat(start).center*(index<12?1150:850))
 for(const key of ids){
 event(key,index,0)
 event(key,index,0)
 event(key,index+1,0)
 }
 assert.equal(game.peek().rank[0].n,(index+1)*5)
 assert.equal(game.peek().rank[1].n,(index+1)*5)
}
now=base+180001;game.tick()
assert.equal(game.peek().phase,'final')
start('bash',teams)
for(let i=0;i<9;i++){
 const elapsed=i*1150+Math.round(beat(i*1150).center*1150)
 now=game.peek().start+elapsed
 for(const key of teams[0])event(key,i,0)
}
assert.equal(game.peek().phase,'final')
assert.equal(game.peek().rank[0].n,45)
const g=start('race')
assert(!game.act({key:'screen',epoch,total:1}))
assert(!game.act({key:ids[0],epoch:epoch-1,total:1}))
assert(!game.act({key:ids[0],epoch,total:100}))
for(let total=1;total<=100;total++){
 now+=70
 assert(game.act({key:ids[0],epoch,total,chain:total}))
 assert(!game.act({key:ids[0],epoch,total}))
}
assert.equal(game.peek().rank[0].n,100)
assert.equal(game.peek().rank[1].n,0)
assert.equal(game.peek().phase,'final')
start('race')
now+=600
for(const key of ids){
 assert(game.act({epoch,key,total:5,chain:5}))
 assert(!game.act({epoch,key,total:3}))
 assert(!game.act({epoch,key,total:5}))
}
assert(game.peek().runs.every(r=>r.n===5&&r.best===5))
const catalogue=readFileSync('app/api/game/picture.ts','utf8')
game.observe({rev:rev-1,g,me:ids[0]},ids[0])
assert.equal(game.peek().epoch,epoch)
for(let k=0;k<12;k++){
 start('price',k%2?teams:[])
 let previous=Infinity
 const used=new Set()
 for(let round=0;round<9;round++){
 const before=game.peek()
 assert.equal(before.phase,'play')
 assert.equal(before.round,round)
 assert.equal(before.items.at(-1).price,undefined)
 for(const item of before.items){assert(catalogue.includes(item.img));assert(!used.has(item.img));used.add(item.img)}
 for(const [i,key] of ids.entries()){
 const vote=round===8?i*25:i%2
 assert(game.act({epoch,key,vote,round}))
 assert(!game.act({epoch,key,vote:vote?0:1,round}))
 }
 assert(game.peek().runs.every(r=>r.locked&&r.vote===undefined))
 now=game.peek().until;game.tick()
 const after=game.peek()
 assert.equal(after.phase,'reveal')
 if(round<8){
 const [a,b]=after.items
 const gap=Math.max(a.price,b.price)/Math.min(a.price,b.price)-1
 assert(gap>0&&gap<previous)
 previous=gap
 if(round===7)assert(gap<.035)
 assert.equal(after.runs.filter(r=>r.delta).length,6)
 assert.equal(Math.max(...after.runs.map(r=>r.delta)),round<4?1:2)
 }else assert.equal(Math.max(...after.runs.map(r=>r.delta)),4)
 assert(!game.act({epoch,key:ids[0],vote:0,round}))
 now=after.until;game.tick()
 }
 assert.equal(used.size,17)
 assert.equal(game.peek().phase,'final')
}
start('price')
now+=11001;game.tick()
assert(game.peek().runs.every(r=>!r.n))
game.stop()
console.log('Studio passed · 12 players, unequal teams, duplicate batches, timing changes, private picks and 12 full price shows')
