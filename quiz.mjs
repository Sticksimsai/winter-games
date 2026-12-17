// "Are You Smarter Than a 12 Year Old?" runs here on the web server: it deals the questions,
// times each one, takes the first buzz and keeps the score. The league server only knows that
// a round is being played and receives the winning team at the end.
import {bank,clips} from './quiz-bank.mjs'

export const tag='#smarter'
const READ_GAP=900,OPEN=12000,REOPEN=8000,PICK=12000,SAY=40000,REVEAL=5200,INTRO=7500
const recent=[]
const shuffle=list=>list.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])

export function deal(count){
 // Alternate buzz-and-say with multiple choice, at most three from one subject, nothing from the last couple of shows.
 const fresh=bank.filter(q=>!recent.includes(q.id)),lists=[shuffle(fresh.filter(q=>!q.o)),shuffle(fresh.filter(q=>q.o))]
 const picked=[],used={}
 const take=list=>{
 const k=list.findIndex(q=>(used[q.cat]||0)<3)
 if(k<0)return false
 const q=list.splice(k,1)[0]
 used[q.cat]=(used[q.cat]||0)+1;picked.push(q);return true
 }
 while(picked.length<count){
 if(take(lists[picked.length%2])||take(lists[(picked.length+1)%2]))continue
 picked.push(shuffle(bank).find(q=>!picked.includes(q)))
 }
 picked.forEach(q=>{recent.push(q.id);if(recent.length>bank.length-2*count)recent.shift()})
 return picked.map(q=>({cat:q.cat,q:q.q,o:q.o,a:q.a,say:clips[q.id]?q.id:undefined,secs:clips[q.id]}))
}

// Check anything a model wrote before it reaches the screen.
export function clean(list,count){
 if(!Array.isArray(list))return []
 const out=[]
 for(const x of list){
 if(!x||typeof x.q!=='string'||typeof x.cat!=='string')continue
 const q=x.q.trim(),cat=x.cat.trim().slice(0,24)
 if(q.length<8||q.length>170||!cat||out.some(y=>y.q.toLowerCase()===q.toLowerCase()))continue
 if(Array.isArray(x.o)){
 const o=x.o.map(v=>String(v).trim())
 if(o.length!==4||o.some(v=>!v||v.length>42)||new Set(o.map(v=>v.toLowerCase())).size!==4||!Number.isInteger(x.a)||x.a<0||x.a>3)continue
 out.push({cat,q,o,a:x.a})
 }else{
 const a=typeof x.a==='number'?String(x.a):typeof x.a==='string'?x.a.trim():''
 if(!a||a.length>48)continue
 out.push({cat,q,a})
 }
 if(out.length===count)break
 }
 return out
}

async function write(count){
 const key=process.env.ANTHROPIC_API_KEY
 if(!key)return []
 const prompt='Write '+(count+3)+' quiz questions for a family TV-style game show called "Are You Smarter Than a 12 Year Old?". '
 +'Pitch every question at what a bright 12 year old in a UK school (Year 7) is taught. Use British English. '
 +'Mix the subjects: Science, Maths, Geography, History, English, General knowledge, with no more than three from one subject. '
 +'Alternate two formats. Format one is multiple choice: {"cat":subject,"q":question,"o":[four short options],"a":index of the right option from 0 to 3}. '
 +'Format two is said aloud: {"cat":subject,"q":question,"a":"the answer in a few words"}. '
 +'Every question must have exactly one clearly right answer, be answerable in a few seconds, and be suitable for children. No trick questions. '
 +'Vary the position of the right option. Reply with only a JSON array.'
 try{
 const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
 headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json'},
 body:JSON.stringify({model:process.env.ANTHROPIC_MODEL||'claude-haiku-5-5',max_tokens:2600,messages:[{role:'user',content:prompt}]})})
 if(!res.ok)return []
 const text=(await res.json()).content?.find(part=>part.type==='text')?.text||''
 return clean(JSON.parse(text.slice(text.indexOf('['),text.lastIndexOf(']')+1)),count)
 }catch{return []}
}

