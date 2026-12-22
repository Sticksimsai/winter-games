export type Outcome='W'|'D'|'L'
export type Player={id:string,name:string,face:number,score:number,openingPoints?:number,prior?:{wins:number,draws:number,losses:number},key?:string,form:Outcome[]}
export const initial={players:['Mum','Dad','Sophie','Jack','Grandma','Max'].map((name,i):Player=>({name,id:String(i),face:i,score:0,form:[]})),round:1,mode:0,open:false,winner:'',epoch:0,teams:[[],[]] as string[][],spin:0,pick:'',finale:false,cheers:[] as {id:string,face:number,name:string,icon:number,at:number}[],history:[] as {id:string,round:number,double?:boolean,results:Record<string,Outcome>}[]}
export type PlayKind='who'|'memory'|'rebus'|'kart'|'hunt'|'snap'|'vault'|'bash'|'circuit'|'buzz'|'text'|'choice'|'grid'|'dots'|'charades'|'draw'|'hang'|'cards'|'race'|'golf'|'imposter'|'mafia'
export type Mystery={secrets:number[],out:number[][],turn:number,moves:number,winner:number,order:number[],fresh:boolean,cast?:string,preview?:string,status?:string}
export const pictureCategories=["Animals", "Education", "History", "Seasons", "Food & Drink", "Geography", "Sports", "Entertainment"]
export type Session={
 category?:string,played?:number[],
 who?:Mystery,notes?:Record<string,string>,level?:number,takes?:number[],labels?:string[],
 letters?:number,initial?:string,hint?:boolean,
 solution?:string,corrections?:Record<string,number[]>,pictureIds?:number[],edits?:Record<string,number>,
 report?:{scores:{id:string,hits:number[],review:{guess:string,item:number}[]}[],labels:string[],leaders:string[],results:Record<string,Outcome>},
 track?:number,skins?:Record<string,number>, easy?:boolean, double?:boolean, rounds?:number, leg?:number, startAt?:number,
 kind:PlayKind, party?:Party, question:string, options:string[], ids:string[], duration:number,
 ends:number, answers:Record<string,string>, submitted:string[], passed?:number, stopped?:boolean,board?:Board
}
export type Game=typeof initial & {teamKeep?:boolean,saved?:{names:string[],teams:string[][]},hangPlus?:boolean,bonusReady?:boolean,soundOnly?:boolean,cheerSet?:number,castReady?:boolean,aiReady?:boolean,buzzNumber?:number,names?:string[],session?:Session,finalUntil?:number,award?:{label:string,until:number}}
// The recovered snapshot was taken before round 29. Each round awards 3, 1 or 0.
export const priorRounds=28
export function recordStats(p:Player){
 const pts=p.openingPoints??0
 const uncertain=p.openingPoints!==undefined&&!p.prior
 const wins=p.form.filter(x=>x==='W').length
 const draws=p.form.filter(x=>x==='D').length
 const losses=p.form.length-wins-draws
 const maxW=Math.floor(pts/3),minW=Math.max(0,Math.ceil((pts-priorRounds)/2))
 const minP=maxW+pts%3
 const count=(n:number,partial:boolean)=>String(n)+(uncertain&&partial?'+':'')
 const prior=p.prior
 return {
 played:count(p.form.length+(prior?prior.wins+prior.draws+prior.losses:minP),minP<priorRounds),
 wins:count(wins+(prior?.wins??minW),minW<maxW),
 draws:count(draws+(prior?.draws??pts%3),minW<maxW),
 losses:count(losses+(prior?.losses??0),minP<priorRounds),uncertain
 }
}
export const points=(r?:Outcome)=>r==='W'?3:r==='D'?1:0
export function standings(g:Game){
 for(const p of g.players){
 p.form=g.history.map(m=>m.results[p.id]).filter(Boolean)
 p.score=g.history.reduce((s,m)=>s+points(m.results[p.id])*(m.double?2:1),p.openingPoints??0)
 }
}

