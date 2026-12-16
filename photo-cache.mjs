// Build a local mirror of the fixed catalogue. Never fetch URLs from a player.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const source=await readFile('app/api/game/picture.ts','utf8')
const urls=[...new Set(source.match(/https:\/\/(?:cdn\.dummyjson\.com|upload\.wikimedia\.org)\/[^"\s]+/g)||[])]
const cache={},until=Date.now()+45000
async function worker(queue,delay){
 while(queue.length&&Date.now()<until){
 const url=queue.shift()
 const wiki=url.includes('wikimedia.org')
 for(const photo of [url,wiki?url.replace('960px-','500px-'):url.replace('1.webp','thumbnail.webp')]){
 try{
 const res=await fetch(photo,{signal:AbortSignal.timeout(6000),headers:{'user-agent':'AminGames/1.0 (https://the-amin-games.onrender.com/)'}})
 if(!res.ok||!res.headers.get('content-type')?.startsWith('image/')){await res.body?.cancel();if(res.status===429)break;continue}
 const bytes=Buffer.from(await res.arrayBuffer())
 if(bytes.length<256||bytes.length>5000000)continue
 const file='photo-'+createHash('sha256').update(bytes).digest('hex').slice(0,24)+(wiki?'.jpg':'.webp')
 await writeFile('render-dist/'+file,bytes)
 cache[url]='/'+file
 break
 }catch{}
 }
 if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
 }
}
if(process.env.RENDER==='true'){
 const products=urls.filter(url=>url.includes('dummyjson.com')),commons=urls.filter(url=>url.includes('wikimedia.org'))
 await Promise.all([worker(products,0),worker(products,0),worker(products,0),worker(commons,240),worker(commons,240)])
 console.log('Photo catalogue cached',Object.keys(cache).length,'of',urls.length)
 console.log('Remote photos',urls.filter(url=>!cache[url]).map(url=>url.split('/').at(-2)).join(' '))
}
await writeFile('render-dist/photos.json',JSON.stringify(cache))
