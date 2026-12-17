import assert from 'node:assert/strict'
import {quizShow,deal,clean,tag} from './quiz.mjs'
import {bank} from './quiz-bank.mjs'

// The built-in set is well formed and a deal mixes formats and subjects.
assert.ok(bank.length>=40&&new Set(bank.map(q=>q.id)).size===bank.length)
for(const q of bank)assert.ok(q.q.endsWith('?')&&(q.o?q.o.length===4&&q.a>=0&&q.a<4:typeof q.a==='string'&&q.a))
for(let round=0;round<20;round++){
 const hand=deal(12)
 assert.equal(hand.length,12)
 assert.equal(new Set(hand.map(q=>q.q)).size,12)
 const picks=hand.filter(q=>q.o).length
 assert.ok(picks>=4&&picks<=8)
 const cats={};hand.forEach(q=>cats[q.cat]=(cats[q.cat]||0)+1)
 assert.ok(Math.max(...Object.values(cats))<=5)
}
// Anything a model writes is checked before it is used.
assert.deepEqual(clean([{cat:'Maths',q:'What is two plus two?',a:4},{cat:'X',q:'short',a:'no'},{cat:'Science',q:'Which of these is a gas?',o:['Iron','Oxygen','Gold','Salt'],a:1},{cat:'Science',q:'Which of these is a metal?',o:['Iron','Iron','Gold','Salt'],a:0},{cat:'Science',q:'Which of these is a liquid?',o:['Iron','Water','Gold','Salt'],a:7}],5),
 [{cat:'Maths',q:'What is two plus two?',a:'4'},{cat:'Science',q:'Which of these is a gas?',o:['Iron','Oxygen','Gold','Salt'],a:1}])
assert.deepEqual(clean('nope',3),[])

let now=1000000
const questions=[{cat:'Maths',q:'What is two plus two?',a:'Four'},{cat:'Science',q:'Which of these is a gas?',o:['Iron','Oxygen','Gold','Salt'],a:1},{cat:'Maths',q:'What is three plus three?',a:'Six'},{cat:'English',q:'Which of these is a verb?',o:['Run','Blue','Chair','Slowly'],a:0},{cat:'Maths',q:'What is one plus one?',a:'Two'}]
const quiz=quizShow({writer:async n=>questions.slice(0,n),clock:()=>now,every:5})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const pass=async ms=>{now+=ms;await wait(25)}
const g={epoch:7,round:4,names:['Sea','Sun'],teams:[['a','b','c'],['d','e']],session:{kind:'text',question:tag+':5',startAt:0}}
quiz.observe({g,host:true,now},'admin')
quiz.observe({g,me:'b',now},'kb')
quiz.observe({g,me:'d',now},'kd')
quiz.observe({g,me:'a',now},'ka')
await wait(20)
let v=quiz.peek()
// Leaders rotate with the league round: round 4 picks the second of three and the first of two.
assert.deepEqual(v.teams.map(t=>t.leader),['b','d'])
assert.ok(v.ready&&v.ai&&v.phase==='wait'&&v.n===5)
assert.ok(!quiz.act({key:'kb',epoch:7,act:'buzz'}))
g.session.startAt=now+3000
quiz.observe({g,host:true,now},'admin')
assert.equal(quiz.peek().phase,'intro')
await pass(11000)
v=quiz.peek()
assert.ok(v.phase==='read'&&v.i===0&&v.q.text==='What is two plus two?'&&v.answer===undefined)
assert.ok(!quiz.act({key:'kb',epoch:7,act:'buzz'}))
await pass(6000)
assert.equal(quiz.peek().phase,'open')
// Only a team leader can buzz, and only the host can judge a spoken answer.
assert.ok(!quiz.act({key:'ka',epoch:7,act:'buzz'}))
assert.ok(!quiz.act({key:'kb',epoch:6,act:'buzz'}))
assert.ok(quiz.act({key:'kb',epoch:7,act:'buzz'}))
assert.ok(!quiz.act({key:'kd',epoch:7,act:'buzz'}))
v=quiz.peek()
assert.ok(v.phase==='answer'&&v.buzz===0&&v.answer==='Four')
assert.ok(!quiz.act({key:'kb',epoch:7,act:'judge',right:true}))
assert.ok(quiz.act({key:'admin',epoch:7,act:'judge',right:false}))
// A wrong answer locks that team out and reopens the question for the other.
v=quiz.peek()
assert.ok(v.phase==='open'&&v.locked.includes(0)&&v.teams[0].score===0)
assert.ok(!quiz.act({key:'kb',epoch:7,act:'buzz'}))
assert.ok(quiz.act({key:'kd',epoch:7,act:'buzz'}))
assert.ok(quiz.act({key:'admin',epoch:7,act:'judge',right:true}))
v=quiz.peek()
assert.ok(v.phase==='reveal'&&v.right===true&&v.teams[1].score===1&&v.answer==='Four')
await pass(6000)
// Multiple choice is marked the moment the leader picks.
assert.equal(quiz.peek().i,1)
await pass(6000)
assert.ok(quiz.act({key:'kb',epoch:7,act:'buzz'}))
assert.equal(quiz.peek().answer,undefined)
assert.ok(!quiz.act({key:'kd',epoch:7,act:'pick',index:1}))
assert.ok(!quiz.act({key:'admin',epoch:7,act:'judge',right:true}))
assert.ok(quiz.act({key:'kb',epoch:7,act:'pick',index:1}))
v=quiz.peek()
assert.ok(v.phase==='reveal'&&v.picked===1&&v.answer===1&&v.teams[0].score===1)
await pass(6000)
// Nobody buzzes: the answer is shown and no one scores.
await pass(6000);await pass(13000)
v=quiz.peek()
assert.ok(v.i===2&&v.phase==='reveal'&&v.buzz===-1&&v.answer==='Six')
// Both teams wrong on a multiple-choice question.
await pass(6000);await pass(6000)
assert.ok(quiz.act({key:'kd',epoch:7,act:'buzz'})&&quiz.act({key:'kd',epoch:7,act:'pick',index:3}))
assert.ok(quiz.act({key:'kb',epoch:7,act:'buzz'})&&quiz.act({key:'kb',epoch:7,act:'pick',index:2}))
v=quiz.peek()
assert.ok(v.phase==='reveal'&&v.locked.length===2&&v.answer===0)
// The host can skip, and the show ends on the final scores.
await pass(6000)
assert.ok(quiz.act({key:'admin',epoch:7,act:'skip'}))
await pass(6000)
v=quiz.peek()
assert.ok(v.phase==='final'&&v.teams[0].score===1&&v.teams[1].score===1&&v.q===undefined)
assert.ok(!quiz.act({key:'kb',epoch:7,act:'buzz'}))
// The final stays up while the same round is open, and clears when the league moves on.
quiz.observe({g:{...g,session:{...g.session,stopped:true}},now},'kb')
assert.equal(quiz.peek().phase,'final')
quiz.observe({g:{epoch:8,names:['Sea','Sun'],teams:g.teams},now},'kb')
assert.equal(quiz.peek(),undefined)
// Without a writer the built-in questions are used.
const plain=quizShow({writer:async()=>[],clock:()=>now,every:5})
plain.observe({g:{...g,epoch:9},host:true,now},'admin')
await wait(20)
assert.ok(plain.peek().ready&&!plain.peek().ai)
plain.stop();quiz.stop()
console.log('Quiz show: deals, model output checks, leaders, buzz order, lock-outs, judging, skips and the final passed')
