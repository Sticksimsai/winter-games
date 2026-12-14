import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const api='https://merry-games-club-84.sticksimsai.chatgpt.site/api/game'
const types={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',txt:'text/plain'}
createServer(async(req,res)=>{
 try{
 const path=req.url.split('?')[0]
 if(path==='/healthz')return res.end('ok')
 if(path==='/api/game'&&req.method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json'))return res.writeHead(415).end()
 let body=''
 req.setEncoding('utf8')
 for await(const piece of req){body+=piece;if(body.length>16384)return res.writeHead(413).end()}
 const cookie=req.headers.cookie?.match(/(?:^|; *)(amin_session=\d+\.[a-f0-9]+)/)?.[1]||''
 const r=await fetch(api,{method:'POST',headers:{'content-type':'application/json',cookie},body,redirect:'error',signal:AbortSignal.timeout(7500)})
 const session=r.headers.get('set-cookie')
 if(session?.startsWith('amin_session='))res.setHeader('Set-Cookie',session)
 res.writeHead(r.status,{'Cache-Control':'no-store','Content-Type':'application/json'}).end(await r.text())
 return
 }
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[a-zA-Z0-9_-]+\.(html|js|css|woff2|svg|txt)$/.test(file))return res.writeHead(404).end()
 const data=await readFile('render-dist/'+file)
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()]}).end(data)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:502).end()}
}).listen(process.env.PORT||10000,'0.0.0.0')
