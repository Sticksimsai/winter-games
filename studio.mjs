import {move,pullGoal} from './app/pulse.js'

// Fictional prices in whole pounds, fixed for the whole table until the reveal.
const shop=[
 ['Football','d0',14],['Tennis balls · pack of six','d1',9],['Basketball','d2',19],['Cricket bat','d4',48],['Rugby ball','d5',21],
 ['Boxing gloves','d6',32],['Tennis racket','d8',56],['Running shoes','d10',75],['Mountain bike','d12',380],['Stopwatch','d13',12],
 ['Swim goggles','d14',16],['Skateboard','d15',45],['Ice skates','d16',82],['Skis','d17',260],['Umbrella','d19',11],['Wool scarf','d24',18],
 ['Winter mittens','d29',8],['Wellies','d33',24],['Watering can','d35',13],['Backpack','c0',33],['Calculator','c4',17],['Microscope','c6',90],
 ['Telescope','c8',145],['Violin','c12',135],['Guitar','c13',110],['Headphones','c14',63],['Microphone','c15',54],['Trumpet','c16',215],
 ['Snare drum','c17',105],['Top hat','c24',26],['Paintbrush','c30',4],['Wooden easel','c32',52],['Binoculars','b20',65],['Desk globe','b18',27],
 ['Sunglasses','a13',25],['Blender','a17',42],['Silk tie','a18',29],['Sun cream','a19',10],['Teddy bear','a21',23],['Frying pan','a10',35],
 ['Honey','e3',5],['Teapot','e12',20],['Whisk','e16',7],['Milkshake','a2',6],['Compass','b4',15],['Garden spade','b14',30]
]
function draw(){
 const pool=shop.map(([name,img,base])=>({name,img,price:Math.max(1,Math.round(base*(.86+Math.random()*.28)))}))
 const pick=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 const rounds=[]
 for(let i=0;i<8;i++){
  const a=pick(),other=pool.filter(x=>x.price!==a.price).sort((x,y)=>Math.abs(Math.log(x.price/a.price))-Math.abs(Math.log(y.price/a.price)))
  const b=other[Math.floor(Math.random()*Math.min(other.length,3+(7-i)*2))]
  pool.splice(pool.indexOf(b),1)
  rounds.push([a,b])
 }
 return [...rounds,[pick()]]
}
export function studio(clock=Date.now){
 let s,rev=-1
 const clients=new Set()
 function stop(){
  if(s)clearInterval(s.timer)
  s=null
  for(const c of clients)c.end()
  clients.clear()
 }
 function rank(){
  return s.groups.map((ids,i)=>({i,ids,n:ids.reduce((a,id)=>a+s.runs.get(id).n,0)/ids.length})).sort((a,b)=>b.n-a.n)
 }
 function view(){
  const {epoch,kind,start,until,phase,round,seed}=s
  const reveal=phase!=='play'
  return {epoch,kind,start,until,phase,round,seed,now:clock(),version:s.version,rank:rank(),
   runs:[...s.runs.values()].map(r=>({...r,locked:s.votes.has(r.id),vote:reveal?s.votes.get(r.id):undefined})),
   items:s.deck?.[round].map(({price,...x},i,items)=>({...x,price:reveal||(!i&&items.length===2)?price:undefined}))}
 }
 function publish(){
  s.version++
  const msg='data: '+JSON.stringify(view())+'\n\n'
  for(const res of clients)if(!res.destroyed&&!res.writableNeedDrain)res.write(msg)
  s.dirty=false;s.sent=clock()
 }
 function finish(){s.phase='final';s.until=clock();publish();clearInterval(s.timer)}
 function score(now){
  const [a,b]=s.deck[s.round]
  const gap=Math.min(...Array.from(s.votes.values(),v=>Math.abs(v-a.price)))
  for(const r of s.runs.values()){
   const v=s.votes.get(r.id)
   const right=v!==undefined&&(b?v===Number(b.price>a.price):Math.abs(v-a.price)===gap)
   r.delta=right?(b?s.round<4?1:2:4):0
   r.n+=r.delta
  }
  s.phase='reveal';s.until=now+4700;publish()
 }
 function tick(){
  const now=clock()
  if(!s||s.phase==='final')return
  if(now>=s.until){
   if(!s.deck)return finish()
   if(s.phase==='play')return score(now)
   if(s.round===8)return finish()
   s.round++;s.phase='play';s.votes.clear()
   s.until=now+(s.round===8?18000:11000)
   publish()
  }else if(s.dirty||now-s.sent>=1200)publish()
 }
 function observe(data,key){
  const g=data?.g,q=g?.session
  if(!g||data.rev<rev)return
  rev=data.rev
  if(s&&g.epoch!==s.epoch)stop()
  if(!q)return
  // The league masks text questions before launch. Only the game identifier is public.
  if(s?.kind==='price'&&q.startAt!==undefined&&q.kind==='text')q.question='#price'
  const kind=q.kind==='text'&&q.question==='#price'?'price':q.kind
  if(!['race','bash','price'].includes(kind))return
  if(!s){
   const start=q.ends-q.duration*1000
   const runs=new Map(q.ids.map(id=>[id,{id,n:0,chain:0,best:0,at:-1000,seq:0,delta:0,beat:-1}]))
   s={epoch:g.epoch,kind,start,runs,keys:new Map(),votes:new Map(),phase:'play',round:0,version:0,
    seed:Math.floor(Math.random()*1e8),deck:kind==='price'?draw():undefined,until:kind==='price'?start+11000:q.ends,sent:0}
  }
  if(q.startAt!==undefined||!s.timer){
   s.start=q.ends-q.duration*1000
   s.until=kind==='price'?s.start+11000:q.ends
  }
  if(q.ends&&!s.timer){s.timer=setInterval(tick,65);s.timer.unref()}
  for(const id of s.runs.keys())if(!q.ids.includes(id)){s.runs.delete(id);s.votes.delete(id);s.dirty=true}
  s.groups=g.names?.length?g.teams.map(team=>team.filter(id=>s.runs.has(id))).filter(t=>t.length):q.ids.map(id=>[id])
  if(key){
   const id=data.me
   if(s.runs.has(id)){
    for(const [old,p] of s.keys)if(p===id&&old!==key)s.keys.delete(old)
    s.keys.set(key,id)
   }else s.keys.delete(key)
  }
  if(s.phase==='final'&&s.dirty)publish()
  if(q.stopped&&s.phase!=='final')finish()
 }
 function act({epoch,key,events,round,vote}){
  const now=clock()
  if(!s||s.epoch!==epoch||!s.timer||now<s.start||s.phase!=='play'||now>=s.until)return false
  const r=s.runs.get(s.keys.get(key))
  if(!r)return false
  if(s.deck){
   if(round!==s.round||!Number.isInteger(vote)||vote<0||vote>(round===8?9999:1))return false
   if(s.votes.has(r.id))return s.votes.get(r.id)===vote
   s.votes.set(r.id,vote);s.dirty=true
   if(s.votes.size===s.runs.size)s.until=Math.min(s.until,now+550)
   return true
  }
  if(!Array.isArray(events)||events.length>24)return false
  for(const e of events){
   if(s.kind==='race'&&r.n===100)break
   if(!e||e.seq!==r.seq||!Number.isInteger(e.key)||e.key<0||e.key>3||!Number.isFinite(e.ms)||e.ms<0||e.ms<r.at+65||e.ms>now-s.start+250||e.ms<now-s.start-2000)continue
   move(s.kind,s.seed,r,e)
   s.dirty=true
   const sides=rank()
   if(s.kind==='race'?sides[0].n>=100:sides.length===2&&sides[0].n-sides[1].n>=pullGoal){finish();break}
  }
  return true
 }
 function stream(req,res){
  if(!s||!s.timer||req.url!=='/studio?epoch='+s.epoch)return res.writeHead(409).end()
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
  clients.add(res);res.on('close',()=>clients.delete(res))
  res.write('data: '+JSON.stringify(view())+'\n\n')
 }
 return {observe,stream,act,stop,peek:()=>s?.timer&&view(),tick}
}
