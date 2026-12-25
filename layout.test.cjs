const {buildSync}=require('esbuild')
const src=String.raw`
import {renderToStaticMarkup as render} from 'react-dom/server'
import {Outfits} from './app/circuit-ui'
import {Intro} from './app/intro'
import {garageModel,kartCards,paintSlot} from './app/garage'
import {Play} from './app/play'
import {StudioBoard} from './app/studio'
import {initial,newBoard} from './app/game'
import assert from 'node:assert/strict'
assert.equal(new Set(kartCards).size,6)
const model=garageModel().data
assert(model.length>18000&&model.length%18===0&&model.every(Number.isFinite))
const indexed=garageModel(true)
assert(indexed.data.length<model.length*.5)
assert.equal(indexed.indices.length*6,model.length)
for(let i=0;i<model.length;i++)assert.equal(indexed.data[6*indexed.indices[Math.floor(i/6)]+i%6],model[i])
for(let i=0;i<8;i++){
 const garage=render(<Outfits kart chosen={i} choose={async()=>{}}/>)
 assert.equal((garage.match(/aria-pressed="true"/g)||[]).length,1)
 assert.equal((garage.match(/<img /g)||[]).length,6)
 assert(garage.split('aria-pressed="true"')[1].split('</button>')[0].includes(kartCards[paintSlot(i)]))
}
for(const n of [3,5,10,12,16,24]){
 const players=Array.from({length:n},(_,i)=>({...initial.players[0],id:'p'+i,name:'GuestNumber'+String(i).padStart(2,'0'),face:i%6,key:'paired',score:0,form:[]})),ids=players.map(x=>x.id)
 const g={...initial,players,mode:2,open:true,session:{ids,duration:60,ends:Date.now()+60000,submitted:[],answers:{},options:['A','B','C','D']}}
 const draw=(self,host=false)=>render(<Play g={g} self={self} host={host} online offset={0}/>)
 Object.assign(g.session,{kind:'memory',duration:90,ends:Date.now()+89000,options:Array.from({length:24},(_,i)=>'photo-'+i)})
 const white=draw(undefined,true)
 assert(white.includes('memoryWhite')&&(white.match(/alt=""/g)||[]).length===24)
 g.session.ends=Date.now()+59000
 assert(draw(players[0]).includes('id="recall"')&&!draw(players[0]).includes('photo-0'))
 Object.assign(g.session,{kind:'rebus',options:['a','b','c']})
 assert(draw(players[0]).includes('BUZZ!')&&!draw(players[0]).includes('textarea'))
 assert.equal((draw(undefined,true).match(/<figure/g)||[]).length,3)
 Object.assign(g.session,{letters:7,solution:'Rainbow',options:['/clue-a.webp#0','/clue-b.webp#12','/clue-d.webp#15'],category:'Animals',submitted:ids,stopped:true})
 const judged=draw(undefined,true)
 assert(judged.includes('Show answer here')&&judged.includes('Correct +3')&&!judged.includes('Rainbow'))
 assert.equal((judged.match(/<figure/g)||[]).length,3)
 assert(judged.includes('Animals')&&!judged.includes('pxOp')&&!judged.includes('figcaption'))
 Object.assign(g.session,{kind:'memory',solution:undefined,report:{scores:ids.map((id,i)=>({id,hits:i<2?[0]:[],review:[]})),labels:['apple','fork'],leaders:ids.slice(0,2)}})
 for(const html of [draw(players[0]),draw(undefined,true)]){assert(html.includes('apple, 2 of '+n+' remembered'));assert(html.includes('fork, 0 of '+n+' remembered'))}
 delete g.session.report
 Object.assign(g.session,{letters:undefined,submitted:[],stopped:false})
 Object.assign(g.session,{duration:60,options:['A','B','C','D']})
 const teams=[ids.filter((_,i)=>i%2===0),ids.filter((_,i)=>i%2)]
 const runs=ids.map((id,i)=>({id,n:i,chain:i,best:i,at:0}))
 const games={
 cards:{hands:ids.map(id=>({id,cards:[1,2,3,4],done:false})),left:8},
 memory:undefined,rebus:undefined,buzz:undefined,text:undefined,choice:undefined,charades:{lead:ids[1]},draw:{lead:ids[1],ink:[]},
 hang:{turn:0,mask:'____',letters:[]},dots:undefined,
 golf:{balls:ids.map(id=>({id,x:85,y:225,shots:0,path:[],until:0})),course:0,golfer:1},
 snap:{snap:{turn:0,faces:{},score:ids.map(()=>0),up:[]}},
 hunt:{stage:'roam',alive:ids,hunt:{pos:ids.map(()=>38),lit:[],fallen:[]}},
 imposter:{stage:'clues',alive:ids},mafia:{stage:'night',alive:ids,count:0},
 race:{runs},bash:{runs},kart:{},circuit:{}}
 // Bank or No Bank is a show run by the web server: both screens wait for it under its own name.
 Object.assign(g.session,{kind:'text',party:undefined,board:undefined,submitted:[],question:'#bank:t0'})
 for(const html of [draw(undefined,true),draw(players[0])])assert(html.includes('Bank or No Bank')&&html.includes('class="bk '))
 for(const kind of ['price','race','bash']){
 const playersInGame=ids.map(id=>({id,n:1,seq:0,beat:-1,at:-500,best:1,chain:1}))
 const f={kind,start:0,until:15000,phase:'play',round:0,runs:playersInGame,items:[{img:'/photos/apple.webp',name:'Apple',price:.55},{img:'/photos/kiwi.webp',name:'Kiwi'}],rank:ids.map((id,i)=>({ids:[id],i,n:1}))}
 const studio=self=>render(<StudioBoard f={f} g={{...g,names:kind==='bash'?['Blue','Gold']:[],teams}} self={self} host={!self} now={()=>500}/>)
 const phone=studio(players[0]),tv=studio()
 assert(!phone.includes('GuestNumber01'))
 assert(!phone.includes('Save league result'))
 if(kind==='price')assert(phone.includes('Higher')&&phone.includes('Lower')&&tv.includes('shopScores')&&tv.includes('src="/photos/apple.webp"')&&phone.includes('src="/photos/kiwi.webp"'))
 if(kind==='race'){
 assert(phone.includes('tapTarget')&&!phone.includes('sprintTV'))
 assert(tv.includes('studio stage sprintTV')&&!tv.includes('studio stage race'))
 assert.equal((tv.match(/role="progressbar"/g)||[]).length,n)
 assert.equal((tv.match(/class="sprintName"/g)||[]).length,n)
 assert(tv.includes('--rows:'+Math.ceil(n/12))&&tv.includes('Time left'))
 f.runs[0].n=100
 f.rank[0].n=100
 assert(studio().includes('sprintLane front'))
 }
 if(kind==='bash')assert(phone.includes('Pull rope')&&!phone.includes('pullBeat')&&tv.includes('tugGround')&&tv.includes('75 pulls ahead'))
 f.phase='final'
 assert(studio().includes('Save league result'))
 if(kind==='race')assert(studio().includes('Race time')&&studio().includes('GuestNumber00 wins!'))
 }
 g.session.question=''
 for(const [kind,party] of Object.entries(games)){
 g.teams=teams;g.names=['bash','dots'].includes(kind)?['Blue','Gold']:[]
 Object.assign(g.session,{kind,party,board:kind==='dots'?newBoard(teams):undefined,submitted:kind==='buzz'?ids:[]})
 const tv=draw(undefined,true),phone=draw(players[0])
 assert(tv&&phone,kind)
 if(kind==='cards'){
 const count=html=>(html.match(/class="handOwner"/g)||[]).length
 assert.equal(count(phone),1)
 assert.equal(count(tv),Math.min(12,n))
 assert(phone.includes('Hit')&&phone.includes('Stand')&&!phone.includes('GuestNumber01'))
 g.session.stopped=true
 assert.equal(count(draw(players[n-1])),1)
 g.session.stopped=false
 }
 if(kind==='circuit')assert(phone.includes('dashStick')&&!phone.includes('skyMap'))
 if(kind==='kart'){
 const start={...g,session:{...g.session,leg:1,rounds:1,startAt:0,skins:{p0:5}}}
 const grid=render(<Intro g={start} host online offset={0}/>)
 assert.equal((grid.match(/class="gridCar"/g)||[]).length,n)
 assert(grid.includes('Midnight Star')&&grid.includes(kartCards[5]))

 assert(phone.includes('dashStick')&&tv.includes('kartRank'))
 for(const html of [phone,tv])assert(html.includes('How to play')&&html.includes('Lap 1/3'))
 assert(phone.includes('aria-label="Gas. Hold to drive"')&&phone.includes('BRAKE'))
 }
 if(kind==='snap')assert(!phone.includes('GuestNumber01'))
 }}
console.log('TV and phone rendering passed for 3, 5, 10, 12, 16 and 24 players')
`
new Function('require',buildSync({stdin:{contents:src,loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,platform:'node',packages:'external',write:false}).outputFiles[0].text)(require)
