import {attachControls} from './controls.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {relay} from './circuit.mjs'
const course=relay()
const api='https://merry-games-club-84.sticksimsai.chatgpt.site/api/game'
const photos=JSON.parse(await readFile('render-dist/photos.json','utf8').catch(()=>'{}'))
const types={webp:'image/webp',jpg:'image/jpeg',html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',txt:'text/plain'}
const server=createServer(async(req,res)=>{
 try{
 const path=req.url.split('?')[0]
 if(path==='/healthz')return res.end('ok')
 if(path==='/circuit'&&req.method==='GET')return course.stream(req,res)
 if((path==='/api/game'||path==='/controls')&&req.method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json'))return res.writeHead(415).end()
 let body=''
 req.setEncoding('utf8')
 for await(const piece of req){body+=piece;if(body.length>16384)return res.writeHead(413).end()}
 const payload=JSON.parse(body)
 if(path==='/controls')return res.writeHead(course.input(payload)?204:409).end()
 const cookie=req.headers.cookie?.match(/(?:^|; *)amin_session=(\d{13}\.[a-f0-9]{64})(?:;|$)/)?.[1]
 const memoryOnly=payload.memoryOnly===true
 payload.sessionProof=memoryOnly?payload.sessionProof:cookie||''
 payload.returnProof=true
 const r=await fetch(api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(7500)})
 const data=await r.json()
 const game=data.g?.session
 if(['memory','rebus'].includes(game?.kind))game.options=game.options.map(url=>photos[url]||url)
 if(r.ok)course.observe(data,payload.key)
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
 if(!/^[a-zA-Z0-9_-]+\.(html|js|css|woff2|svg|txt|webp|jpg)$/.test(file))return res.writeHead(404).end()
 const data=await readFile('render-dist/'+file)
 if(file.startsWith('photo-'))res.setHeader('Cache-Control','public,max-age=31536000,immutable')
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()]}).end(data)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:502).end()}
})
attachControls(server,course)
server.listen(process.env.PORT||10000,'0.0.0.0')
