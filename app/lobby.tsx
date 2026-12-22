import {useEffect,useState} from 'react'
import {Player} from './game'
import {streak} from './finale'

const warmups=[
 'Who is most likely to buzz before the question is finished?',
 'Stretch those thumbs. Shape Rush could be next!',
 'Whisper your prediction: who wins this round?',
 'Who here has the best poker face for Imposter?',
 'Phones charged? Volume up? Snacks within reach?',
 'Best victory dance wins bragging rights. Practise now.',
 'Who is the family’s worst artist? Draw & Guess will tell.',
 'Pick a rival for tonight. Loser makes the tea.',
 'Send a cheer from your phone and watch it float up the TV.',
 'Who can name three things on the table without looking?',
 'Sit where you can see the TV and hide your screen!',
 'Everyone say the name of the player to beat… now!'
]
function gap(n:number){return n+' '+(n===1?'pt':'pts')}

// Talking points for the shared screen while the host sets up a game
export function LobbyBuzz({players}:{players:Player[]}){
 const [turn,next]=useState(()=>Math.floor(Date.now()/9000))
 useEffect(()=>{const id=setInterval(()=>next(Math.floor(Date.now()/9000)),1000);return()=>clearInterval(id)},[])
 const ranked=[...players].sort((a,b)=>b.score-a.score),[first,second]=ranked
 const hot=[...players].sort((a,b)=>streak(b)-streak(a))[0]
 const facts:string[]=[]
 if(first&&second&&first.score>0)facts.push(first.score===second.score?first.name+' and '+second.name+' are level at the top':second.name+' is '+gap(first.score-second.score)+' behind '+first.name)
 if(hot&&streak(hot)>=2)facts.push('🔥 '+hot.name+' has won '+streak(hot)+' in a row')
 const third=ranked[2]
 if(third&&second&&third.score>0&&second.score-third.score<=6&&second.score!==third.score)facts.push(third.name+' needs '+gap(second.score-third.score)+' to catch '+second.name)
 const fact=facts.length?facts[turn%facts.length]:''
 return <div className="lobbyBuzz" aria-live="off">
  {fact&&<p className="raceLine" key={fact}><b>League watch</b>{fact}</p>}
  <p className="warmup" key={turn}><b>While you wait</b>{warmups[turn%warmups.length]}</p>
 </div>
}

// A personal standing for the phone while its player waits
export function MyStanding({players,self}:{players:Player[],self:Player}){
 const ranked=[...players].sort((a,b)=>b.score-a.score)
 const rank=ranked.findIndex(p=>p.score===self.score)+1,ahead=ranked.filter(p=>p.score>self.score).at(-1)
 const run=streak(self)
 const ord=rank+(rank%100>10&&rank%100<14?'th':['th','st','nd','rd'][rank%10]||'th')
 return <div className="myStanding">
  <div><b>{self.score||self.form.length?ord:'–'}</b><span>place</span></div>
  <div><b>{self.score}</b><span>points</span></div>
  <p>{ahead?gap(ahead.score-self.score)+' behind '+ahead.name:self.score?'Top of the league. Stay there!':'Win a round to get on the board'}{run>=2&&<em>🔥 {run} wins in a row</em>}</p>
 </div>
}
