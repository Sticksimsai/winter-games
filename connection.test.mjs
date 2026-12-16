import assert from 'node:assert/strict'
const memory=new Map()
global.window={crypto:global.crypto,setTimeout,clearTimeout,
 get localStorage(){throw Error('blocked')},
 sessionStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}}
memory.set('aminPlayer','bad')
const {playerKey,timedRequest}=await import('./app/connection.ts')
const key=playerKey()
assert.match(key,/^[-a-f0-9]{36}$/)
assert.equal((await import('./app/connection.ts?reload')).playerKey(),key)
Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked')}})
const ephemeral=await import('./app/connection.ts?blocked')
assert.notEqual(ephemeral.playerKey(),key)
assert.equal(ephemeral.playerKey(),ephemeral.playerKey())
global.AbortController=undefined
global.fetch=async()=>({json:()=>new Promise(()=>{})})
await assert.rejects(timedRequest('/',{},10,r=>r.json()),/timed out/)
global.fetch=async()=>({json:async()=>42})
assert.equal(await timedRequest('/',{},500,r=>r.json()),42)
console.log('Phone fallback and timeout recovery passed')
