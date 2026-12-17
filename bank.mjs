// "Bank or No Bank" runs here on the web server: one team sits in the hot seat against the Banker.
// This module hides the prizes, times every scene and takes the taps. The league server only
// knows that a round is being played and is told at the end whether the team beat the Banker.
export const tag='#bank'
export const prizes=[0,1,5,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,75000,100000,250000,500000,1000000]
// Cases to open before each call. Eighteen in all, which leaves the team's case and one other.
export const rounds=[5,4,3,3,2,1]
// Like the TV Banker: a lowball at first, then a bigger slice of the average every round.
const share=[.06,.11,.18,.3,.5,.8]
const FILM=2300,INTRO=11500,KEPT=6800,SHOWN=2700,RING=4200,UNBOX=3700
// [clip, seconds, words]. The clips are in public/ as banker-<clip>.mp3.
export const lines={
 intro:[['intro',9.7,'Good evening. Twenty cases. One million pounds. And me. The Banker. Let’s see how brave you really are.']],
 kept:[['kept',5.9,'Interesting choice. Guard that case well. I will be watching.']],
 call:[['call1',6.8,'Hello? It’s the Banker. I’ve been watching very closely. And I have an offer for you.'],['call2',4.8,'The Banker here. Don’t get too comfortable. Take a look at my offer.'],['call3',5.3,'Ring ring! It’s your favourite Banker. I think you’ll want to see this number.'],['call4',5,'You again. Still here? Let me make this very simple for you.'],['call5',4.9,'My, my. You are making me nervous. Here is my number.'],['last',4.3,'This is my final offer. There will not be another.']],
 low:[['low1',5,'It’s not much, I know. But then again, neither is your luck tonight.'],['low2',5.3,'A small offer, for a small chance. Bank, or no bank?'],['ask',5.2,'So. What will it be? Bank, or no bank?']],
 high:[['high1',4.4,'I’m feeling generous tonight. Don’t make me regret it.'],['high2',5.3,'That is a lot of money. Take it, and walk away while you still can.'],['ask',5.2,'So. What will it be? Bank, or no bank?']],
 deal:[['deal1',2.9,'Banked! A pleasure doing business with you.'],['deal2',3.6,'Sold! The Banker sleeps very well tonight.']],
 nodeal:[['nodeal1',3.7,'No bank? Bold. Very bold.'],['nodeal2',5.1,'You will regret that. Go on then. Open another case.']],
 ouch:[['ouch',3.8,'Ooh. That one hurt. The big money is gone.']],
 lucky:[['lucky',3.3,'Lucky. Very lucky. For now.']],
 swap:[['swap',6.3,'Two cases left. Yours, and one more. Tell me. Would you like to swap?']],
 unbox:[['final',3.4,'Now. Let’s see what was really in your case.']],
 win:[['win',5.6,'Well played. You have beaten the Banker. Do not tell anyone.']],
 lose:[['lose',4.9,'Ha ha! The Banker wins. The Banker always wins.']]
}
const tidy=n=>{const step=n<100?1:n<1000?10:n<10000?100:n<100000?500:1000;return Math.max(1,Math.round(n/step)*step)}
// The offer is a share of the average prize left in play, and the share only ever goes up.
export const quote=(left,round)=>tidy(left.reduce((a,b)=>a+b,0)/left.length*share[Math.min(round,share.length-1)])

