import {WebSocketServer} from 'ws'
export function attachControls(server,course){
 const pool=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false})
 server.on('upgrade',(req,socket,head)=>{
 if(req.url!=='/stick'||!['https://','http://'].some(prefix=>req.headers.origin===prefix+req.headers.host))return socket.destroy()
 pool.handleUpgrade(req,socket,head,ws=>{
 let second=0,count=0
 ws.on('error',()=>ws.terminate())
 ws.on('message',data=>{
 const now=Math.floor(Date.now()/1000)
 if(now!==second){second=now;count=0}
 if(++count>200)return ws.close(1008)
 try{
 const c=JSON.parse(data.toString())
 const ok=course.input(c)
 if(ws.bufferedAmount<4096)ws.send(JSON.stringify({ok,seq:c.seq}))
 }catch{ws.close(1007)}
 })
 })
 })
}
