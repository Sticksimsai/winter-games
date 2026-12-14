const fs=require('fs'), ts=require('typescript'),assert=require('assert')
function load(file,modules){let out={};new Function('exports','require',ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(out,x=>modules[x]);return out}
let row
const db={insert:()=>({values:x=>({onConflictDoNothing(){row??=x}})}),select:()=>({from:()=>({where:()=>row?[{...row}]:[]})}),update:()=>({set:x=>({where:([id,rev])=>{if(row.rev!==rev)return {meta:{changes:0}}; Object.assign(row,x);return {meta:{changes:1}}}})})}
const hostCode=crypto.randomUUID()
const env={AMIN_ADMIN:hostCode}
const api=load('app/api/game/route.ts',{'cloudflare:workers':{env},'../../../db':{getDb:()=>db},'../../../db/schema':{rooms:{}},'drizzle-orm':{and:(...args)=>args,eq:(a,b)=>b},'../../game':load('app/game.ts')})
let [host,a,b]=Array.from({length:3},()=>crypto.randomUUID())
let cookie=''
async function call(act,key=host,data={}){
 const r=await api.POST({headers:new Headers({cookie:key===host?cookie:''}),json:()=>({key,act,...data})})
 if(key===host&&r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 return r.json()
}
;(async()=>{
await sessionRegression()
assert.equal((await call('read')).g.players[0].score,0)
const match={round:1,results:{'0':'W','1':'D','2':'L'}}
assert.ok((await call('record',a,match)).error)
assert.ok((await call('login',a,{code:'test'})).error)
assert.ok((await call('login',host,{code:hostCode})).host)
for(const act of ['score','award','undo','restart','mode','empty','record'])assert.ok((await call(act,a,match)).error)
for(const act of ['score','award'])assert.ok((await call(act)).error)
assert.ok((await call('record',host,{round:1,results:{'0':33}})).error)
let pair=await Promise.all([call('record',host,match),call('record',host,match)])
assert.equal(pair.filter(r=>r.error).length,1)
let g=(await call('read',a)).g
assert.deepEqual(g.players.map(p=>p.score),[3,1,0,0,0,0])
assert.equal(g.players[2].form.length,1)
assert.equal(g.players[3].form.length,0)
assert.equal((await call('undo',host,{match:g.history[0].id})).g.players[0].score,0)
await call('claim',a,{pid:'1'});await call('claim',b,{pid:'2'})
const settings={kind:'buzz',duration:30,question:'Ready?',ids:['1','2'],epoch:(await call('read')).g.epoch}
assert.ok((await call('start',a,settings)).error)
const {epoch}=(await call('start',host,settings)).g
assert.equal((await Promise.all([call('buzz',a,{epoch}),call('buzz',b,{epoch})])).filter(r=>r.error).length,1)
assert.equal((await call('read')).g.players[1].score,0)
assert.ok((await call('read')).g.winner)
await call('close',host,{epoch})
async function start(kind,ids=settings.ids){
 return (await call('start',host,{...settings,kind,ids,epoch:(await call('read')).g.epoch,options:['a','b','c','d']})).g.epoch
}
const textEpoch=await start('text')
assert.ok((await call('buzz',a,{epoch:textEpoch})).error)
const post={epoch:textEpoch,answer:'a private answer'}
assert.equal((await call('answer',a,post)).g.session.answers['1'],post.answer)
assert.ok((await call('answer',a,post)).error)
assert.ok(!JSON.stringify(await call('read',b)).includes(post.answer))
assert.equal((await call('read',host,{adminView:true})).g.session.answers['1'],post.answer)
await call('stop',host,{epoch:textEpoch})
assert.ok((await call('answer',b,post)).error)
await call('close',host,{epoch:textEpoch})
const choice=await start('choice',['1'])
assert.ok((await call('answer',b,{epoch:choice,answer:'A'})).error)
assert.ok((await call('answer',a,{epoch:choice,answer:'E'})).error)
assert.equal((await call('answer',a,{epoch:choice,answer:'C'})).g.open,false)
const replay=(await call('replay',host,{epoch:choice})).g
assert.ok((await call('answer',a,{epoch:choice,answer:'A'})).error)
const saved=Date.now
Date.now=()=>replay.session.ends
assert.ok((await call('answer',a,{epoch:replay.epoch,answer:'D'})).error)
Date.now=saved
await call('close',host,{epoch:replay.epoch})
assert.equal((await call('leave',b)).me,'')
console.log('Private text and ABCD submissions, roster checks, replay, timeout and leave passed')
const admin=async(act,data={})=>{
 const {epoch,spin}= (await call('read')).g
 const response=await call(act,host,{epoch,spin,...data})
 assert.ifError(response.error)
 return response.g
}
let lobby=await admin('mode',{mode:2})
const names=['Hawks','Lions','Bears']
assert.ok((await call('configure',a,{names,epoch:lobby.epoch})).error)
assert.ok((await call('configure',host,{names:['ABC',' abc '],epoch:lobby.epoch})).error)
lobby=await admin('configure',{names})
assert.equal(lobby.mode,1)
const draw={spin:0,epoch:lobby.epoch}
assert.ok((await call('spin',host,draw)).error)
for(const pid of ['0','2','3','4'])await call('claim',crypto.randomUUID(),{pid})
assert.ok((await call('spin',a,draw)).error)
await admin('spin')
assert.ok((await call('spin',host,draw)).error)
assert.ok((await call('ready',host,draw)).error)
for(let i=1;i<5;i++)lobby=await admin('spin')
assert.deepEqual(lobby.teams.map(t=>t.length),[2,2,1])
assert.ok(!lobby.teams.flat().includes('5'))
await call('claim',crypto.randomUUID(),{pid:'5'})
await admin('spin')
lobby=await admin('ready')
assert.deepEqual(lobby.teams.map(t=>t.length),[2,2,2])
assert.equal(new Set(lobby.teams.flat()).size,6)
assert.ok((await call('start',host,{...settings,epoch:lobby.epoch})).error)
await start('buzz',lobby.teams.flat())
const results={}
lobby.teams.forEach((t,i)=>t.forEach(id=>results[id]=['W','D','L'][i]))
const scored=await admin('record',{results,round:lobby.round})
lobby.teams.forEach((t,i)=>t.forEach(id=>assert.equal(scored.players.find(p=>p.id===id).score,[3,1,0][i])))
await admin('mode',{mode:2})
assert.equal((await admin('configure',{names:[]})).mode,2)
console.log('Team names, admin access, balanced draft, late arrivals, team scoring and solo setup passed')
await call('logout')
assert.ok((await call('record',host,match)).error)
env.AMIN_ROSTER=Array.from({length:12},(_,i)=>'Player '+i).join(',')
assert.equal((await call('read')).g.players.length,6)
row=undefined
const seeded=await call('read')
assert.deepEqual(seeded.g.players.map(x=>x.face),Array.from({length:12},(_,i)=>48000+i))
assert.equal((await call('read')).rev,seeded.rev)
assert.equal((await call('claim',a,{pid:'family-7'})).me,'family-7')
const before=JSON.parse(row.data)
before.players.pop()
delete before.rosterVersion
before.history.push({round:1,results:{'family-7':'W'}})
row.data=JSON.stringify(before)
const after=await call('read',a)
assert.equal(after.g.players.length,12)
assert.equal(after.me,'family-7')
assert.equal(after.g.players[7].score,3)
assert.equal(after.g.players[11].face,48011)
console.log('League scoring, permissions, undo, concurrent results, buzzers, wheel and logout passed')
})()
// Run the actual gateway handler in memory with a transport that drops all
// upstream cookies, so only the Render-facing cookie survives each poll.
async function sessionRegression(){
 const {Readable}=require('node:stream')
 let handle
 const source=fs.readFileSync('render-server.mjs','utf8').replace(/^import .*$/gm,'')
 const transport=async(url,init)=>{
 const upstream=await api.POST(new Request(url,{...init,headers:{'Content-Type':'application/json'}}))
 return new Response(await upstream.text(),{status:upstream.status})
 }
 new Function('createServer','fetch',source)(fn=>{handle=fn;return {listen(){}}},transport)
 async function request(body,session=''){
 const req=Readable.from([JSON.stringify({key:host,adminView:true,...body})])
 Object.assign(req,{url:'/api/game',method:'POST',headers:{cookie:session,'content-type':'application/json'}})
 let set='',result
 await handle(req,{setHeader(k,v){if(k==='Set-Cookie')set=v},writeHead(){return this},end(v){result=JSON.parse(v)}})
 return {set,result}
 }
 const login=await request({act:'login',code:hostCode})
 assert.ok(login.set.includes('HttpOnly')&&login.set.includes('Secure'))
 assert.ok(!login.result.sessionProof)
 const jar=login.set.split(';')[0]
 for(let i=0;i<15;i++)assert.ok((await request({act:'read'},'other=x; '+jar)).result.host)
 assert.ok(!(await request({act:'read'})).result.host)
 assert.ok((await request({act:'logout'},jar)).set.includes('Max-Age=0'))
 const fallback=await request({act:'login',memoryOnly:true,code:hostCode})
 const proof=fallback.result.sessionProof
 assert.ok(proof&&!fallback.set)
 for(let i=0;i<15;i++)assert.ok((await request({act:'read',memoryOnly:true,sessionProof:proof})).result.host)
 assert.ok(!(await request({act:'read',memoryOnly:true,sessionProof:proof+'x'})).result.host)
 const now=Date.now
 Date.now=()=>now()+13*3600000
 try{assert.ok(!(await request({act:'read'},jar)).result.host)}finally{Date.now=now}
 console.log('Session transport, 30 refreshes, cookie fallback, logout and expiry passed')
}
