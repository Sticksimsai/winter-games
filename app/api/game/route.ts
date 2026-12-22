import {pictureCategories} from '../../game'
import {visual,dealPictures,pictureView} from './picture'
import {finish,resolve,passGolf} from './arena'
import {Room,prepare,playParty,visibleParty,freshPrompt} from './party'
import {getDb} from '../../../db'
import {rooms} from '../../../db/schema'
import {eq,and} from 'drizzle-orm'
import {env} from 'cloudflare:workers'
import {priorRounds,removalPlan,newBoard,current,move,initial,usesBuzz,standings,Outcome,PlayKind} from '../../game'
const err=(error:string)=>Response.json({error},{status:400})
export async function POST(req:Request){
 const b=await req.json() as {category?:string,fresh?:boolean,note?:string,cast?:string,prior?:{wins:number,draws:number,losses:number},easy?:boolean,paper?:number,rounds?:number,phoneView?:boolean,ai?:boolean,letter?:string,ink?:import('../../game').Stroke[],index:number,moves:number,names:string[],key:string,act:string,pid:string,epoch:number,spin:number,mode:number,name:string,face:number,code:string,results:Record<string,Outcome>,round:number,match:string,kind:PlayKind,question:string,options:string[],ids:string[],duration:number,answer:string,adminView:boolean,sessionProof?:string,returnProof?:boolean}
 const {key,act,pid}=b,id='aminleague01'
 if(typeof key!=='string'||!/^[-a-f0-9]{36}$/.test(key))return err('Invalid player')
 const secret=(env as unknown as {AMIN_ADMIN?:string}).AMIN_ADMIN
 const headers=new Headers({'Cache-Control':'no-store'})
 // The Render gateway passes only the signed value across the hosting boundary.
 const proof=typeof b.sessionProof==='string'?b.sessionProof:req.headers.get('cookie')?.match(/(?:^|; *)amin_session=([^;]+)/)?.[1]
 const cookie=proof?.match(/^(\d{13})\.([a-f0-9]{64})$/)
 let sessionProof:string|undefined
 async function sign(expiry:string){
 const bytes=new TextEncoder()
 const k=await crypto.subtle.importKey('raw',bytes.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,bytes.encode(expiry)))).map(v=>v.toString(16).padStart(2,'0')).join('')
 }
 let host=!!(secret&&cookie&&Number(cookie[1])>Date.now()&&cookie[2]===await sign(cookie[1]))
 if(act==='login'||act==='logout'){
 host=act==='login'
 if(host&&(!secret||b.code!==secret))return err('Invalid admin code')
 const expiry=String(Date.now()+43200000)
 const value=host?expiry+'.'+await sign(expiry):''
 if(b.returnProof===true)sessionProof=value
 else headers.set('Set-Cookie','amin_session='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(host?43200:0))
 }
 const config=env as unknown as {ANTHROPIC_API_KEY?:string,ANTHROPIC_MODEL?:string}
 let suggestion:Promise<string|undefined>|undefined
 const db=getDb()
 const passive=['read','login','logout'].includes(act)
 for(let i=0;i<8;i++){
 const [r]=await db.select().from(rooms).where(eq(rooms.id,id))
 if(!r){await db.insert(rooms).values({id,owner:'league',data:JSON.stringify(initial),rev:0}).onConflictDoNothing();continue}
 const g:Room & {rosterVersion?:number}=JSON.parse(r.data)
 // Replace only the untouched, unpaired demo league. Never reset a live game.
 const roster=(env as unknown as {AMIN_ROSTER?:string}).AMIN_ROSTER?.split(',').map(n=>n.trim())
 const seed=roster?.length===12 && !g.history.length && !g.spin && !g.open && !g.winner &&
   g.players.length===initial.players.length && g.players.every((x,j)=>!x.key&&!x.score&&x.id===initial.players[j].id&&x.name===initial.players[j].name&&x.face===j)
 if(seed)g.players=roster.map((name,i)=>({id:'family-'+i,name,face:48000+i,score:0,form:[]}))
 const extend=roster?.length===12 && (g.rosterVersion??0)<12 && g.players.some(x=>x.id.startsWith('family-'))
 if(extend){
 const existing=g.players.find(x=>x.id==='family-11'||x.name.toLowerCase()===roster[11].toLowerCase())
 if(existing)existing.face=48011
 else if(g.players.length<24)g.players.push({id:'family-11',name:roster[11],face:48011,score:0,form:[]})
 g.rosterVersion=12
 }
 const extra=(env as unknown as {AMIN_PLAYER_13?:string}).AMIN_PLAYER_13?.trim()
 let added=false
 if(extra&&g.rosterVersion===12&&g.players.some(x=>x.id.startsWith('family-'))){
 const existing=g.players.find(x=>x.id==='family-12'||x.name.trim().toLowerCase()===extra.toLowerCase())
 if(existing||g.players.length<24){
 if(existing)existing.face=48012
 else g.players.push({id:'family-12',name:extra,face:48012,score:0,form:[]})
 g.rosterVersion=13
 added=true
 }
 }
 const additions=(env as unknown as {AMIN_PLAYERS_14_16?:string}).AMIN_PLAYERS_14_16?.split(',').map(n=>n.trim())
 if(additions?.length===3&&additions.every(Boolean)&&g.rosterVersion===13){
 // Keep the original ID, phone pairing and score history when someone was added manually.
 const matches=additions.map((name,i)=>g.players.find(x=>x.id==='family-'+(13+i)||x.name.trim().toLowerCase()===name.toLowerCase()))
 if(g.players.length+matches.filter(x=>!x).length<=24){
 additions.forEach((name,i)=>{
 const face=48013+i,existing=matches[i]
 if(existing){existing.face=face;existing.name=name}
 else g.players.push({id:'family-'+(13+i),name,face,score:0,form:[]})
 })
 g.rosterVersion=16
 added=true
 }
 }
 if(g.finale&&(!g.finalUntil||g.finalUntil<=Date.now())){g.finale=false;delete g.finalUntil}
 // A briefing has no deadline until the host starts the countdown.
 const pending=g.session
 const launched=!!(pending?.startAt&&Date.now()>=pending.startAt)
 if(pending&&launched){
 delete pending.startAt
 g.open=!pending.stopped
 }
 const pictureExpired=!!(g.open&&pending&&(visual(pending.kind)||pending.kind==='who')&&pending.ends<=Date.now())
 if(pictureExpired&&pending){pending.stopped=true;g.open=false}
 const expired=!!(g.open&&g.session?.party&&g.session.ends<=Date.now())
 if(expired){if(g.session?.party?.balls)passGolf(g);else finish(g)}
 const ps=g.players,p=ps.find(x=>x.id===pid),mine=ps.find(x=>x.key===key)
 const name=String(b.name||'').trim().slice(0,18),face=Math.abs(Number(b.face)|0)%50000
 function reset(){g.finale=false;delete g.finalUntil;delete g.award;delete g.session;g.epoch++;g.open=false;g.winner=''}
 const named=!!g.names?.length
 const drafted=g.teams.flat()
 function clear(){g.teams=g.names?.length?g.names.map(()=>[]):[[],[]];g.pick='';g.spin=0}
 // Remember the last full set of teams so the host can bring them back after a solo game.
 function keep(){if(g.names?.length&&g.teams.every(t=>t.length))g.saved={names:[...g.names],teams:g.teams.map(t=>[...t])}}
 // Take one player out of the draft and leave everyone else where they are.
 function undraft(id:string){g.teams=g.teams.map(t=>t.filter(x=>x!==id));if(g.pick===id)g.pick='';g.mode=1;reset()}
 function mystery(fresh=false,leg=1){
 const s=g.session!
 if(s.kind!=='who')return
 const order=Array.from({length:30},(_,i)=>i)
 for(let i=29;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[order[i],order[j]]=[order[j],order[i]]
 }
 s.who={fresh,order,secrets:[-1,-1],out:[[],[]],turn:(leg-1)%2,moves:0,winner:-1}
 }
 function brief(s:NonNullable<Room['session']>,leg:number,rounds:number){
 s.leg=leg;s.rounds=rounds;s.startAt=0;s.ends=0;g.open=false
 }
 async function advance(s:NonNullable<Room['session']>){
 if(!s.leg||!s.rounds||s.leg>=s.rounds)return
 const next=g.session={...s,question:'',options:s.kind==='choice'?['','','','']:[],party:undefined,passed:0,board:s.board?newBoard(s.board.sides):undefined,stopped:false,answers:{},submitted:[]}
 if(s.party?.ai)suggestion??=freshPrompt(s.kind,config)
 prepare(g,next,await suggestion)
 if(visual(next.kind)&&!dealPictures(next,g.vault??={},s.leg+1)){
 delete g.session
 return
 }
 mystery(s.who?.fresh,s.leg+1)
 brief(next,s.leg+1,s.rounds)
 if(s.kind==='buzz')g.buzzNumber=(g.buzzNumber||0)+1
 }
 if(g.session?.startAt!==undefined&&['award','record','stop','replay','reveal','skip'].includes(act))return err('Wait for the countdown')
 if(act==='costume'){
 const s=g.session
 if(!mine||!s||!['kart','circuit'].includes(s.kind)||s.startAt!==0||b.epoch!==g.epoch||!s.ids.includes(mine.id)||!Number.isInteger(b.index)||b.index<0||b.index>=8)return err('Choose a racer before the countdown')
 s.skins??={};s.skins[mine.id]=b.index
 }else if(act==='cheer'){
 if(!mine||!Number.isInteger(b.face)||b.face<0||b.face>7)return err('Join to cheer')
 const at=Date.now()
 g.cheers=[...(g.cheers||[]).filter(x=>at-x.at<3500).slice(-11),{id:crypto.randomUUID(),name:mine.name,face:mine.face,icon:b.face,at}]
 }else if(act==='join'||act==='add'){
 if(!host&&act==='add')return err('Host only')
 if(!name)return err('Enter a name')
 if(ps.length>=24)return err('Room full')
 if(ps.some(x=>x.name.toLowerCase()===name.toLowerCase()))return err('Choose another name')
 if(act==='join'&&mine)return err('Already joined')
 ps.push({id:crypto.randomUUID(),name,face,score:0,form:[],key:act==='join'?key:undefined})
 }else if(act==='claim'){
 if(!p||p.key||mine)return err('Player unavailable')
 p.key=key
 }else if(act==='leave'||act==='switch'){
 if(!mine||b.epoch!==undefined&&b.epoch!==g.epoch)return err('Game changed. Check your player.')
 if(act==='switch'){
 if(!p||p.key)return err('Player unavailable')
 p.key=key
 }
 delete mine.key
 if(!g.session&&named&&drafted.includes(mine.id)){g.teams.forEach((team,i)=>g.teams[i]=team.filter(id=>id!==mine.id));g.mode=1;g.pick='';g.epoch++}
 }else if(['flip','box','walk','tag','light','report','ballot','tap','aim','putt','vote','letter','sketch','hit','stand'].includes(act)){
 if(!mine||!g.session?.party||!g.open||g.epoch!==b.epoch||!g.session.ids.includes(mine.id)||!playParty(g,mine.id,act,b))return err('That move is no longer available')
 }else if(act==='move'){
 const s=g.session,board=s?.board
 if(!mine||!s||!board||!g.open||s.stopped||Date.now()>=s.ends||g.epoch!==b.epoch||board.moves!==b.moves||current(board)!==mine.id||!move(s,b.index))return err('Move unavailable')
 if(s.stopped)g.open=false
 }else if(act==='mystery'){
 const s=g.session,w=s?.who,side=g.teams.findIndex(t=>mine&&t.includes(mine.id))
 if(!mine||!s||!w||!s.ids.includes(mine.id)||side<0||!g.open||s.ends<=Date.now()||g.epoch!==b.epoch)return err('Round closed')
 const i=b.index,valid=Number.isInteger(i)&&i>=0&&i<30
 if(b.answer==='pick'&&w.secrets[side]<0&&valid)w.secrets[side]=i
 else{
 if(w.secrets.includes(-1)||side!==w.turn||b.moves!==w.moves)return err('Check the board again')
 const out=w.out[side]
 if(b.answer==='flip'&&valid){
 if(out.includes(i))out.splice(out.indexOf(i),1)
 else out.push(i)
 }else if(b.answer==='pass')w.turn=1-side
 else if(b.answer==='guess'&&valid){
 w.winner=w.secrets[1-side]===i?side:1-side
 s.stopped=true;g.open=false
 }else return err('Invalid move')
 }
 w.moves++
 }else if(act==='remember'){
 const s=g.session
 if(!mine||s?.kind!=='memory'||!s.ids.includes(mine.id)||g.epoch!==b.epoch||!g.open||Date.now()>=s.ends||Date.now()<s.ends-60000)return err('Recall is closed')
 if(typeof b.answer!=='string'||b.answer.length>700||!Number.isSafeInteger(b.index)||b.index<1)return err('Invalid list')
 if(b.note!==undefined&&(typeof b.note!=='string'||b.note.length>12000||!/^([A-Za-z0-9_-]{4}|[.])*$/.test(b.note)))return err('Invalid handwriting')
 const edits=s.edits??={}
 if(b.index>(edits[mine.id]||0)){
 edits[mine.id]=b.index
 s.answers[mine.id]=b.answer
 if(b.note!==undefined)(s.notes??={})[mine.id]=b.note
 s.submitted=s.ids.filter(id=>s.answers[id]?.trim()||s.notes?.[id])
 }
 }else if(act==='buzz'||act==='answer'){
 const session=g.session
 if(!mine||!session||!session.ids.includes(mine.id)||!g.open||g.epoch!==b.epoch||Date.now()>=session.ends)return err('Round closed')
 if(act==='buzz'){
 if(!usesBuzz(session.kind)||mine.id===session.party?.lead)return err('No buzzer this round')
 if(session.submitted.includes(mine.id))return err('Already buzzed')
 session.submitted.push(mine.id)
 if(!g.winner)g.winner=mine.id
 if(session.submitted.length===session.ids.length-(session.party?.lead?1:0)){g.open=false;session.stopped=true}
 }else{
 const answer=typeof b.answer==='string'?b.answer.trim():''
 if(session.who||visual(session.kind)||session.board||session.party||session.kind==='buzz'||!answer||answer.length>140||(session.kind==='choice'&&!/^[ABCD]$/.test(answer)))return err('Invalid answer')
 if(session.submitted.includes(mine.id))return err('Answer already submitted')
 session.answers[mine.id]=answer
 session.submitted.push(mine.id)
 if(session.submitted.length===session.ids.length){session.stopped=true;g.open=false}
 }
 }else if(!passive){
 if(!host)return err('Only the host can do that')
 if(g.session?.ids.includes(pid)&&['remove','release'].includes(act))return err('Finish the game before removing a player')
 switch(act){
 case 'kick':{
 const s=g.session,plan=removalPlan(g,pid)
 if(!p||b.epoch!==g.epoch||!p.key&&!s?.ids.includes(pid)&&!drafted.includes(pid))return err('Player or game changed')
 delete p.key
 g.teams=g.teams.map(t=>t.filter(id=>id!==pid))
 if(g.pick===pid)g.pick=''
 if(!s||plan==='release'){
 if(named&&drafted.includes(pid)&&!s){g.mode=1;g.epoch++}
 break
 }
 if(plan==='lobby'){
 reset();g.mode=named?1:2
 break
 }
 s.ids=s.ids.filter(id=>id!==pid)
 delete s.skins?.[pid]
 delete s.answers[pid]
 const index=s.submitted.indexOf(pid)
 if(index>=0&&index<(s.passed||0))s.passed=(s.passed||0)-1
 s.submitted=s.submitted.filter(id=>id!==pid)
 if(plan==='restart'){
 reset()
 g.session={...s,party:undefined,board:s.board?newBoard(named?g.teams:s.ids.map(id=>[id])):undefined,answers:{},submitted:[],passed:0,stopped:false}
 prepare(g,g.session)
 brief(g.session,s.leg||1,s.rounds||1)
 }else{
 if(usesBuzz(s.kind))g.winner=s.submitted[s.passed||0]||''
 if(s.party?.hands)s.party.hands=s.party.hands.filter(h=>h.id!==pid)
 const allSubmitted=(usesBuzz(s.kind)||['text','choice'].includes(s.kind))&&s.submitted.length===s.ids.length-(s.party?.lead?1:0)
 if(s.party?.hands?.every(h=>h.done)||allSubmitted){
 s.stopped=true;g.open=false
 }
 }
 break
 }
 case 'passGolf':{
 const p=g.session?.party
 if(expired||!g.open||!p?.balls||g.epoch!==b.epoch||p.balls[p.golfer??0].id!==pid||p.balls[p.golfer??0].shots!==b.index||!passGolf(g))return err('Turn changed')
 break
 }
 case 'speaker':{
 const p=g.session?.party
 if(!g.open||g.epoch!==b.epoch||!p?.alive||!['clues','vote'].includes(p.stage!)||p.step!==b.index||b.moves!==(p.speaker??0))return err('Turn changed')
 p.speaker=((p.speaker??0)+1)%p.alive.length
 break
 }
 case 'phase':{
 const s=g.session
 if(!s?.party?.stage||!g.open||g.epoch!==b.epoch||b.index!==s.party.step)return err('Phase has changed')
 if(s.party.hunt&&s.party.stage!=='meeting')return err('Report first')
 if(s.party.stage==='vote'&&!s.party.count)return err('Wait for a vote')
 resolve(g);break
 }
 case 'newPhotos':{
 const s=g.session
 if(!s||s.startAt!==0||!visual(s.kind)||b.epoch!==g.epoch)return err('Game changed')
 if(s.kind==='rebus'&&b.category!==undefined){
 if(!pictureCategories.includes(b.category))return err('Choose a picture category')
 s.category=b.category
 }
 if(!dealPictures(s,g.vault??={}))return err('Not enough fresh puzzles for the remaining rounds. Choose another category.')
 break
 }
 case 'countdown':{
 const s=g.session
 if(!s||s.startAt!==0||g.epoch!==b.epoch)return err('Countdown already started')
 if(['buzz','choice','text'].includes(s.kind)){
 if(typeof b.question!=='string'||b.question.length>200)return err('Check the question')
 s.question=b.question.trim()
 if(s.kind==='choice'){
 if(!Array.isArray(b.options)||b.options.length!==4||b.options.some(x=>typeof x!=='string'||x.length>60))return err('Check the choices')
 s.options=b.options
 }
 }
 delete g.award
 if(s.who?.fresh&&typeof b.cast==='string'&&b.cast.length<2048&&/^https:\/\/[a-z0-9.-]+\.(cloudfront.net|higgsfield.ai|higgsfield.com|higgsfield.cloud)\//i.test(b.cast))s.who.cast=b.cast
 s.startAt=Date.now()+3300;s.ends=s.startAt+1000*s.duration
 break
 }
 case 'skip':{
 const s=g.session
 if(!s||g.epoch!==b.epoch)return err('Game changed')
 reset();await advance(s);break
 }
 case 'prior':{
 if(!p||p.openingPoints===undefined||!b.prior)return err('No restored record for this player')
 const {wins,draws,losses}=b.prior
 if(![wins,draws,losses].every(n=>Number.isInteger(n)&&n>=0)||wins+draws+losses>priorRounds||3*wins+draws!==p.openingPoints)return err('Check the results against the restored points')
 p.prior={wins,draws,losses}
 break
 }
 case 'edit':if(p&&name){if(ps.some(x=>x!==p&&x.name.toLowerCase()===name.toLowerCase()))return err('Choose another name');p.name=name;p.face=face}break
 case 'remove':g.players=ps.filter(x=>x!==p);if(g.winner===pid)reset();if(!named)clear();else if(drafted.includes(pid))undraft(pid);break
 case 'release':if(p)delete p.key;if(named&&drafted.includes(pid))undraft(pid);break
 case 'reveal':{
 const s=g.session
 if(!s?.party?.lead||b.epoch!==g.epoch)return err('No clue available')
 s.party.revealed=true;g.open=false;s.stopped=true;break
 }
 case 'letterHint':{
 const s=g.session
 if(s?.kind!=='rebus'||s.startAt!==undefined||b.epoch!==g.epoch||!g.open)return err('Puzzle closed')
 s.hint=true
 break
 }
 case 'incorrect':{
 const s=g.session
 if(!s||!usesBuzz(s.kind)||b.epoch!==g.epoch||!pid||pid!==s.submitted[s.passed||0])return err('The queue changed')
 s.passed=(s.passed||0)+1
 g.winner=s.submitted[s.passed]||''
 break
 }
 case 'continue':
 if(!g.award||b.epoch!==g.epoch)return err('Round changed')
 delete g.award;break
 case 'reviewItem':{
 const active=g.session
 if(active?.kind!=='memory'||!active.stopped||b.epoch!==g.epoch||!active.ids.includes(pid)||!Number.isInteger(b.index)||b.index<0||b.index>=24)return err('Review unavailable')
 const line=pictureView(active,Date.now()).report?.scores.find(x=>x.id===pid)
 if(!line||line.hits.includes(b.index)!==b.easy)return err('The score changed. Check the review.')
 const corrections=active.corrections??={}
 corrections[pid]=b.easy?line.hits.filter(x=>x!==b.index):[...line.hits,b.index]
 break
 }
 case 'pictureScore':case 'award':case 'record':{
 const active=g.session
 if(active&&b.epoch!==g.epoch)return err('The round has changed')
 if(act==='pictureScore'){
 if(!active||active.kind!=='memory'||!active.stopped)return err('Wait for the results')
 const report=pictureView(active,Date.now()).report
 if(!report?.leaders.length)return err('No correct answers')
 b.results=report.results
 }
 if(act==='award'){
 if(!active||!active.ids.includes(pid)&&pid!=='draw')return err('Select a player in this round')
 if(usesBuzz(active.kind)&&pid!=='draw'&&pid!==active.submitted[active.passed||0])return err('Judge the current buzzer first')
 const winners=named?g.teams.find(t=>t.includes(pid)):[pid]
 b.results=Object.fromEntries(active.ids.filter(id=>named||id!==active.party?.lead).map(id=>[id,pid==='draw'?'D':winners?.includes(id)?'W':'L'])) as Record<string,Outcome>
 }
 if(active&&Object.keys(b.results||{}).some(id=>!active.ids.includes(id)))return err('Only active players can score')
 if(g.round!==b.round)return err('Round changed. Reopen the result form.')
 if(named&&(g.mode!==2||b.epoch!==g.epoch||Object.keys(b.results||{}).length!==drafted.length||g.teams.some(t=>!t.length||t.some(id=>!b.results?.[id]||b.results[id]!==b.results[t[0]]))))return err('Choose one result per team')
 const entries=Object.entries(b.results||{})
 if(!entries.length||entries.some(([id,v])=>!ps.some(x=>x.id===id)||!['W','D','L'].includes(v)))return err('Choose valid results')
 g.history.push({id:crypto.randomUUID(),round:g.round,results:b.results,...(active?.double?{double:true}:{})})
 const solution=active?.kind==='rebus'?pictureView({...active,stopped:true,passed:active.submitted.length},Date.now()).solution:active?.party?.lead?g.vault?.word:undefined
 g.round++;reset()
 if(active){
 await advance(active)
 const label=act==='pictureScore'?ps.filter(x=>b.results[x.id]!=='L').map(x=>x.name).join(', '):pid==='draw'?'Draw':named?g.names?.[g.teams.findIndex(t=>t.includes(pid))]:p?.name
 g.award={label:(act==='pictureScore'&&Object.values(b.results).includes('D')?'Joint leaders · '+label:act==='record'?'Results in!':pid==='draw'?'Round drawn!':label+' wins!')+(solution?' · '+solution:''),until:Date.now()+11000}
 g.mode=2
 }else{keep();delete g.buzzNumber;delete g.names;clear();g.mode=0}
 break
 }
 case 'undo':{
 const last=g.history.at(-1)
 if(!last||last.id!==b.match)return err('Results have changed')
 g.round=last.round;g.history.pop();reset();break
 }
 case 'finale':
 if(g.session||!g.history.length&&!ps.some(x=>x.openingPoints))return err('Finish and score a round first')
 keep();delete g.buzzNumber;delete g.names;clear();g.mode=0;reset();g.finale=true;g.finalUntil=Date.now()+15000;break
 case 'resume':g.finale=false;break
 case 'mode':
 if(![0,2].includes(b.mode)||b.epoch!==g.epoch)return err('Game changed')
 keep();delete g.buzzNumber;delete g.names;clear();reset();g.mode=b.mode;break
 case 'configure':{
 if(g.session||b.epoch!==g.epoch||(g.mode!==2&&!(g.mode===1&&!named)))return err('Reopen Games')
 if(b.restore===true){
 const last=g.saved
 if(!last)return err('No saved teams')
 keep();delete g.buzzNumber;g.names=[...last.names];clear()
 g.teams=last.teams.map(t=>t.filter(id=>ps.some(x=>x.id===id&&x.key)))
 reset();g.mode=g.teams.every(t=>t.length)&&!ps.some(x=>x.key&&!g.teams.flat().includes(x.id))?2:1;break
 }
 if(!Array.isArray(b.names)||b.names.length===1||b.names.length>12||b.names.some(n=>typeof n!=='string'||!n.trim()||n.length>22))return err('Check the team names')
 const names=b.names.map(n=>n.trim())
 if(new Set(names.map(n=>n.toLowerCase())).size!==names.length)return err('Use different team names')
 keep();delete g.buzzNumber;g.names=names;clear();reset();g.mode=names.length?1:2;break
 }
 case 'ready':
 if(!named||g.mode!==1||b.epoch!==g.epoch||g.teams.some(t=>!t.length)||ps.some(p=>p.key&&!drafted.includes(p.id)))return err('Finish picking teams first')
 g.mode=2;reset();break
 case 'draft':
 if(!named||g.session||b.epoch!==g.epoch)return err('Game changed')
 g.mode=1;reset();break
 case 'start':{
 if(b.kind==='rebus'&&b.category!==undefined&&!pictureCategories.includes(b.category))return err('Choose a picture category')
 if(b.epoch!==g.epoch||g.finale||g.session)return err('Game changed. Try again.')
 if(b.rounds!==undefined&&(!Number.isInteger(b.rounds)||b.rounds<1||b.rounds>10))return err('Choose 1–10 rounds')
 if(visual(b.kind)&&named)return err('Choose individual play for this game')
 if(b.kind==='memory')b.duration=90
 if(b.kind==='who'&&(!named||g.teams.length!==2||g.teams.some(t=>!t.length)))return err('Pick two teams first')
 if(!['who','memory','rebus','buzz','text','choice','snap','hunt','vault','dots','charades','draw','hang','cards','kart','circuit','bash','race','golf','imposter','mafia'].includes(b.kind)||!Number.isInteger(b.duration)||b.duration<5||b.duration>300)return err('Choose 5–300 seconds')
 if(b.kind==='draw'&&b.duration>120)return err('Drawing rounds last up to 120 seconds')
 if(!Array.isArray(b.ids)||!b.ids.length||new Set(b.ids).size!==b.ids.length||b.ids.some(id=>!ps.some(x=>x.id===id&&x.key)))return err('Select players who have joined')
 if(named&&(g.mode!==2||drafted.length!==b.ids.length||drafted.some(id=>!b.ids.includes(id))))return err('Finish picking teams first')
 if(typeof b.question!=='string'||b.question.length>200)return err('Question too long')
 const options=b.kind==='choice'?b.options:[]
 if(!Array.isArray(options)||(b.kind==='choice'&&options.length!==4)||options.some(v=>typeof v!=='string'||v.length>60))return err('Check the choices')
 if(b.kind==='vault'&&(!named||g.teams.length!==2))return err('Choose two teams for Bank or No Bank')
 if(b.kind==='bash'&&(!named||g.teams.length!==2))return err('Choose two teams for Tug of War')
 const sides=named?g.teams:b.ids.map(id=>[id])
 const minimum=b.kind==='hunt'?5:b.kind==='mafia'?4:b.kind==='imposter'?3:['race','kart','circuit'].includes(b.kind)?2:1
 if(b.ids.length<minimum)return err('Select at least '+minimum+' players')
 if(named&&['hunt','mafia','imposter'].includes(b.kind))return err('Choose individual mode for hidden roles')
 const mini=['grid','dots'].includes(b.kind)
 if(['charades','draw','cards'].includes(b.kind)&&b.ids.length<2)return err('Select at least two players')
 if(mini&&sides.length!==2)return err('Check the number of sides')
 reset();g.mode=2;g.open=true
 if(b.kind==='buzz')g.buzzNumber=(g.buzzNumber||0)+1
 g.session={board:mini?newBoard(sides):undefined,kind:b.kind,duration:b.duration,ends:Date.now()+1000*b.duration,ids:b.ids,question:b.question.trim(),options,answers:{},submitted:[]}
 if(b.double===true)g.session.double=true
 if(b.kind==='draw')g.session.easy=b.easy!==false
 const useAI=!g.session.easy&&b.ai===true&&['charades','draw','hang'].includes(b.kind)
 if(useAI)suggestion??=freshPrompt(b.kind,config)
 prepare(g,g.session,await suggestion)
 if(g.session.kind==='rebus')g.session.category=b.category
 if(visual(g.session.kind)&&!dealPictures(g.session,g.vault??={}))return err('Choose a picture category')
 g.session.ends=Date.now()+1000*b.duration
 mystery(b.fresh===true)
 if(b.rounds)brief(g.session,1,b.rounds)
 break
 }
 case 'stop':if(g.session&&b.epoch===g.epoch){if(g.session.party)finish(g);else{g.session.stopped=true;g.open=false}}break
 case 'replay':{
 if(!g.session||b.epoch!==g.epoch)return err('Game changed')
 const session=g.session
 reset();g.open=true;g.session={...session,party:undefined,passed:0,board:session.board?newBoard(session.board.sides):undefined,stopped:false,ends:Date.now()+1000*session.duration,answers:{},submitted:[]}
 if(session.party?.ai)suggestion??=freshPrompt(session.kind,config)
 prepare(g,g.session,await suggestion)
 if(visual(g.session.kind)&&!dealPictures(g.session,g.vault??={}))return err('No spare puzzles. Continue to the next round.')
 g.session.ends=Date.now()+1000*session.duration
 mystery(session.who?.fresh,session.leg)
 if(session.rounds)brief(g.session,session.leg||1,session.rounds)
 break
 }
 case 'close':if(b.epoch===g.epoch)reset();break
 case 'restart':case 'empty':if(act==='empty')g.players=[];ps.forEach(x=>{x.score=0;delete x.openingPoints;delete x.prior});g.finale=false;g.history=[];g.round=1;delete g.buzzNumber;delete g.names;delete g.saved;g.mode=0;clear();reset();break
 case 'clear':case 'spin':{
 if(!named||g.mode!==1||g.session||g.spin!==b.spin||g.epoch!==b.epoch)return err('Draw already updated')
 if(act==='clear'){clear();reset();break}
 const joined=ps.filter(p=>p.key)
 const pool=joined.filter(p=>!drafted.includes(p.id))
 if(!pool.length||joined.length<g.teams.length)return err('Wait for more players')
 const sizes=g.teams.map(t=>t.length)
 g.pick=pool[Math.floor(Math.random()*pool.length)].id
 g.teams[sizes.indexOf(Math.min(...sizes))].push(g.pick);g.spin++;break
 }
 default:return err('Unknown action')
 }}
 standings(g)
 const changed=!passive||seed||extend||added||pictureExpired||expired||launched
 if(changed){const result=await db.update(rooms).set({data:JSON.stringify(g),rev:r.rev+1}).where(and(eq(rooms.id,id),eq(rooms.rev,r.rev)));if(!result.meta.changes)continue}
 const session=g.session
 const paired=g.players.find(x=>x.key===key)
 const answers=host&&b.adminView&&!visual(session?.kind)?session?.answers:paired&&session?.answers[paired.id]?{[paired.id]:session.answers[paired.id]}:{}
 const now=Date.now()
 const {vault,...publicGame}=g
 const briefing=session?.startAt!==undefined
 const photos=session&&visual(session.kind)?{
 notes:host&&b.adminView&&session.stopped?session.notes:paired?{[paired.id]:session.notes?.[paired.id]||''}:undefined,
 played:undefined,pictureIds:undefined,corrections:undefined,edits:paired?{[paired.id]:session.edits?.[paired.id]||0}:undefined,
 ...(!briefing||host&&b.adminView?pictureView(session,now,!!(host&&b.adminView)):{})
 }:{report:undefined}
 if(photos.report&&!(host&&b.adminView))for(const score of photos.report.scores)if(score.id!==paired?.id)score.review=[]
 const party=session&&!briefing?visibleParty(session,vault,b.phoneView&&!b.adminView?paired?.id||'':'',!!session.stopped||now>=session.ends):undefined
 return Response.json({now,sessionProof,g:{...publicGame,hangPlus:true,bonusReady:true,soundOnly:true,teamKeep:true,cheerSet:8,aiReady:!!(config.ANTHROPIC_API_KEY&&config.ANTHROPIC_MODEL),open:!!session&&g.open&&now<session.ends,session:session?{...session,who:session.who?{...session.who,secrets:session.who.secrets.map((n,i)=>session.stopped||paired&&b.phoneView&&!b.adminView&&g.teams[i].includes(paired.id)?n:n<0?-1:-2)}:undefined,answers,party,...(briefing&&!(host&&b.adminView)?{question:'',options:[]}:{}),...(visual(session.kind)?photos:{}),...(briefing?{stopped:false}:{})}:undefined,players:g.players.map(x=>({...x,key:x.key?'paired':''}))},rev:r.rev+Number(changed),host,me:g.players.find(x=>x.key===key)?.id||''},{headers})
 }
 return err('Busy, try again')
}
