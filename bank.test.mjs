import assert from 'node:assert/strict'
import {bankShow,prizes,rounds,quote,lines,tag} from './bank.mjs'
import {existsSync} from 'node:fs'

// Eighteen cases are opened across the rounds, every voice line has its clip, and offers are sensible.
assert.equal(rounds.reduce((a,b)=>a+b,0),prizes.length-2)
for(const set of Object.values(lines))for(const [clip,secs,words] of set)assert.ok(existsSync('public/banker-'+clip+'.mp3')&&secs>1&&words.length>8,clip)
assert.equal(lines.call.length,rounds.length)
assert.equal(quote([1000000,0],5),400000)
// He lowballs first and pays a bigger share of the same board every round.
for(let r=1;r<rounds.length;r++)assert.ok(quote(prizes,r)>quote(prizes,r-1))
assert.ok(quote(prizes,0)<prizes.reduce((a,b)=>a+b)/prizes.length/10)
assert.ok(quote(prizes,0)>5000&&quote(prizes,0)<20000)
assert.ok(quote([1,5],5)>=1)

let now=5000000
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const pass=async ms=>{now+=ms;await wait(25)}
// Deal the prizes in order so case n holds prizes[n].
const make=()=>bankShow({clock:()=>now,every:5,shuffle:list=>[...list]})
let bank=make()
const g={epoch:3,round:1,names:['Sea','Sun'],teams:[['a','b'],['c','d','e']],players:[{id:'a',name:'Ann'}],session:{kind:'text',question:tag+':t1',startAt:0,ids:['a','b','c','d','e']}}
const seen=(game=g)=>{bank.observe({g:game,host:true,now},'admin');bank.observe({g:game,me:'d',now},'kd');bank.observe({g:game,me:'c',now},'kc');bank.observe({g:game,me:'a',now},'ka')}
seen()
let v=bank.peek()
// The chosen team is in the hot seat and its leader rotates with the league round.
assert.deepEqual([v.team.name,v.team.leader,v.phase],['Sun','d','wait'])
assert.ok(!bank.act({key:'kd',epoch:3,act:'case',index:4}))
g.session.startAt=now+3000;seen()
assert.equal(bank.peek().phase,'intro')
assert.equal(bank.peek().line[0],'intro')
await pass(3000+11600)
assert.equal(bank.peek().phase,'keep')
// Only the leader (or the host) can tap, and the prizes never leave the server early.
assert.ok(!bank.act({key:'kc',epoch:3,act:'case',index:19}))
assert.ok(!bank.act({key:'kd',epoch:9,act:'case',index:19}))
assert.ok(bank.act({key:'kd',epoch:3,act:'case',index:12}))
v=bank.peek()
assert.deepEqual([v.phase,v.kept,v.own,v.all],['kept',12,undefined,undefined])
assert.ok(!JSON.stringify(v).includes('1000000'))
await pass(7000)
assert.equal(bank.peek().phase,'open')
assert.ok(!bank.act({key:'kd',epoch:3,act:'case',index:12}))
const open=async(index,key='kd')=>{assert.ok(bank.act({key,epoch:3,act:'case',index}),'open '+index);assert.equal(bank.peek().phase,'reveal');assert.ok(!bank.act({key,epoch:3,act:'case',index:index===0?1:0}));await pass(9000)}
await open(19)
v=bank.peek()
assert.deepEqual([v.phase,v.left,v.opened[19],v.last],['open',4,1000000,19])
assert.ok(!bank.act({key:'kd',epoch:3,act:'case',index:19}))
await open(0);await open(1);await open(2,'admin')
assert.ok(bank.act({key:'kd',epoch:3,act:'case',index:3}))
assert.equal(bank.peek().left,0)
await pass(5100)
// After the fifth case the phone rings, the Banker talks, then the offer waits for the leader.
assert.equal(bank.peek().phase,'ring')
assert.ok(!bank.act({key:'kd',epoch:3,act:'bank',yes:true}))
await pass(4300)
assert.deepEqual([bank.peek().phase,bank.peek().line[0]],['talk','call1'])
await pass(7600)
v=bank.peek()
const first=quote(prizes.filter((_,i)=>![19,0,1,2,3].includes(i)),0)
assert.deepEqual([v.phase,v.offer,v.until],['offer',first,0])
// Everyone else votes; the leader and the host screen cannot.
assert.ok(bank.act({key:'kc',epoch:3,act:'vote',yes:true}))
assert.ok(bank.act({key:'ka',epoch:3,act:'vote',yes:false}))
assert.ok(bank.act({key:'ka',epoch:3,act:'vote',yes:true}))
assert.ok(!bank.act({key:'kd',epoch:3,act:'vote',yes:true}))
assert.ok(!bank.act({key:'admin',epoch:3,act:'vote',yes:true}))
assert.deepEqual(bank.peek().votes,[2,0])
assert.ok(!bank.act({key:'kc',epoch:3,act:'bank',yes:true}))
assert.ok(bank.act({key:'kd',epoch:3,act:'bank',yes:false}))
v=bank.peek()
assert.deepEqual([v.phase,v.banked,v.offers],['verdict',null,[first]])
await pass(8000)
v=bank.peek()
assert.deepEqual([v.phase,v.round,v.left,v.offer],['open',1,4,undefined])
// Play to the end without banking: the host can hurry the timed scenes along.
const order=[4,5,6,7,8,9,10,11,13,14,15,16,17]
let at=0
for(let r=1;r<rounds.length;r++){
 for(let k=0;k<rounds[r];k++){assert.ok(bank.act({key:'kd',epoch:3,act:'case',index:order[at++]}));assert.ok(bank.act({key:'admin',epoch:3,act:'skip'}))}
 assert.equal(bank.peek().phase,'ring')
 assert.ok(bank.act({key:'admin',epoch:3,act:'skip'}));assert.ok(bank.act({key:'admin',epoch:3,act:'skip'}))
 assert.equal(bank.peek().phase,'offer')
 assert.deepEqual(bank.peek().votes,[0,0])
 assert.ok(bank.act({key:'kd',epoch:3,act:'bank',yes:false}));assert.ok(bank.act({key:'admin',epoch:3,act:'skip'}))
}
v=bank.peek()
assert.deepEqual([v.phase,v.other,v.offers.length,v.line[0]],['swap',18,6,'swap'])
assert.ok(!bank.act({key:'admin',epoch:3,act:'skip'}))
assert.ok(bank.act({key:'kd',epoch:3,act:'swap',yes:true}))
v=bank.peek()
assert.deepEqual([v.phase,v.kept,v.other,v.swapped,v.own],['unbox',18,12,true,500000])
await pass(10000)
v=bank.peek()
// They swapped into the £500,000 case, which beats every offer they turned down.
assert.deepEqual([v.phase,v.take,v.beat,v.all.length,v.line[0]],['final',500000,true,20,'win'])

