import {pull,pullGoal} from './app/pulse.js'

// Fictional shelf prices in pence. Photo paths share the Memory Tray build cache.
const shop=[
 ["Apple", "groceries/apple", 55],
 ["Steak", "groceries/beef-steak", 640],
 ["Cat food", "groceries/cat-food", 135],
 ["Chicken", "groceries/chicken-meat", 595],
 ["Cooking oil", "groceries/cooking-oil", 285],
 ["Cucumber", "groceries/cucumber", 79],
 ["Dog food", "groceries/dog-food", 165],
 ["Eggs", "groceries/eggs", 265],
 ["Green pepper", "groceries/green-bell-pepper", 69],
 ["Green chillies", "groceries/green-chili-pepper", 104],
 ["Honey", "groceries/honey-jar", 355],
 ["Ice cream", "groceries/ice-cream", 375],
 ["Juice", "groceries/juice", 205],
 ["Kiwi", "groceries/kiwi", 49],
 ["Lemon", "groceries/lemon", 45],
 ["Milk", "groceries/milk", 155],
 ["Mulberries", "groceries/mulberry", 315],
 ["Coffee", "groceries/nescafe-coffee", 675],
 ["Potatoes", "groceries/potatoes", 225],
 ["Red onions", "groceries/red-onions", 119],
 ["Rice", "groceries/rice", 235],
 ["Soft drinks", "groceries/soft-drinks", 185],
 ["Strawberries", "groceries/strawberry", 295],
 ["Tissues", "groceries/tissue-paper-box", 175],
 ["Water", "groceries/water", 99],
 ["Bamboo spatula", "kitchen-accessories/bamboo-spatula", 425],
 ["Metal cup", "kitchen-accessories/black-aluminium-cup", 550],
 ["Whisk", "kitchen-accessories/black-whisk", 495],
 ["Blender", "kitchen-accessories/boxed-blender", 4900],
 ["Chopping board", "kitchen-accessories/chopping-board", 1350],
 ["Citrus press", "kitchen-accessories/citrus-squeezer-yellow", 465],
 ["Electric hob", "kitchen-accessories/electric-stove", 5900],
 ["Fork", "kitchen-accessories/fork", 195],
 ["Glass", "kitchen-accessories/glass", 255],
 ["Grater", "kitchen-accessories/grater-black", 715],
 ["Ice tray", "kitchen-accessories/ice-cube-tray", 340],
 ["Sieve", "kitchen-accessories/kitchen-sieve", 750],
 ["Knife", "kitchen-accessories/knife", 1290],
 ["Lunch box", "kitchen-accessories/lunch-box", 1225],
 ["Microwave", "kitchen-accessories/microwave-oven", 8900],
 ["Frying pan", "kitchen-accessories/pan", 2300],
 ["Plate", "kitchen-accessories/plate", 395],
 ["Tongs", "kitchen-accessories/red-tongs", 510],
 ["Lidded pot", "kitchen-accessories/silver-pot-with-glass-cap", 2600],
 ["Spoon", "kitchen-accessories/spoon", 190],
 ["Tray", "kitchen-accessories/tray", 1095],
 ["Rolling pin", "kitchen-accessories/wooden-rolling-pin", 1195],
 ["Peeler", "kitchen-accessories/yellow-peeler", 325],
 ["Bed", "furniture/annibale-colombo-bed", 84900],
 ["Sofa", "furniture/annibale-colombo-sofa", 79900],
 ["Bedside table", "furniture/bedside-table-african-cherry", 9900],
 ["Desk chair", "furniture/knoll-saarinen-executive-conference-chair", 13900],
 ["AirPods", "mobile-accessories/apple-airpods", 12900],
 ["AirPods Max", "mobile-accessories/apple-airpods-max-silver", 44900],
 ["Phone charger", "mobile-accessories/apple-iphone-charger", 1900],
 ["Apple Watch", "mobile-accessories/apple-watch-series-4-gold", 18900],
 ["Phone case", "mobile-accessories/iphone-12-silicone-case-with-magsafe-plum", 3900],
 ["Selfie stick", "mobile-accessories/selfie-stick-monopod", 1595],
 ["Trainers", "mens-shoes/puma-future-rider-trainers", 7900],
 ["Lipstick", "beauty/red-lipstick", 895],
 ["Nail polish", "beauty/red-nail-polish", 850]
]
const pick=list=>list[Math.floor(Math.random()*list.length)]
// Reserve the tightest pairs first. Each band is relative to the cheaper product.
const limits=[0,.035,.055,.08,.115,.15,.20,.27,.36]
function draw(photos){
 const pool=shop.map(([name,path,pence])=>{
  const url='https://cdn.dummyjson.com/product-images/'+path+'/1.webp'
  return {name,img:photos[url]||url,price:pence/100}
 })
 const final=pick(pool.filter(x=>x.price>=12&&Number.isInteger(x.price)))
 const used=new Set([final])
 const rounds=[]
 for(let i=1;i<limits.length;i++){
  const pairs=[]
  for(const a of pool)if(!used.has(a)){
   for(const b of pool)if(!used.has(b)&&b.price>a.price){
    const gap=b.price/a.price-1
    if(gap>=limits[i-1]&&gap<limits[i])pairs.push([a,b])
   }
  }
  const [a,b]=pick(pairs)
  used.add(a);used.add(b)
  rounds.unshift(Math.random()<.5?[a,b]:[b,a])
 }
 return [...rounds,[final]]
}
export function studio(clock=Date.now,photos={}){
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
  const {epoch,kind,start,until,phase,round}=s
  const reveal=phase!=='play'
  return {epoch,kind,start,until,phase,round,now:clock(),version:s.version,rank:rank(),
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
    deck:kind==='price'?draw(photos):undefined,until:kind==='price'?start+11000:q.ends,sent:0}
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
 function act({epoch,key,events,round,vote,total,chain}){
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
  if(s.kind==='race'){
   // Cumulative counts tolerate lost, repeated and out-of-order packets.
   if(!Number.isInteger(total)||total<=r.n||total>100||total>Math.ceil((now-s.start)*.024)+3)return false
   r.n=total;r.at=now-s.start
   r.chain=Number.isInteger(chain)?Math.max(0,Math.min(total,chain)):0
   r.best=Math.max(r.best,r.chain)
   s.dirty=true
   if(rank()[0].n>=100)finish()
   return true
  }
  if(!Array.isArray(events)||events.length>24)return false
  for(const e of events){
   if(!e||e.seq!==r.seq||!Number.isInteger(e.key)||e.key<0||e.key>3||!Number.isFinite(e.ms)||e.ms<0||e.ms<r.at+65||e.ms>now-s.start+250||e.ms<now-s.start-2000)continue
   pull(r,e)
   s.dirty=true
   const sides=rank()
   if(sides.length===2&&sides[0].n-sides[1].n>=pullGoal){finish();break}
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
