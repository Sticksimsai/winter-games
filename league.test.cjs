const fs=require('fs'), ts=require('typescript'),assert=require('assert')
function load(file,modules){let out={};new Function('exports','require',ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(out,x=>modules[x]);return out}
let row
{
 const {initial,standings}=load('app/game.ts')
 const g=structuredClone(initial)
 const p=g.players[0]
 p.openingPoints=17
 g.history.push({results:{[p.id]:'W'}})
 standings(g);standings(g)
 assert.equal(p.score,20)
 assert.deepEqual(p.form,['W'])
 g.history.pop();standings(g)
 assert.equal(p.score,17)
 assert.deepEqual(p.form,[])
}
const db={insert:()=>({values:x=>({onConflictDoNothing(){row??=x}})}),select:()=>({from:()=>({where:()=>row?[{...row}]:[]})}),update:()=>({set:x=>({where:([id,rev])=>{if(row.rev!==rev)return {meta:{changes:0}}; Object.assign(row,x);return {meta:{changes:1}}}})})}
const {signature}=load('app/sound.ts',{react:{}})
const sounds=Array.from({length:24},(_,i)=>signature(i))
assert.equal(new Set(sounds.map(x=>[x.base,x.voice,...x.riff].join(','))).size,24)
// Simulate a mobile browser whose audio clock is suspended on the first tap.
{
 const notes=[],pulses=[]
 class Audio {
  state='suspended';currentTime=0
  async resume(){await Promise.resolve();this.state='running'}
  createOscillator(){return {frequency:{},connect(){},start(){notes.push(this.frequency.value)},stop(){}}}
  createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
 }
 const hooks={useRef:current=>({current}),useEffect(){},useState:x=>[x,()=>{}]}
 const output={}
 const browser={AudioContext:Audio}
 const device={vibrate:v=>pulses.push(v)}
 new Function('exports','require','window','navigator',ts.transpile(fs.readFileSync('app/sound.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(output,()=>hooks,browser,device)
 const tap=enabled=>output.useShowAudio({epoch:0},false,enabled,0).phoneBuzz(1)
 tap(true)
 assert.deepEqual(notes,[82,...sounds[1].riff.map(x=>x*sounds[1].base)])
 assert.deepEqual(pulses,[[100,40,90]])
 tap(false)
 assert.equal(notes.length,4)
 browser.AudioContext=undefined
 device.vibrate=()=>{throw Error('unsupported')}
 assert.doesNotThrow(()=>tap(true))
 console.log('Mobile first-tap sound, haptics, mute and unsupported-device fallback passed')
}
{
 const {newBoard,move,winningLine,current}=load('app/game.ts')
 const session=kind=>({kind,board:newBoard([['a','b'],['c','d']])})
 const grid=session('grid')
 for(const i of [0,1,2,4,3,5,7,6,8])assert.ok(move(grid,i))
 assert.deepEqual(grid.board.winners,[0,1])
 assert.equal(winningLine(grid.board.cells),undefined)
 const dots=session('dots')
 for(const i of [0,1,2,3,6,8,7])assert.ok(move(dots,i))
 assert.equal(dots.board.closedBoxes,2)
 assert.equal(dots.board.points[0],2)
 assert.equal(current(dots.board),'a')
 console.log('Draw, double box and teammate rotation passed')

}
const hostCode=crypto.randomUUID()
const env={AMIN_ADMIN:hostCode}
const arena=load('app/api/game/arena.ts',{'../../arena':load('app/arena.ts')})
{
 const {courses,initialAim,putt}=load('app/arena.ts')
 const room={vault:{}},rotation=[]
 for(let i=0;i<5;i++){
 const party={}
 arena.deal(room,{kind:'golf',party,ids:['p']})
 rotation.push(party.course)
 const ball=party.balls[0],[heading,strength]=initialAim(ball,party.course)
 const shot=putt(ball,party.course,heading*Math.PI/180,strength/100,0)
 assert.ok(shot.x>ball.x+200&&shot.y>=13&&shot.y<=437)
 }
 assert.deepEqual(rotation,[0,1,2,3,0])
 console.log('Four courses rotate back to the first with valid opening shots')
}
const api=load('app/api/game/route.ts',{'./picture':load('app/api/game/picture.ts'),'./arena':arena,'./party':load('app/api/game/party.ts',{'./arena':arena,'../../game':load('app/game.ts')}),'cloudflare:workers':{env},'../../../db':{getDb:()=>db},'../../../db/schema':{rooms:{}},'drizzle-orm':{and:(...args)=>args,eq:(a,b)=>b},'../../game':load('app/game.ts')})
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
{
 const saved={...row},room=JSON.parse(row.data)
 const {recordStats}=load('app/game.ts')
 room.players[0].openingPoints=47
 room.round=29
 row.data=JSON.stringify(room)
 const data={pid:room.players[0].id,prior:{wins:15,draws:2,losses:3}}
 assert.equal(recordStats(room.players[0]).wins,'10+')
 assert.equal(recordStats(room.players[0]).played,'17+')
 assert.ok((await call('prior',a,data)).error)
 for(const prior of [{wins:14,draws:2,losses:3},{wins:15,draws:2,losses:12},{wins:15,draws:2,losses:-1}])assert.ok((await call('prior',host,{...data,prior})).error)
 const p=(await call('prior',host,data)).g.players[0]
 assert.equal(p.score,47)
 assert.equal(recordStats(p).played,'20')
 const updated=(await call('record',host,{...match,round:29})).g.players[0]
 assert.equal(updated.score,50)
 assert.equal(recordStats(updated).wins,'16')
 assert.equal(recordStats(updated).played,'21')
 assert.equal((await call('restart')).g.players[0].prior,undefined)
 row=saved
}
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
const settings={kind:'buzz',duration:60,question:'Ready?',ids:['1','2'],epoch:(await call('read')).g.epoch}
{
 const backup=structuredClone(row),clock=Date.now
 try{
 const start=await call('start',host,{...settings,kind:'text',duration:180,question:'#price',rounds:1,adminView:true})
 assert.equal(start.g.session.question,'#price')
 const {epoch,round}=start.g
 const ready=await call('countdown',host,{epoch,question:'#price'})
 Date.now=()=>ready.g.session.startAt+100
 assert.equal((await call('read',a)).g.session.question,'#price')
 const score={round,epoch,results:{'1':'W','2':'L'}}
 assert((await call('record',a,score)).error)
 const end=await call('record',host,score)
 assert.equal(end.g.players[1].score,3)
 assert.equal(end.g.players[2].score,0)
 assert((await call('record',host,score)).error)
 }finally{row=backup;Date.now=clock}
}
{
 const snapshot=structuredClone(row),state=JSON.parse(row.data)
 state.names=['Coral','Jade'];state.mode=2;state.teams=[['1'],['2']]
 row.data=JSON.stringify(state)
 const start=await call('start',host,{...settings,kind:'who'})
 assert(!start.error,start.error)
 const epoch=start.g.epoch
 const move=(key,answer,index,moves)=>call('mystery',key,{phoneView:true,epoch,answer,index,moves})
 assert.equal(new Set(start.g.session.who.order).size,30)
 assert.deepEqual((await move(a,'pick',3,0)).g.session.who.secrets,[3,-1])
 assert.deepEqual((await move(b,'pick',4,0)).g.session.who.secrets,[-2,4])
 assert.deepEqual((await call('read',host,{adminView:true})).g.session.who.secrets,[-2,-2])
 assert.ok((await move(b,'flip',1,2)).error)
 assert.deepEqual((await move(a,'flip',1,2)).g.session.who.out,[[1],[]])
 assert.ok((await move(a,'pass',1,2)).error)
 assert.equal((await move(a,'pass',1,3)).g.session.who.turn,1)
 assert.equal((await move(b,'guess',3,4)).g.session.who.winner,1)
 assert.equal((await call('award',host,{epoch,pid:'2',round:state.round})).g.players[2].score,3)
 row=snapshot
}

{
 const snapshot=structuredClone(row),now=Date.now
 let time=now()
 Date.now=()=>time
 try{
 const start=(kind)=>call('start',host,{...settings,epoch:JSON.parse(row.data).epoch,kind,rounds:2})
 const {g:tray}=await start('memory'),epoch=tray.epoch
 assert.equal(tray.session.duration,90)
 assert.deepEqual(tray.session.options,[])
 const launch=(await call('countdown',host,{epoch})).g.session
 time=launch.startAt
 const seen=(await call('read',a)).g.session
 assert.equal(new Set(seen.options).size,24)
 assert(!seen.pictureIds&&!seen.report)
 const save=(key,answer,index=1)=>call('remember',key,{index,epoch,answer})
 time+=29999
 assert.ok((await save(a,'key')).error)
 assert.ok((await call('answer',a,{epoch,answer:'key'})).error)
 time++
 const pic=load('app/api/game/picture.ts')
 assert.ok((await call('remember',a,{epoch,index:1,answer:'',note:'<svg>'})).error)
 const note='A00aAbCd.0_2a'
 assert.equal((await call('remember',a,{epoch,index:1,answer:'',note})).g.session.notes['1'],note)
 assert(!(await call('read',b)).g.session.notes['1'])
 const bank=JSON.parse(fs.readFileSync('app/api/game/picture.ts','utf8').split('const clues=')[1].split('export function visual')[0])
 const categories=load('app/game.ts').pictureCategories
 assert.equal(categories.length,8)
 assert.equal(new Set(bank.map(q=>q.answer.toLowerCase())).size,bank.length)
 assert.equal(new Set(bank.map(q=>q.photos.slice().sort().join())).size,bank.length)
 for(const q of bank){
 assert.match(q.answer,/^[a-z]+$/i)
 assert.equal(q.photos.length,3)
 assert.equal(new Set(q.photos).size,3)
 for(const url of q.photos){
 assert.match(url,/^\/clue-[a-e]\.webp#([0-9]|[12][0-9]|3[0-5])$/)
 assert(fs.existsSync('public'+url.split('#')[0]))
 }
 }
 const history={}
 for(const category of categories){
 const q={kind:'rebus',category,rounds:10},seen=new Set()
 for(let leg=1;leg<=10;leg++){
 assert(pic.dealPictures(q,history,leg))
 const x=pic.pictureView(q,time,true)
 assert.equal(x.level,1+Math.floor((leg-1)*4/9))
 assert.equal(x.category,category)
 assert(!seen.has(x.solution))
 seen.add(x.solution)
 }
 }
 const mixed={kind:'rebus',rounds:10},mixedSeen=new Set()
 for(let i=0;i<10;i++){
 mixed.category=categories[i%2]
 assert(pic.dealPictures(mixed,history,i+1))
 const x=pic.pictureView(mixed,time,true)
 assert.equal(x.category,mixed.category)
 assert(!mixedSeen.has(x.solution))
 mixedSeen.add(x.solution)
 }
 const deck=pic.pictureView({kind:'memory',pictureIds:Array.from({length:61},(_,i)=>i),stopped:true,ids:[]},time).report.labels
 const ids=['apple','strawberry','milk','sofa','cucumber','spoon','coffee','phone case','knife','potato'].map(x=>deck.indexOf(x))
 assert(!ids.includes(-1))
 assert.equal(pic.mark('aple, strawbery milk couch; cucumbr spoone cofee phone case nife potatoes',ids).hits.length,10)
 assert.equal(pic.mark('apple, apples, APPLE, aple, sofa and couch',ids).hits.length,2)
 assert.equal(pic.mark('banana dog cupboard lamp pan stone',ids).hits.length,0)
 for(let i=0;i<deck.length;i++)assert.equal(pic.mark(deck[i],[i]).hits.length,1,deck[i])
 const labels=pic.pictureView({...JSON.parse(row.data).session,stopped:true},time).report.labels
 const answer=labels[0]+', '+labels[0].toUpperCase()+'\n'+labels[1]
 assert.equal((await save(a,answer,2)).g.session.options.length,0)
 assert.equal((await save(a,'old')).g.session.answers['1'],answer)
 assert.equal((await save(b,labels[0])).g.session.answers['1'],undefined)
 assert.deepEqual((await call('read',host,{adminView:true})).g.session.answers,{})
 const data={epoch,round:tray.round}
 assert.ok((await call('pictureScore',host,data)).error)
 time=launch.ends
 assert.ok((await save(b,answer,3)).error)
 const report=(await call('read')).g.session.report
 assert.deepEqual(report.scores.map(x=>x.hits.length),[2,1])
 assert.ok((await call('pictureScore',a,data)).error)
 const update={epoch,pid:'2',index:2,easy:false}
 assert.ok((await call('reviewItem',a,update)).error)
 const tied=(await call('reviewItem',host,update)).g.session.report
 assert.equal(tied.leaders.length,2)
 assert.ok((await call('reviewItem',host,update)).error)
 await call('reviewItem',host,{...update,easy:true})
 assert.deepEqual((await call('read',a)).g.session.report.scores[1].review,[])
 const result=(await call('pictureScore',host,data)).g
 assert.equal(result.players[1].score,3)
 assert.equal(result.session.leg,2)
 assert.equal(result.session.report,undefined)
 assert.ok((await call('pictureScore',host,data)).error)
 row=structuredClone(snapshot)
 const rebus=(await call('start',host,{...settings,epoch:JSON.parse(row.data).epoch,kind:'rebus',rounds:2,category:'History',adminView:true})).g
 assert.equal(rebus.session.category,'History')
 assert(!rebus.session.played)
 assert((await call('newPhotos',host,{epoch:rebus.epoch,category:'Unknown'})).error)
 const change=category=>call('newPhotos',host,{epoch:rebus.epoch,category,adminView:true})
 assert.equal((await change('Animals')).g.session.category,'Animals')
 const back=(await change('History')).g.session
 assert.notDeepEqual(back.options,rebus.session.options)
 const c=(await call('countdown',host,{epoch:rebus.epoch})).g.session
 time=c.startAt
 const puzzle=(await call('read',a)).g.session
 assert.equal(puzzle.options.length,3)
 assert.equal(puzzle.category,'History')
 assert(!puzzle.solution&&!puzzle.played&&!puzzle.labels)
 const admin=await call('read',host,{adminView:true})
 assert.equal(admin.g.session.solution.length,puzzle.letters)
 assert(!(await call('read',a,{adminView:true})).g.session.solution)
 assert((await call('letterHint',a,{epoch:rebus.epoch})).error)
 const hint=await call('letterHint',host,{epoch:rebus.epoch})
 assert.equal(hint.g.session.initial,admin.g.session.solution[0])
 const payload={epoch:rebus.epoch,round:rebus.round}
 assert.ok((await call('answer',a,{...payload,answer:'guess'})).error)
 await call('buzz',a,payload)
 await call('buzz',b,payload)
 assert.ok(!(await call('read',a)).g.session.solution)
 assert.ok((await call('award',host,{...payload,pid:'2'})).error)
 assert.equal((await call('incorrect',host,{...payload,pid:'1'})).g.winner,'2')
 const closed=(await call('read',host,{adminView:true})).g
 assert.equal(closed.session.solution,admin.g.session.solution)
 assert.equal(closed.players[2].score,0)
 assert(!(await call('read',b)).g.session.solution)
 const paused=structuredClone(row)
 const win=(await call('award',host,{...payload,pid:'2'})).g
 assert.equal(win.players[2].score,3)
 assert.ok(win.award.label.includes(' · '))
 row=paused
 assert.ok((await call('incorrect',host,{...payload,pid:'2'})).g.session.solution)
 const replay=(await call('replay',host,{epoch:rebus.epoch})).g
 assert.equal(replay.session.startAt,0)
 const next=(await call('countdown',host,{epoch:replay.epoch})).g.session
 time=next.startAt
 assert.notDeepEqual((await call('read',a)).g.session.options,puzzle.options)
 console.log('Memory study, recall, private saves, scoring, picture clues, ties and replay passed')
 }finally{row=snapshot;Date.now=now}
}
{
 const snapshot=structuredClone(row)
 const c=crypto.randomUUID()
 await call('claim',c,{pid:'3'})
 let test=(await call('start',host,{...settings,ids:['1','2','3']})).g
 const opts={epoch:test.epoch,pid:'1'}
 await call('buzz',a,opts);await call('buzz',b,opts)
 assert.ok((await call('kick',b,opts)).error)
 assert.ok((await call('kick',host,{...opts,epoch:-1})).error)
 const kicked=(await call('kick',host,opts)).g
 assert.deepEqual(kicked.session.ids,['2','3'])
 assert.equal(kicked.winner,'2')
 assert.equal((await call('read',a)).me,'')
 assert.ok((await call('buzz',a,opts)).error)
 assert.deepEqual(kicked.history,test.history)
 assert.deepEqual(kicked.players.map(x=>x.score),test.players.map(x=>x.score))
 assert.ok((await call('switch',b,{...opts,pid:'3'})).error)
 assert.equal((await call('switch',b,opts)).me,'1')
 assert.equal((await call('claim',a,{pid:'2'})).me,'2')
 assert.equal((await call('leave',a,opts)).me,'')
 assert.equal((await call('claim',a,{pid:'2'})).me,'2')
 await call('close',host,opts)
 test=(await call('start',host,{...settings,epoch:(await call('read')).g.epoch,kind:'cards',ids:['1','2','3']})).g
 const cards=(await call('kick',host,{epoch:test.epoch,pid:'1'})).g
 assert.deepEqual(cards.session.party.hands.map(h=>h.id),['2','3'])
 assert.equal((await call('kick',host,{epoch:test.epoch,pid:'2'})).g.session,undefined)
 await call('claim',a,{pid:'2'})
 test=(await call('start',host,{...settings,epoch:(await call('read')).g.epoch,kind:'golf',ids:['2','3']})).g
 const restarted=(await call('kick',host,{epoch:test.epoch,pid:'3'})).g
 assert.equal(restarted.session.startAt,0)
 assert.deepEqual(restarted.session.ids,['2'])
 assert.equal(restarted.session.leg,1)
 assert.ok(restarted.epoch>test.epoch)
 row=snapshot
 console.log('Host removal, handoff, queue promotion, hand filtering, restart and minimum player checks passed')
}
assert.ok((await call('start',a,settings)).error)
const {epoch}=(await call('start',host,settings)).g
const queue=await Promise.all([call('buzz',a,{epoch}),call('buzz',b,{epoch})])
assert.ok(queue.every(x=>!x.error))
const buzzed=(await call('read')).g
assert.equal(buzzed.buzzNumber,1)
assert.equal(buzzed.winner,buzzed.session.submitted[0])
assert.equal(new Set(buzzed.session.submitted).size,2)
assert.ok((await call('buzz',a,{epoch})).error)
assert.equal((await call('read')).g.players[1].score,0)
assert.ok((await call('read')).g.winner)
const [first,second]=buzzed.session.submitted
const miss={epoch,pid:first}
assert.ok((await call('incorrect',a,miss)).error)
assert.ok((await call('award',host,{pid:second,epoch,round:1})).error)
const promoted=(await call('incorrect',host,miss)).g
assert.equal(promoted.winner,second)
assert.equal(promoted.session.passed,1)
assert.ok((await call('incorrect',host,miss)).error)
const correct=(await call('award',host,{pid:second,epoch,round:1})).g
assert.equal(correct.players.find(x=>x.id===second).score,3)
assert.equal(correct.players.find(x=>x.id===first).score,0)
assert.ok(correct.award.until>Date.now())
assert.ok(!(await call('continue',host,{epoch:correct.epoch})).g.award)
await call('undo',host,{match:correct.history.at(-1).id})
console.log('Only admin judges, rejected stale taps, promoted next buzzer and awarded once')
async function start(kind,ids=settings.ids){
 return (await call('start',host,{...settings,kind,ids,epoch:(await call('read')).g.epoch,options:['a','b','c','d']})).g.epoch
}
assert.ok((await call('finale')).error)
const delayed=await start('buzz')
await call('buzz',a,{epoch:delayed})
const emptyQueue=await call('incorrect',host,{epoch:delayed,pid:'1'})
assert.ok(!emptyQueue.g.winner&&emptyQueue.g.open)
const secondBuzz=await call('buzz',b,{epoch:delayed})
assert.equal(secondBuzz.g.winner,'2')
const replayBuzz=await call('replay',host,{epoch:delayed})
assert.equal(secondBuzz.g.buzzNumber,2)
assert.equal(replayBuzz.g.buzzNumber,2)
assert.equal(replayBuzz.g.session.passed,0)
assert.equal(replayBuzz.g.session.submitted.length,0)
await call('close',host,{epoch:replayBuzz.g.epoch})
const drawingSettings={...settings,epoch:(await call('read')).g.epoch,kind:'draw'}
assert.ok((await call('start',host,{...drawingSettings,duration:121})).error)
const beforeDrawing=row.data
const timedDrawing=(await call('start',host,{...drawingSettings,duration:120})).g
assert.equal(timedDrawing.session.duration,120)
assert.equal(timedDrawing.session.easy,true)
await call('close',host,{epoch:timedDrawing.epoch})
row.data=beforeDrawing
const phone=async key=>(await call('read',key,{phoneView:true})).g.session.party
for(const kind of ['charades','draw']){
 const epoch=await start(kind)
 const view=(await call('read',host,{adminView:true})).g
 assert.ok(!('vault' in view))
 const secret=(await phone(a)).secret
 assert.ok(secret)
 assert.equal(view.session.party.secret,undefined)
 assert.equal((await phone(b)).secret,undefined)
 assert.equal((await call('read',a)).g.session.party.secret,undefined)
 assert.ok((await call('buzz',a,{epoch})).error)
 assert.ok((await call('reveal',b,{epoch})).error)
 if(kind==='draw'){
 assert.ok(load('app/game.ts').pictures[secret])
 const ink=[{color:1,points:[4,121231]}]
 assert.ok((await call('sketch',b,{epoch,ink,index:1})).error)
 assert.deepEqual((await call('sketch',a,{epoch,ink,index:1})).g.session.party.ink,ink)
 assert.deepEqual((await phone(b)).ink,ink)
 assert.ok((await call('sketch',a,{epoch,ink:[],index:1})).error)
 const art=[{color:10,width:90,points:[34567]},{color:12,width:50,points:[123456]}]
 assert.ok((await call('sketch',a,{epoch,ink:art,index:2,paper:12})).error)
 assert.ok((await call('sketch',a,{epoch,ink:[{color:0,width:900,points:[2]}],index:2})).error)
 assert.ok(!(await call('sketch',a,{epoch,ink:art,index:2,paper:1})).error)
 const tv=(await call('read')).g.session.party
 assert.equal(tv.paper,1)
 assert.deepEqual(tv.ink,art)
 assert.equal(tv.secret,undefined)
 }
 assert.equal((await call('buzz',b,{epoch})).g.winner,'2')
 assert.equal((await call('reveal',host,{epoch})).g.session.party.secret,secret)
 const next=(await call('replay',host,{epoch})).g
 assert.ok((await phone(b)).secret)
 assert.notEqual((await phone(b)).secret,secret)
 assert.ok(!(await phone(a)).secret)
 assert.ok((await call('buzz',a,{epoch})).error)
 await call('close',host,{epoch:next.epoch})
}
for(const win of [true,false]){
 const epoch=await start('hang')
 const word=JSON.parse(row.data).vault.word
 let p=await phone(a)
 assert.ok(!p.secret)
 const letters=win?[...new Set(word)].filter(l=>l!==word[0]):[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(l=>!word.includes(l)).slice(0,6)
 for(const letter of letters){
 const turn={epoch,letter,index:p.letters.length}
 assert.ok((await call('letter',[b,a][p.turn],turn)).error)
 const res=await call('letter',[a,b][p.turn],turn)
 p=res.g.session.party
 }
 assert.equal(p.secret,word)
 assert.equal(!!p.solver,win)
 assert.equal(p.misses,win?0:6)
 await call('close',host,{epoch})
}
{
 const {total,topHands}=load('app/game.ts')
 assert.equal(total([0,13,9]),12)
 assert.equal(total([0,12]),21)
 assert.deepEqual(topHands([{id:'A',cards:[9,10,11]},{id:'B',cards:[0,10]},{id:'C',cards:[13,12]}]),['B','C'])
 const epoch=await start('cards')
 const read=async()=>(await call('read',host,{adminView:true})).g
 const game=await read()
 assert.ok(!('vault' in game))
 for(const [i,key] of [a,b].entries()){
 const hands=(await phone(key)).hands
 assert.ok(hands[i].cards.every(n=>n>=0))
 if((await read()).open){
 assert.ok(hands[1-i].cards.every(n=>n===-1))
 assert.ok((await read()).session.party.hands.every(h=>h.cards.every(n=>n===-1)))
 }
 if(hands[i].done)continue
 let index=2
 if(!i){
 const h=(await call('hit',key,{epoch,index,phoneView:true})).g.session.party.hands[i]
 assert.equal(h.cards.length,3)
 assert.ok((await call('hit',key,{epoch,index})).error)
 if(h.done)continue
 index++
 }
 assert.ok(!(await call('stand',key,{epoch,index})).error)
 }
 const end=await read()
 assert.ok(!end.open)
 const cards=end.session.party.hands.flatMap(h=>h.cards)
 assert.ok(cards.every(n=>n>=0))
 assert.equal(new Set(cards).size,cards.length)
 assert.equal(end.round,1)
 await call('close',host,{epoch})
}
console.log('Secret roles, sketch permissions, buzzers, Hangman and private card dealing passed')
{
 const saved=JSON.stringify(row)
 const now=Date.now
 let time=now()
 Date.now=()=>time
 try{
 const begin=(kind,rounds)=>call('start',host,{...settings,epoch:JSON.parse(row.data).epoch,kind,rounds,options:['a','b','c','d']})
 assert.ok((await begin('draw',11)).error)
 for(const kind of ['cards','draw','charades','snap','dots','choice','text','hang','buzz']){
 const {g}=await begin(kind,2)
 const epoch=g.epoch
 assert.equal(g.session.startAt,0)
 time+=120000
 const view=(await call('read',a,{phoneView:true})).g
 assert.equal(view.session.ends,0)
 assert.ok(!view.open&&!view.session.party&&!view.session.question)
 const launch={epoch,question:'Go',options:['A','B','C','D']}
 assert.ok((await call('countdown',a,launch)).error)
 const scheduled=(await call('countdown',host,launch)).g
 assert.equal(scheduled.session.ends-scheduled.session.startAt,60000)
 assert.ok((await call('countdown',host,launch)).error)
 time=scheduled.session.startAt-1
 assert.ok((await call('buzz',a,{epoch})).error)
 assert.ok((await call('move',a,{epoch,index:0,moves:0})).error)
 assert.ok((await call('hit',a,{epoch,index:2})).error)
 assert.ok(!(await call('read')).g.open)
 time++
 const running=(await call('read')).g
 assert.equal(running.session.startAt,undefined)
 assert.equal(running.session.ends,time+60000)
 assert.ok(running.open||running.session.stopped)
 if(kind==='buzz'){
 assert.equal((await call('buzz',a,{epoch})).g.winner,'1')
 const recap=(await call('award',host,{epoch,pid:'1',round:1})).g
 assert.ok(recap.award&&!recap.open)
 assert.equal(recap.session.leg,2)
 await call('continue',host,{epoch:recap.epoch})
 }else await call('skip',host,{epoch})
 const next=(await call('read')).g
 assert.equal(next.session.leg,2)
 assert.equal(next.session.startAt,0)
 assert.equal(next.session.submitted.length,0)
 assert.ok((await call('countdown',host,launch)).error)
 await call('countdown',host,{...launch,epoch:next.epoch})
 time+=4000
 assert.ok(!(await call('skip',host,{epoch:next.epoch})).g.session)
 }
 }finally{Date.now=now;row=JSON.parse(saved)}
 console.log('All nine briefings, hidden content, countdown gates, full timers, recap and series completion passed')
}
{
 const saved=JSON.stringify(row),now=Date.now
 let time=now()
 Date.now=()=>time
 try{
 const keys=[a,b,...Array.from({length:3},()=>crypto.randomUUID())]
 const ids=keys.map((_,i)=>String(i+1)),key=id=>keys[ids.indexOf(id)]
 for(const id of ids.slice(2))assert.ok(!(await call('claim',key(id),{pid:id})).error)
 const game=async()=> (await call('read',host,{adminView:true})).g
 let savedByDoctor=false
 assert.ok((await call('start',host,{...settings,ids,kind:'bash',epoch:(await game()).epoch})).error)
 assert.ok((await call('start',host,{...settings,kind:'ghosts',epoch:(await game()).epoch})).error)
 {
 const before=JSON.stringify(row)
 for(const group of [[ids[0]],ids]){
 const epoch=await start('golf',group)
 const shot=await call('putt',a,{epoch,index:0,angle:0,power:1})
 assert.ok(shot.g.session.party.balls[0].sunk)
 assert.equal(shot.g.open,group.length>1)
 if(group.length>1)assert.equal(shot.g.session.party.golfer,1)
 else assert.deepEqual(shot.g.session.party.champions,[ids[0]])
 row=JSON.parse(before)
 }
 console.log('Solo hole in one and multiplayer handoff passed')
 }
 {
 const before=JSON.stringify(row)
 let epoch=await start('snap',ids)
 assert.ok((await call('flip',b,{epoch,index:0,moves:0})).error)
 const deck=JSON.parse(row.data).vault.stash
 let moves=0
 for(let i=0;i<6;i++){
 for(let index of [deck.indexOf(i),deck.lastIndexOf(i)]){
 const r=await call('flip',a,{epoch,index,moves:moves++})
 assert.ok(!r.error&&!r.g.vault)
 assert.equal(Object.keys(r.g.session.party.snap.faces).length,moves)
 }}
 assert.deepEqual((await game()).session.party.champions,['1'])
 row=JSON.parse(before)
 epoch=await start('hunt',ids)
 const roles=await Promise.all(keys.map(phone)),spy=roles.findIndex(x=>x.role==='Shadow')
 assert.equal(roles.filter(x=>x.role==='Shadow').length,2)
 assert.ok(!(await game()).session.party.role&&!roles.find(x=>x.role==='Keeper').partner)
 const victim=roles.findIndex(x=>x.role==='Keeper')
 assert.ok((await call('tag',keys[spy],{epoch,index:victim,moves:1})).error)
 time+=8100
 const near=(i,j)=>Math.max(Math.abs(i%11-j%11),Math.abs(Math.floor(i/11)-Math.floor(j/11)))
 const pos=roles[spy].hunt.pos
 if(near(pos[spy],pos[victim])>1)assert.ok((await call('walk',keys[spy],{epoch,index:38,moves:1})).g)
 assert.ok((await call('tag',keys[spy],{epoch,index:victim,moves:1})).g)
 const meeting=(await call('report',keys[spy],{epoch,index:victim,moves:1})).g.session.party
 assert.ok(meeting.replay.length&&!meeting.roles)
 for(const id of meeting.alive)await call('ballot',key(id),{epoch,index:0,pid:id===ids[spy]?meeting.alive.find(x=>x!==id):ids[spy],moves:2})
 assert.equal((await game()).session.party.stage,'roam')
 assert.ok(!(await game()).session.party.alive.includes(ids[spy]))
 row=JSON.parse(before)
 console.log('Snapfish and Lantern Watch passed')
 }
 for(const kind of ['race','golf','imposter','mafia','mafia']){
 const epoch=(await call('start',host,{...settings,ids,kind,rounds:1,epoch:(await game()).epoch})).g.epoch
 assert.ok(!(await phone(a)))
 await call('countdown',host,{epoch})
 time+=4000
 const current=await game(),p=current.session.party
 assert.ok(!current.vault&&!p.role&&!p.secret&&!p.roles)
 if(kind==='race'){
 assert.ok((await call('tap',a,{epoch,index:100})).error)
 const batch=await Promise.all(keys.map((k,i)=>call('tap',k,{epoch,index:i+3,chain:i+3})))
 assert.ok(batch.every(r=>!r.error))
 assert.deepEqual((await game()).session.party.runs.map(x=>x.n),[3,4,5,6,7])
 assert.ok((await call('tap',a,{epoch,index:2})).error)
 time+=6000
 const eighty=(await call('tap',a,{epoch,index:80,chain:30})).g
 assert.ok(eighty.open)
 assert.equal(eighty.session.party.runs[0].n,80)
 assert.ok((await call('tap',a,{epoch,index:101})).error)
 const won=await call('tap',a,{epoch,index:100,chain:42})
 assert.equal(won.g.session.party.finishAt,time)
 assert.equal(won.g.session.party.runs[0].n,100)
 assert.deepEqual(won.g.session.party.champions,['1'])
 assert.equal(won.g.session.party.runs[0].best,42)
 assert.ok((await call('tap',b,{epoch,index:100})).error)
 }else if(kind==='golf'){
 const shot={epoch,index:0,power:.5,angle:0}
 assert.ok((await call('putt',a,{...shot,power:8})).error)
 assert.ok((await call('aim',b,shot)).error)
 assert.ok((await call('putt',b,shot)).error)
 assert.deepEqual((await call('aim',a,shot)).g.session.party.aim,[0,.5])
 for(let i=0;i<keys.length;i++){
 assert.equal((await game()).session.party.golfer,i)
 const put=await call('putt',keys[i],shot)
 assert.ok(put.g)
 assert.ok((await call('putt',keys[(i+1)%5],shot)).error)
 time+=2500
 }
 assert.ok((await game()).session.party.balls.every(b=>b.shots===1&&b.path.length>1&&b.x>12&&b.x<888))
 const {putt,courses}=load('app/arena.ts')
 for(const [i,c] of courses.entries()){
 const [x,y]=c.hole
 assert.ok(putt({id:'1',x:x-70,y,shots:0},i,0,.35,time).sunk)
 }
 time+=70000
 const timed=await game()
 assert.equal(timed.session.party.balls[0].shots,2)
 assert.ok(timed.open)
 assert.ok((await call('passGolf',a,{epoch,index:1,pid:ids[1]})).error)
 const currentBall=timed.session.party.balls[timed.session.party.golfer]
 assert.ok((await call('passGolf',host,{epoch,index:currentBall.shots,pid:currentBall.id})).g)
 for(let i=0;i<25&&(await game()).open;i++)time+=70000
 assert.ok((await game()).session.party.champions.length)
 assert.ok(!(await game()).open)
 }else{
 const roles=await Promise.all(keys.map(phone))
 assert.ok(roles.every(p=>p.role&&!p.roles))
 const spy=ids[roles.findIndex(x=>x.role===(kind==='mafia'?'Mafia':'Imposter'))]
 const safe=ids.filter(x=>x!==spy)
 const vote=(id,pid,index)=>call('vote',key(id),{epoch,pid,index})
 if(kind==='imposter'){
 assert.ok(!roles[ids.indexOf(spy)].secret)
 assert.equal(new Set(roles.map(r=>r.secret).filter(Boolean)).size,1)
 assert.ok((await vote(spy,safe[0],1)).error)
 assert.ok((await call('phase',a,{epoch,index:1})).error)
 await call('phase',host,{epoch,index:1})
 }else{
 const doctor=ids[roles.findIndex(x=>x.role==='Doctor')]
 assert.ok(doctor&&spy&&doctor!==spy)
 const victim=safe.find(i=>i!==doctor)
 const save=savedByDoctor=!savedByDoctor
 await vote(spy,victim,1)
 assert.ok((await vote(spy,doctor,1)).error)
 assert.ok(!(await game()).session.party.chosen)
 await vote(doctor,save?victim:doctor,1)
 for(const id of safe.filter(x=>x!==doctor))await vote(id,spy,1)
 const day=(await game()).session.party
 assert.equal(day.stage,'vote')
 assert.equal(day.alive.length,save?5:4)
 if(!save)assert.ok((await vote(victim,spy,2)).error)
 }
 const alive=(await game()).session.party.alive
 for(const id of alive)assert.ok(!(await vote(id,id===spy?alive.find(x=>x!==spy):spy,2)).error)
 const result=(await game()).session.party
 assert.equal(result.stage,'finished')
 assert.deepEqual(result.champions,safe)
 assert.ok(result.roles[spy])
 }
 assert.equal((await game()).round,1)
 await call('close',host,{epoch})
 }
 }finally{Date.now=now;row=JSON.parse(saved)}
 console.log('Five phones, simultaneous taps and turn-based golf, role privacy, ballots and day/night resolution passed')
}
{
 const prior=JSON.stringify(row)
 const current=await call('read')
 let raceEpoch=await start('circuit')
 for(const track of [0,1,2,3,0]){
 assert.equal((await call('read',a)).g.session.track,track)
 raceEpoch=(await call('replay',host,{epoch:raceEpoch})).g.epoch
 }
 row=JSON.parse(prior)
 for(const gameKind of ['circuit','kart']){
 const round=(await call('start',host,{...settings,kind:gameKind,epoch:current.g.epoch,rounds:2})).g
 const epoch=round.epoch
 assert.ok((await call('costume',a,{epoch,index:9})).error)
 assert.ok((await call('costume',host,{epoch,index:0})).error)
 await call('costume',a,{epoch,index:7})
 await call('costume',b,{epoch,index:3})
 const ready=(await call('countdown',host,{epoch})).g
 assert.deepEqual(ready.session.skins,{'1':7,'2':3})
 assert.ok((await call('costume',b,{epoch,index:4})).error)
 assert.ok((await call('award',a,{epoch,pid:'1',round:1})).error)
 row=JSON.parse(prior)
 }
 console.log('Circuit and kart character choices and countdown lock passed')
}
assert.ok((await call('start',host,{...settings,kind:'grid',epoch:(await call('read')).g.epoch})).error)
const gridEpoch=await start('dots')
const play=(key,moves,index,epoch=gridEpoch)=>call('move',key,{moves,index,epoch})
assert.ok((await play(b,0,0)).error)
assert.ok((await play(a,0,0)).g)
assert.ok((await play(b,0,1)).error)
assert.ok((await play(b,1,0)).error)
await call('stop',host,{epoch:gridEpoch})
assert.ok((await call('award',a,{epoch:gridEpoch,round:1,pid:'1'})).error)
const award={epoch:gridEpoch,round:1,pid:'1'}
const paid=(await call('award',host,award)).g
assert.equal(paid.players[1].score,3)
assert.equal(paid.players[2].form[0],'L')
assert.equal(paid.players[0].form.length,0)
assert.ok((await call('award',host,award)).error)
const end=(await call('finale')).g
assert.ok(end.finale)
const now=Date.now
Date.now=()=>end.finalUntil+1
assert.equal((await call('read')).g.finale,false)
Date.now=now
assert.equal((await call('resume')).g.finale,false)
await call('undo',host,{match:paid.history[0].id})
for(const kind of ['dots']){
 const e=await start(kind)
 let board=(await call('read')).g.session.board
 for(let m=0;m<12;m++){
 const index=kind==='dots'?[0,2,6,7,1,3,8,4,5,9,10,11][m]:0
 const before=board.turn
 const result=await play(before?b:a,m,index,e)
 assert.ifError(result.error)
 board=result.g.session.board
 if(kind==='dots'&&m===3)assert.equal(before,board.turn)
 }
 assert.ok(board.winners.length)
 if(kind==='dots')assert.equal(board.points.reduce((a,b)=>a+b),4)
 const replayed=(await call('replay',host,{epoch:e})).g
 assert.equal(replayed.session.board.moves,0)
 await call('close',host,{epoch:replayed.epoch})
}
console.log('Buzz order, round awards, podium timeout, turn validation and both board games passed')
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
const teamEpoch=await start('buzz',lobby.teams.flat())
await call('buzz',a,{epoch:teamEpoch})
assert.equal((await call('read')).g.buzzNumber,1)
const winningSide=lobby.teams.find(t=>t.includes('1'))
const teamAward=await admin('award',{pid:'1',round:lobby.round})
assert.deepEqual(teamAward.teams,lobby.teams)
assert.equal(teamAward.mode,2)
assert.ok(winningSide.every(id=>teamAward.players.find(p=>p.id===id).score===3))
await admin('undo',{match:teamAward.history.at(-1).id})
await start('buzz',lobby.teams.flat())
const results={}
lobby.teams.forEach((t,i)=>t.forEach(id=>results[id]=['W','D','L'][i]))
const scored=await admin('record',{results,round:lobby.round})
lobby.teams.forEach((t,i)=>t.forEach(id=>assert.equal(scored.players.find(p=>p.id===id).score,[3,1,0][i])))
await admin('mode',{mode:2})
assert.equal((await admin('configure',{names:[]})).mode,2)
{
 // Teams survive a change of format and one unpaired player no longer clears everyone.
 const saved=JSON.stringify(row)
 await admin('mode',{mode:2})
 await admin('configure',{names:['Sea','Sun']})
 for(let i=0;i<6;i++)await admin('spin')
 const team=await admin('ready')
 const solo=await admin('mode',{mode:2})
 assert(!solo.names&&solo.teamKeep)
 assert.deepEqual(solo.saved.teams,team.teams)
 await admin('configure',{names:[]})
 const back=await admin('configure',{restore:true})
 assert.deepEqual(back.names,['Sea','Sun'])
 assert.deepEqual(back.teams,team.teams)
 assert.equal(back.mode,2)
 const less=await admin('release',{pid:team.teams[0][0]})
 assert.equal(less.mode,1)
 assert.deepEqual(less.teams,[team.teams[0].slice(1),team.teams[1]])
 await admin('mode',{mode:2})
 const again=await admin('configure',{restore:true})
 assert.deepEqual(again.teams,[team.teams[0].slice(1),team.teams[1]])
 row=JSON.parse(saved)
 console.log('Saved teams restored after a solo game and a single removal kept the other teams')
}
{
 const saved=JSON.stringify(row)
 await admin('mode',{mode:2})
 await admin('configure',{names:['Sea','Sun']})
 for(let i=0;i<6;i++)await admin('spin')
 const team=await admin('ready')
 {
 const before=JSON.stringify(row)
 const epoch=await start('vault',team.teams.flat())
 const player=side=>JSON.parse(row.data).players.find(p=>p.id===team.teams[side][0]).key
 assert.ok((await call('box',player(1),{epoch,index:1,moves:0})).error)
 for(let i=0;i<5;i++){
 const r=await call('box',player(i%2),{epoch,index:i,moves:i})
 assert.ok(!r.error&&!r.g.vault&&!(0 in r.g.session.party.cases.opened))
 }
 assert.ok((await call('box',player(0),{epoch,index:-1,moves:5})).g)
 for(let i=5;i<8;i++)await call('box',player(1),{epoch,index:i,moves:i+1})
 const result=await call('box',player(1),{epoch,index:-1,moves:9})
 assert.equal(Object.keys(result.g.session.party.cases.opened).length,20)
 assert.ok(!result.g.open)
 row=JSON.parse(before)
 console.log('Two independent Vault Rivals banks passed')
 }
 const epoch=await start('bash',team.teams.flat())
 assert.ok(!(await call('tap',a,{epoch,index:2})).error)
 assert.ok((await call('tap',a,{epoch,index:1})).error)
 const now=Date.now,stamp=now()
 Date.now=()=>stamp+12000
 const needed=75*team.teams.find(t=>t.includes('1')).length
 assert.ok((await call('tap',a,{epoch,index:needed-1})).g.open)
 const result=(await call('tap',a,{epoch,index:needed})).g
 Date.now=now
 assert.ok(!result.open)
 assert.deepEqual(result.session.party.champions,team.teams.find(t=>t.includes('1')))
 const reset=await admin('replay')
 assert.ok(reset.session.party.runs.every(r=>r.n===0))
 assert.equal((await admin('stop')).session.party.summary,'Draw!')
 const {battle}=load('app/arena.ts')
 assert.equal(battle([['1'],['2','3']],[{id:'1',n:11},{id:'2',n:10},{id:'3',n:10}]).winner,0)
 row=JSON.parse(saved)
 console.log('Team tapping, unequal sides, replay and draw passed')
}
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
env.AMIN_PLAYER_13='New Player'
const prior=JSON.stringify(row)
const expanded=await call('read',a)
assert.equal(expanded.g.players.length,13)
assert.deepEqual(expanded.g.players.slice(0,12),after.g.players)
assert.equal(expanded.me,'family-7')
assert.equal(expanded.g.players[12].face,48012)
assert.equal(expanded.g.players[12].score,0)
assert.equal((await call('read')).rev,expanded.rev)
assert.equal((await call('claim',b,{pid:'family-12'})).me,'family-12')
row=JSON.parse(prior)
const duplicate=JSON.parse(row.data)
duplicate.players[7].name='new player'
row.data=JSON.stringify(duplicate)
const merged=await call('read',a)
assert.equal(merged.g.players.length,12)
assert.equal(merged.g.players[7].face,48012)
assert.equal(merged.g.players[7].score,3)
assert.equal(merged.me,'family-7')
env.AMIN_PLAYERS_14_16='First,Second,Third'
row=JSON.parse(prior)
const sixteen=await call('read',a)
assert.deepEqual(sixteen.g.players.slice(0,13),expanded.g.players)
assert.deepEqual(sixteen.g.players.slice(13).map(x=>[x.name,x.face,x.score]),[['First',48013,0],['Second',48014,0],['Third',48015,0]])
assert.equal((await call('read')).rev,sixteen.rev)
for(const pid of ['family-13','family-14','family-15'])assert.equal((await call('claim',crypto.randomUUID(),{pid})).me,pid)
row=JSON.parse(prior)
const existing=JSON.parse(row.data)
existing.players[7].name=' FIRST '
row.data=JSON.stringify(existing)
const retained=await call('read',a)
assert.equal(retained.me,'family-7')
assert.equal(retained.g.players.length,15)
assert.equal(retained.g.players[7].score,3)
assert.equal(retained.g.players[7].face,48013)
console.log('Players 14–16 added, paired and deduplicated with scores retained')
console.log('Player 13 added, paired and deduplicated with existing scores intact')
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
 const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor
 await new AsyncFunction('createServer','fetch','relay','attachControls','readFile','quizShow','bankShow','studio',source)(fn=>{handle=fn;return {listen(){}}},transport,(await import('./circuit.mjs')).relay,()=>{},async()=>'{}',(await import('./quiz.mjs')).quizShow,(await import('./bank.mjs')).bankShow,(await import('./studio.mjs')).studio)
 async function request(body,session='',url='/api/game'){
 const req=Readable.from([JSON.stringify({key:host,adminView:true,...body})])
 Object.assign(req,{url,method:'POST',headers:{cookie:session,'content-type':'application/json'}})
 let set='',result
 await handle(req,{setHeader(k,v){if(k==='Set-Cookie')set=v},writeHead(){return this},end(v){result=JSON.parse(v)}})
 return {set,result}
 }
 const login=await request({act:'login',code:hostCode})
 assert.ok(login.set.includes('HttpOnly')&&login.set.includes('Secure'))
 assert.ok(!login.result.sessionProof)
 const jar=login.set.split(';')[0]
 {
 const snapshot=structuredClone(row)
 try{
 await request({key:a,act:'claim',pid:'1',adminView:false})
 await request({key:b,act:'claim',pid:'2',adminView:false})
 const start=await request({act:'start',kind:'text',duration:180,rounds:1,ids:['1','2'],question:'#price',epoch:login.result.g.epoch},jar)
 const epoch=start.result.g.epoch
 assert.equal((await request({key:a,act:'read',adminView:false})).result.g.session.question,'#price')
 const launched=await request({act:'countdown',epoch,question:'#price'},jar)
 const early=await request({key:a,epoch,vote:1,round:0},'','/studio')
 assert(!early.result.runs[0].locked)
 assert(launched.result.g.session.startAt>0)
 const during=await request({key:b,act:'read',adminView:false})
 assert.equal(during.result.g.session.question,'#price')
 const state=await request({key:b,epoch},'','/studio')
 assert.equal(state.result.until-state.result.start,11000)
 await new Promise(resolve=>setTimeout(resolve,3350))
 await request({key:b,act:'read',adminView:false})
 const votes=await Promise.all([a,b].map((key,vote)=>request({key,vote,epoch,round:0},'','/studio')))
 assert(votes[1].result.runs.every(r=>r.locked&&r.vote===undefined))
 await request({act:'close',epoch},jar)
 console.log('Render gateway verified the Price Panic briefing, countdown gate and simultaneous phone votes')
 }finally{row=snapshot}
 }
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
