import {studio} from './studio.mjs'

import {attachControls} from './controls.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {relay} from './circuit.mjs'
import {quizShow} from './quiz.mjs'
import {bankShow} from './bank.mjs'
const course=relay(),quiz=quizShow(),bank=bankShow()
const jobs=new Map()
async function makeCast(job){
 const headers={Authorization:'Key '+process.env.HF_CREDENTIALS,'Content-Type':'application/json'}
 async function request(path,body){
 const res=await fetch('https://api.higgsfield.ai/'+path,{method:body?'POST':'GET',headers,body:body&&JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('Cast request failed')
 return res.json()
 }
 try{
 const theme=['winter carnival','ocean explorers','forest festival','space camp','music club','vintage village','storybook inventors'][Math.floor(Math.random()*7)]
 const {request_id}=await request('bytedance/seedream/v5.0/pro/text-to-image',{prompt:'A precise game sprite sheet of 30 DIFFERENT original cartoon character head icons for a family mystery guessing game. STRICT rectangular 6 COLUMNS and 5 ROWS, each of the thirty cells is equal width & equal height. Absolutely no gutters, no lines, no words, no labels, no borders. Full bleed flat warm cream background throughout. Center each individual portrait in its cell, all heads entirely contained with generous internal margin even for hats. Playful polished 3D clay toy portraits, expressive eyes, soft studio light, colorful clothing visible at shoulders. Bold distinctive silhouettes easily readable when tiny. Wide range of hair, skin tones, ages, accessories, facial hair.  Family friendly, fully clothed, no text or brands. Invent unique people for a '+theme+' theme. Some hats, some beards, some glasses, some freckles. Exactly 6 across and 5 down.',aspect_ratio:'4:3',resolution:'2k'})
 if(!request_id)throw Error()
 for(let i=0;i<60;i++){
 await new Promise(resolve=>setTimeout(resolve,2500))
 const result=await request('requests/'+encodeURIComponent(request_id)+'/status')
 if(result.status==='completed'){
 const url=result.images?.[0]?.url||result.output?.images?.[0]?.url
 if(!url||!/^https:\/\/[a-z0-9.-]+\.(cloudfront.net|higgsfield.ai|higgsfield.com|higgsfield.cloud)\//i.test(url))break
 job.preview=url;job.status='ready';return
 }
 if(['failed','nsfw','canceled'].includes(result.status))break
 }
 }catch{}
 job.status='fallback'
}
function castFor(data,payload){
 if(!data.g||!data.host||!payload.adminView||!process.env.HF_CREDENTIALS)return
 data.g.castReady=true
 const s=data.g.session
 if(!s?.who?.fresh||s.startAt!==0)return
 const id=data.g.epoch
 let job=jobs.get(id)
 if(!job&&['start','replay','award','skip','record'].includes(payload.act)){
 job={status:'making'}
 if(jobs.size>=100)jobs.delete(jobs.keys().next().value)
 jobs.set(id,job)
 void makeCast(job)
 }
 Object.assign(s.who,job)
}
const api='https://merry-games-club-84.sticksimsai.chatgpt.site/api/game'
const photos=JSON.parse(await readFile('render-dist/photos.json','utf8').catch(()=>'{}'))
const live=studio(Date.now,photos)
const types={webp:'image/webp',jpg:'image/jpeg',html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',txt:'text/plain',mp3:'audio/mpeg',mp4:'video/mp4',json:'application/json',png:'image/png'}
const server=createServer(async(req,res)=>{
 try{
 const path=req.url.split('?')[0]
 if(path==='/healthz')return res.end('ok')
 if(path==='/circuit'&&req.method==='GET')return course.stream(req,res)
 if(path==='/quiz'&&req.method==='GET')return quiz.stream(req,res)
 if(path==='/studio'&&req.method==='GET')return live.stream(req,res)
 if(path==='/bank'&&req.method==='GET')return bank.stream(req,res)
 if((path==='/api/game'||path==='/controls'||path==='/quiz'||path==='/bank'||path==='/studio')&&req.method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json'))return res.writeHead(415).end()
 let body=''
 req.setEncoding('utf8')
 for await(const piece of req){body+=piece;if(body.length>16384)return res.writeHead(413).end()}
 const payload=JSON.parse(body)
 if(path==='/studio'){const ok=payload.read===true||live.act(payload);res.writeHead(ok?200:409,{'Content-Type':'application/json'});return res.end(JSON.stringify(live.peek()||null))}
 if(path==='/controls')return res.writeHead(course.input(payload)?204:409).end()
 if(path==='/quiz')return res.writeHead(quiz.act(payload)?204:409).end()
 if(path==='/bank')return res.writeHead(bank.act(payload)?204:409).end()
 const cookie=req.headers.cookie?.match(/(?:^|; *)amin_session=(\d{13}\.[a-f0-9]{64})(?:;|$)/)?.[1]
 const memoryOnly=payload.memoryOnly===true
 payload.sessionProof=memoryOnly?payload.sessionProof:cookie||''
 payload.returnProof=true
 const r=await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(7500)})
 const data=await r.json()
 if(r.ok)castFor(data,payload)
 const game=data.g?.session
 if(['memory','rebus'].includes(game?.kind))game.options=game.options.map(url=>photos[url]||url)
 if(r.ok){live.observe(data,payload.key);course.observe(data,payload.key);quiz.observe(data,payload.key);bank.observe(data,payload.key)}
 if(!memoryOnly){
   if(r.ok && payload.act==='login' && data.host && /^\d{13}\.[a-f0-9]{64}$/.test(data.sessionProof)){
     res.setHeader('Set-Cookie','amin_session='+data.sessionProof+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200')
   }
   delete data.sessionProof
 }
 if(payload.act==='logout')res.setHeader('Set-Cookie','amin_session=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0')
 res.writeHead(r.status,{'Cache-Control':'no-store','Content-Type':'application/json'}).end(JSON.stringify(data))
 return
 }
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[a-zA-Z0-9_-]+\.(html|js|css|woff2|svg|txt|webp|jpg|mp3|mp4|json|png)$/.test(file))return res.writeHead(404).end()
 const text=/\.(html|js|css|svg|json|txt)$/.test(file),accepts=String(req.headers['accept-encoding']||'')
 // Stamped script and styles and the photo cache never change; pages always revalidate; artwork and audio keep for a day.
 res.setHeader('Cache-Control',file.startsWith('photo-')||req.url.includes('?v=')?'public,max-age=31536000,immutable':text?'no-cache':'public,max-age=86400')
 if(text){
 res.setHeader('Vary','Accept-Encoding')
 for(const [name,ext] of [['br','.br'],['gzip','.gz']]){
 if(!new RegExp('\\b'+name+'\\b').test(accepts))continue
 const packed=await readFile('render-dist/'+file+ext).catch(()=>null)
 if(packed)return res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Content-Encoding':name}).end(packed)
 }
 }
 const data=await readFile('render-dist/'+file)
 const type=types[file.split('.').pop()],range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
 if(range&&(range[1]||range[2])){
 const from=range[1]?+range[1]:Math.max(0,data.length-+range[2]),to=range[1]&&range[2]?Math.min(+range[2],data.length-1):data.length-1
 if(from>to||from>=data.length)return res.writeHead(416,{'Content-Range':'bytes */'+data.length}).end()
 return res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':'bytes '+from+'-'+to+'/'+data.length,'Content-Length':to-from+1}).end(data.subarray(from,to+1))
 }
 res.writeHead(200,{'Content-Type':type,'Accept-Ranges':'bytes'}).end(data)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:502).end()}
})
attachControls(server,course)
server.listen(process.env.PORT||10000,'0.0.0.0')