export function quizShow({writer=write,clock=Date.now,every=100}={}){
 let show
 const viewers=new Set()
 function view(){
 const s=show,q=s.qs[s.i],done=['reveal','final'].includes(s.phase)
 return {epoch:s.epoch,phase:s.phase,i:s.i,n:s.n,now:clock(),until:s.until,ready:!!s.qs.length,ai:s.ai,
 teams:s.teams.map((t,k)=>({name:t.name,leader:t.leader,score:s.scores[k]})),
 buzz:s.buzz,locked:s.locked,picked:s.picked,right:s.right,
 q:q&&s.phase!=='intro'&&s.phase!=='final'?{cat:q.cat,text:q.q,options:q.o,say:q.say}:undefined,
 // The answer goes out while someone is answering aloud so the host can judge it, and at the reveal.
 answer:q&&(done||s.phase==='answer'&&!q.o)?q.o?q.a:q.a:undefined}
 }
 function send(res){if(!res.destroyed&&show)res.write('data: '+JSON.stringify(view())+'\n\n')}
 const tell=()=>viewers.forEach(send)
 function to(phase,ms){show.phase=phase;show.until=ms?clock()+ms:0;tell()}
 function next(){
 const s=show
 s.i++;s.buzz=-1;s.locked=[];s.picked=-1;s.right=null
 if(s.i>=s.n)return to('final')
 const q=s.qs[s.i]
 to('read',(q.secs?q.secs*1000:1400+q.q.split(/\s+/).length*370)+READ_GAP)
 }
 function settle(right){
 const s=show
 s.right=right
 if(right){s.scores[s.buzz]++;return to('reveal',REVEAL)}
 s.locked.push(s.buzz)
 if(s.locked.length>=s.teams.length){s.buzz=-1;return to('reveal',REVEAL)}
 // A wrong answer locks that team out and hands the question to everyone else.
 s.wrong=s.buzz;s.buzz=-1;s.picked=-1
 to('open',REOPEN)
 }
 function tick(){
 const s=show
 if(!s||!s.live||!s.until||clock()<s.until)return
 if(s.phase==='intro'||s.phase==='reveal')next()
 else if(s.phase==='read')to('open',OPEN)
 else if(s.phase==='open'){s.right=null;s.buzz=-1;to('reveal',REVEAL)}
 else if(s.phase==='answer')settle(false)
 }
 function stop(){if(show){clearInterval(show.timer);show=undefined}}
 function observe(data,key){
 const g=data?.g,s=g?.session
 if(!g)return
 if(s?.kind!=='text'||typeof s.question!=='string'||!s.question.startsWith(tag)||!g.names?.length||g.names.length!==g.teams?.length){
 // Keep the final scores on screen until the league moves on to another round.
 if(show&&g.epoch!==show.epoch)stop()
 return
 }
 if(!show||show.epoch!==g.epoch){
 stop()
 const n=Math.min(15,Math.max(5,parseInt(s.question.slice(tag.length+1))||12))
 const turn=Number.isInteger(g.round)?g.round:0
 show={epoch:g.epoch,n,i:-1,phase:'wait',until:0,live:false,ai:false,qs:[],keys:new Map(),hosts:new Set(),
 teams:g.names.map((name,k)=>({name,ids:[...g.teams[k]],leader:g.teams[k][turn%g.teams[k].length]})),
 scores:g.names.map(()=>0),buzz:-1,locked:[],picked:-1,right:null,timer:setInterval(tick,every)}
 const mine=show
 // Fresh questions if a key is set, topped up from the built-in set.
 Promise.resolve(writer(n)).catch(()=>[]).then(written=>{
 if(show!==mine||mine.live)return
 const extra=written.length<n?deal(n-written.length):[]
 mine.qs=[...written,...extra].slice(0,n);mine.ai=written.length>0;tell()
 })
 setTimeout(()=>{if(show===mine&&!mine.qs.length){mine.qs=deal(n);tell()}},9000)
 }
 if(key){
 if(data.host)show.hosts.add(key)
 if(typeof data.me==='string')show.keys.set(key,data.me)
 else if(!data.host)show.keys.delete(key)
 }
 // The show starts when the briefing countdown reaches zero.
 if(!show.live&&s.startAt>0){
 if(!show.qs.length)show.qs=deal(show.n)
 show.live=true
 to('intro',Math.max(0,s.startAt-(data.now||clock()))+INTRO)
 }
 }
 function act({key,epoch,act,index,right}){
 const s=show
 if(!s||!s.live||s.epoch!==epoch||typeof key!=='string')return false
 const host=s.hosts.has(key),team=s.teams.findIndex(t=>t.leader===s.keys.get(key))
 const q=s.qs[s.i]
 if(act==='buzz'){
 if(s.phase!=='open'||team<0||s.locked.includes(team))return false
 s.buzz=team;s.picked=-1;s.right=null
 to('answer',q.o?PICK:SAY);return true
 }
 if(act==='pick'){
 if(s.phase!=='answer'||!q.o||team!==s.buzz||!Number.isInteger(index)||index<0||index>3)return false
 s.picked=index;settle(index===q.a);return true
 }
 if(!host)return false
 if(act==='judge'){
 if(s.phase!=='answer'||q.o||typeof right!=='boolean')return false
 settle(right);return true
 }
 if(act==='skip'){
 if(s.phase==='final'||s.phase==='wait')return false
 if(s.phase==='intro'||s.phase==='reveal')next()
 else{s.buzz=-1;s.right=null;to('reveal',REVEAL)}
 return true
 }
 return false
 }
 function stream(req,res){
 if(!show||req.url!=='/quiz?epoch='+show.epoch)return res.writeHead(409).end()
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
 res.write('retry: 800\n\n')
 viewers.add(res);res.on('close',()=>viewers.delete(res));send(res)
 }
 return {observe,act,stream,stop,peek:()=>show&&view()}
}