export function bankShow({clock=Date.now,every=100,shuffle=list=>list.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])}={}){
 let show
 const viewers=new Set()
 const remaining=s=>s.values.filter((_,i)=>!(i in s.opened))
 function view(){
  const s=show,over=s.phase==='final',votes=[0,0]
  s.votes.forEach(yes=>votes[yes?0:1]++)
  return {epoch:s.epoch,phase:s.phase,now:clock(),at:s.at,until:s.until,team:s.team,kept:s.kept,opened:s.opened,last:s.last,
   round:s.round,left:s.left,offer:s.phase==='offer'||s.phase==='verdict'?s.offer:undefined,offers:s.offers,line:s.line,votes,
   banked:s.banked,swapped:s.swapped,other:s.other,
   // The team's own prize stays hidden until its case is opened.
   own:over||s.phase==='unbox'?s.values[s.kept]:undefined,all:over?s.values:undefined,
   take:over?s.banked??s.values[s.kept]:undefined,beat:over?s.beat:undefined}
 }
 function send(res){if(!res.destroyed&&show)res.write('data: '+JSON.stringify(view())+'\n\n')}
 const tell=()=>viewers.forEach(send)
 const say=(kind,n=show.moves)=>show.line=kind?lines[kind][n%lines[kind].length]:undefined
 function to(phase,ms,line){show.phase=phase;show.at=clock();show.until=ms?show.at+ms:0;if(line!==false)say(line);tell()}
 function finish(){
  const s=show,own=s.values[s.kept]
  s.beat=s.banked!==null?s.banked>=own:own>=Math.max(0,...s.offers)
  to('final',0,s.beat?'win':'lose')
 }
 function call(){
  const s=show
  s.offer=quote(remaining(s),s.round);s.votes.clear()
  to('ring',RING)
 }
 function tick(){
  const s=show
  if(!s||!s.live||!s.until||clock()<s.until)return
  if(s.phase==='intro')to('keep')
  else if(s.phase==='kept')to('open')
  else if(s.phase==='reveal')s.left?to('open'):call()
  else if(s.phase==='ring'){const line=lines.call[s.round];s.line=line;to('talk',line[1]*1000+700,false)}
  else if(s.phase==='talk')to('offer',0,s.offer>=40000?'high':'low')
  else if(s.phase==='verdict'){
   if(s.banked!==null)return to('unbox',UNBOX+FILM+3600,'unbox')
   s.round++
   if(s.round>=rounds.length){s.other=s.values.findIndex((_,i)=>i!==s.kept&&!(i in s.opened));return to('swap',0,'swap')}
   s.left=rounds[s.round];to('open')
  }
  else if(s.phase==='unbox')finish()
 }
 function stop(){if(show){clearInterval(show.timer);show=undefined}}
 function seat(g,spec){
  const round=Number.isInteger(g.round)?g.round:0,ids=g.session.ids||[]
  if(g.names?.length&&g.names.length===g.teams?.length){
   const k=spec[0]==='t'&&g.teams[+spec.slice(1)]?.length?+spec.slice(1):g.teams.findIndex(t=>t.length)
   if(k<0)return
   return {name:g.names[k],side:k,ids:[...g.teams[k]],leader:g.teams[k][round%g.teams[k].length]}
  }
  const id=spec[0]==='p'&&ids.includes(spec.slice(1))?spec.slice(1):ids[round%Math.max(1,ids.length)]
  const player=g.players?.find(p=>p.id===id)
  return player&&{name:player.name,side:-1,ids:[id],leader:id}
 }
 function observe(data,key){
  const g=data?.g,s=g?.session
  if(!g)return
  if(s?.kind!=='text'||typeof s.question!=='string'||!s.question.startsWith(tag)){
   // Keep the result on screen until the league moves on to another round.
   if(show&&g.epoch!==show.epoch)stop()
   return
  }
  if(!show||show.epoch!==g.epoch){
   stop()
   const team=seat(g,s.question.slice(tag.length+1))
   if(!team)return
   show={epoch:g.epoch,phase:'wait',at:clock(),until:0,live:false,team,values:shuffle(prizes),kept:-1,opened:{},last:-1,round:0,left:rounds[0],
    offer:0,offers:[],banked:null,swapped:false,other:-1,moves:0,votes:new Map(),keys:new Map(),hosts:new Set(),timer:setInterval(tick,every)}
  }
  if(key){
   if(data.host)show.hosts.add(key)
   if(typeof data.me==='string')show.keys.set(key,data.me)
   else if(!data.host)show.keys.delete(key)
  }
  // The show starts when the briefing countdown reaches zero.
  if(!show.live&&s.startAt>0){
   show.live=true
   to('intro',Math.max(0,s.startAt-(data.now||clock()))+INTRO,'intro')
  }
 }
 function act({key,epoch,act,index,yes}){
  const s=show
  if(!s||!s.live||s.epoch!==epoch||typeof key!=='string')return false
  const host=s.hosts.has(key),me=s.keys.get(key),lead=host||me===s.team.leader
  if(act==='vote'){
   // Everyone who is not holding the phone for the hot seat can shout through the poll.
   if(s.phase!=='offer'||!me||me===s.team.leader||typeof yes!=='boolean')return false
   s.votes.set(me,yes);tell();return true
  }
  if(act==='skip'){
   if(!host||!s.until)return false
   s.until=clock();tick();return true
  }
  if(!lead)return false
  if(act==='case'){
   if(!Number.isInteger(index)||index<0||index>=prizes.length)return false
   if(s.phase==='keep'){s.kept=index;s.moves++;to('kept',KEPT,'kept');return true}
   if(s.phase!=='open'||index===s.kept||index in s.opened)return false
   const value=s.values[index]
   s.opened={...s.opened,[index]:value};s.last=index;s.left--;s.moves++
   // The Banker only gloats when he is not about to pick up the phone.
   const line=s.left?value>=250000?'ouch':value<=5?'lucky':undefined:undefined
   to('reveal',FILM+SHOWN+(line?lines[line][0][1]*1000-900:0),line);return true
  }
  if(act==='bank'){
   if(s.phase!=='offer'||typeof yes!=='boolean')return false
   s.offers=[...s.offers,s.offer];s.moves++
   if(yes)s.banked=s.offer
   const line=lines[yes?'deal':'nodeal'][s.moves%2]
   s.line=line;to('verdict',1500+line[1]*1000,false);return true
  }
  if(act==='swap'){
   if(s.phase!=='swap'||typeof yes!=='boolean')return false
   if(yes){[s.kept,s.other]=[s.other,s.kept];s.swapped=true}
   s.moves++;to('unbox',UNBOX+FILM+3600,'unbox');return true
  }
  return false
 }
 function stream(req,res){
  if(!show||req.url!=='/bank?epoch='+show.epoch)return res.writeHead(409).end()
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
  res.write('retry: 800\n\n')
  viewers.add(res);res.on('close',()=>viewers.delete(res));send(res)
 }
 return {observe,act,stream,stop,peek:()=>show&&view(),secret:()=>show?.values}
}