export const arcade={grid:'Tic-tac-toe',dots:'Dots & Boxes'}
export type Board={
 sides:string[][], turn:number, turns:number[], moves:number, cells:number[], boxes:number[],
 points:number[], closedBoxes?:number, winners?:number[]
}
export function newBoard(sides:string[][]):Board{
 return {sides,turn:0,turns:sides.map(()=>0),moves:0,cells:Array(12).fill(-1),boxes:Array(4).fill(-1),
 points:sides.map(()=>0)}
}
export function current(b:Board){
 const side=b.sides[b.turn]
 return side[b.turns[b.turn]%side.length]
}
export function winningLine(c:number[]){
 return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(line=>c[line[0]]>=0&&line.every(i=>c[i]===c[line[0]]))
}
export function move(s:Session,index:number){
 const b=s.board!
 const {turn:t,cells:c,points:p}=b
 let extra=false,finish=false
 if(b.winners||!Number.isInteger(index)||index<0||index>=(s.kind==='grid'?9:12))return false
 if(c[index]!==-1)return false
 c[index]=t
 if(s.kind==='grid'){
 if(winningLine(c)){
 p[t]=1;finish=true
 }
 finish=finish||b.moves===8
 }else{
 b.closedBoxes=0
 for(let i=0;i<4;i++){
 const left=6+i+Math.floor(i/2)
 if(b.boxes[i]===-1&&[i,i+2,left,left+1].every(k=>c[k]!==-1)){
 b.boxes[i]=t;p[t]++;b.closedBoxes++;extra=true
 }
 }
 finish=b.moves===11
 }
 b.moves++;b.turns[t]++
 if(finish){
 b.winners=p.map((_,i)=>i).filter(i=>p[i]===Math.max(...p))
 s.stopped=true
 }else if(!extra)b.turn=(t+1)%p.length
 return true
}

export const partyNames={kart:'Amin Grand Prix',hunt:'Lantern Watch',snap:'Snapfish',vault:'Bank or No Bank',bash:'Tug of War',circuit:'Skyline Scramble',race:'Shape Rush',golf:'Mini Golf',imposter:'Imposter',mafia:'Mafia',charades:'Charades',draw:'Draw & Guess',hang:'Hangman',cards:'Twenty-One'}
// "Are You Smarter Than a 12 Year Old?" rides on a Type answer round: the league server holds the round and
// the teams, the web server runs the show. The question text carries the marker and the number of questions.
export const smartTag='#smarter',smartName='Are You Smarter Than a 12 Year Old?'
export const bankTag='#bank'
export const isBank=(s?:{kind:string,question?:string})=>s?.kind==='text'&&!!s.question?.startsWith(bankTag)
export const isSmart=(s?:{kind:string,question?:string})=>s?.kind==='text'&&!!s.question?.startsWith(smartTag)
export function usesBuzz(kind:PlayKind){return kind==='rebus'||kind==='buzz'||kind==='charades'||kind==='draw'}
export type Stroke={color:number,width?:number,points:number[]}
export type Hand={id:string,cards:number[],done:boolean}
export type Party=import('./arena').Arena & {
 lead?:string, secret?:string, ink?:Stroke[], paper?:number, revision?:number,
 mask?:string, letters?:string, misses?:number, turn?:number, solver?:string,
 hands?:Hand[], left?:number, revealed?:boolean, ai?:boolean
}
export function total(cards:number[]){
 let score=0,aces=0
 for(const card of cards){
 const rank=card%13+1
 if(rank===1)aces++
 score+=Math.min(10,rank)
 }
 return score+(aces&&score<=11?10:0)
}
export function topHands(hands:Hand[]){
 const best=Math.max(0,...hands.map(h=>total(h.cards)).filter(n=>n<=21))
 return hands.filter(h=>best&&total(h.cards)===best).map(h=>h.id)
}

export const pictures:Record<string,string>={
 Sun:'☀️',Ball:'⚽',Moon:'🌙',Star:'⭐',Apple:'🍎',Tree:'🌳',Flower:'🌼',Heart:'❤️',Fish:'🐟',Cat:'🐱',Dog:'🐶',House:'🏠',Car:'🚗',Boat:'⛵',Cloud:'☁️',Rainbow:'🌈',Banana:'🍌',Egg:'🥚',Hat:'🎩',Cup:'☕',Cake:'🎂',Balloon:'🎈',Smile:'🙂',Snowman:'⛄',Duck:'🐥',Butterfly:'🦋',Pizza:'🍕',Hand:'✋',Snake:'🐍',Eyes:'👀',Circle:'🔵',Square:'🟧',Triangle:'🔺',Bear:'🐻',Pear:'🍐','Ice cream':'🍦',Orange:'🍊',Bus:'🚌',Bee:'🐝',Leaf:'🍃',Rocket:'🚀',Pencil:'✏️',Bell:'🔔','Flower pot':'🪴',Teddy:'🧸'
}

// Index-based games and hidden roles must be dealt again when seats change.
export function removalPlan(g:Game,id:string){
 const s=g.session
 if(!s?.ids.includes(id))return 'release'
 const min=s.kind==='hunt'?5:s.kind==='mafia'?4:s.kind==='imposter'?3:
 ['kart','circuit','race','bash','cards','draw','charades','dots','grid','vault'].includes(s.kind)?2:1
 if(s.ids.length<=min||g.names?.length&&g.teams.some(t=>t.length===1&&t.includes(id)))return 'lobby'
 if(['memory','rebus','buzz','text','choice','cards'].includes(s.kind)||(['charades','draw'].includes(s.kind)&&s.party?.lead!==id))return 'continue'
 return 'restart'
}