// Banking ends the game: the case is opened to show what was given up.
now+=100000;bank.stop();bank=make()
const solo={epoch:4,round:0,players:[{id:'a',name:'Ann'},{id:'b',name:'Bo'}],teams:[],session:{kind:'text',question:tag+':pb',startAt:now+10,ids:['a','b']}}
bank.observe({g:solo,host:true,now},'admin');bank.observe({g:solo,me:'b',now},'kb');bank.observe({g:solo,me:'a',now},'ka')
assert.deepEqual([bank.peek().team.name,bank.peek().team.leader,bank.peek().team.side],['Bo','b',-1])
bank.act({key:'admin',epoch:4,act:'skip'})
assert.ok(bank.act({key:'kb',epoch:4,act:'case',index:0}));bank.act({key:'admin',epoch:4,act:'skip'})
for(const i of [1,2,3,4,5]){assert.ok(bank.act({key:'kb',epoch:4,act:'case',index:i}));bank.act({key:'admin',epoch:4,act:'skip'})}
bank.act({key:'admin',epoch:4,act:'skip'});bank.act({key:'admin',epoch:4,act:'skip'})
const offer=bank.peek().offer
assert.ok(offer>0&&bank.act({key:'kb',epoch:4,act:'bank',yes:true}))
assert.equal(bank.peek().line[0].slice(0,4),'deal')
bank.act({key:'admin',epoch:4,act:'skip'})
assert.deepEqual([bank.peek().phase,bank.peek().own],['unbox',0])
bank.act({key:'admin',epoch:4,act:'skip'})
v=bank.peek()
assert.deepEqual([v.phase,v.take,v.beat,v.banked],['final',offer,true,offer])
// The result stays up until the league moves to another round.
bank.observe({g:{...solo,session:undefined},now},'ka');assert.ok(bank.peek())
bank.observe({g:{...solo,epoch:5,session:undefined},now},'ka');assert.equal(bank.peek(),undefined)
console.log('Bank or No Bank show passed')
