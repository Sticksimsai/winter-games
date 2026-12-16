import {action,deal,view,type Secrets} from './arena'
import {Game,Session,Party,pictures,total,Stroke,partyNames} from '../../game'

type Vault=Secrets & {recent?:string[],topics?:string[],solution?:string,pictureBag?:string[],track?:number,word?:string,deck?:number[],previous?:string[],hosts?:Record<string,string>,turn?:number}
export type Room=Game & {vault?:Vault}
type Config={ANTHROPIC_API_KEY?:string,ANTHROPIC_MODEL?:string}
const words='penguin castle balloon cupcake rainbow giraffe snowman cricket dragon toaster suitcase dolphin rocket camera pancake banana umbrella bicycle piano popcorn carrot elephant octopus pizza sunshine dinosaur moonlight garden campfire jungle mitten pillow snowflake lemon carrot library flower chimney magnet telescope spider volcano robot necklace mountain unicorn pirate train cowboy treasure beach mermaid guitar butterfly turtle pumpkin hockey astronaut submarine airplane snowball sandwich windmill monkey crocodile football helicopter waterfall cactus rollercoaster flamingo dolphin lighthouse dinosaur caterpillar pineapple hedgehog skateboard kangaroo slippers badminton popcorn chocolate watermelon'.toUpperCase().split(' ')
const actions=['riding a bicycle','eating spaghetti','trying to fly','playing cricket','skating on ice','baking a cake','driving a bus','taking a selfie','playing guitar','brushing teeth','wrapping a present','walking a dog','blowing bubbles','doing a magic trick','going fishing','climbing a mountain','playing the drums','opening an umbrella','making a snowman','playing football','dancing at a wedding','ordering a pizza','sneaking past a cat','running for a train','swimming underwater','catching a butterfly','putting up a tent','winning a race','trying to stay awake','carrying a giant box']
const drawExtras=['on the moon','in a hat','on a boat','in space','on wheels','in the rain','in the snow','at the beach','with wings']
const characters=['a penguin','a robot','a dinosaur','a cat','an astronaut','a pirate','a monkey','a dragon','a superhero','a snowman','a baby','a giraffe']
function choose<T>(items:T[]){return items[Math.floor(Math.random()*items.length)]}
function prompt(kind:string,past:string[]){
 for(let i=0;i<60;i++){
 const actor=choose(characters)
 const value=kind==='charades'?(Math.random()<.55?actor+' ':'')+choose(actions):kind==='draw'&&Math.random()<.42?actor+' '+choose(drawExtras):choose(words)
 if(!past.includes(value.toUpperCase()))return value
 }
 return choose(words)
}
export async function freshPrompt(kind:string,env:Config){
 if(!env.ANTHROPIC_API_KEY||!env.ANTHROPIC_MODEL)return
 try{
 const game=kind==='charades'?'a funny action to mime silently':kind==='draw'?'a simple funny object or scene to draw':'a common concrete noun of 5 to 10 letters'
 const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},signal:AbortSignal.timeout(3500),body:JSON.stringify({model:env.ANTHROPIC_MODEL,max_tokens:36,messages:[{role:'user',content:'Return only '+game+' for children aged 6+. Family friendly. No names, brands, violence or adult themes. English letters and spaces only. Max 6 words. Theme: '+choose(['pets','winter','travel','home','nature','food','sports','space'])}]})})
 if(!res.ok)return
 const result=await res.json() as {content?:{text?:string}[]}
 const word=result.content?.[0]?.text?.trim()
 if(word&&(kind==='hang'?/^[a-z]{5,10}$/i:/^[a-z]+( [a-z]+){0,5}$/i).test(word)&&word.length<=45)return word.toUpperCase()
 }catch{}
}
function shuffle(size:number){
 const deck=Array.from({length:size*52},(_,i)=>i%52)
 for(let i=deck.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck
}
export function prepare(g:Room,s:Session,generated?:string){
 const {kind,ids}=s
 if(!(kind in partyNames))return
 const v=g.vault??={}
 delete v.word;delete v.deck
 const p:Party={}
 s.party=p
 deal(g,s)
 if(kind==='kart')return
 if(kind==='circuit'){s.track=v.track=((v.track??-1)+1)%4;return}
 if(p.snap||p.cases||p.hunt||p.runs||p.balls||kind==='mafia')return
 if(kind==='cards'){
 const deck=v.deck=shuffle(Math.ceil(ids.length/6))
 p.hands=ids.map(id=>{
 const cards=[deck.pop()!,deck.pop()!]
 return {id,cards,done:total(cards)===21}
 })
 p.left=deck.length
 if(p.hands.every(h=>h.done)){s.stopped=true;g.open=false}
 return
 }
 const past=(v.previous??[]).map(x=>x.toUpperCase())
 const simple=kind==='draw'&&s.easy!==false
 if(simple&&!v.pictureBag?.length){
  const keys=Object.keys(pictures)
  v.pictureBag=v.pictureBag?keys:keys.filter(key=>!past.includes(key.toUpperCase()))
  if(!v.pictureBag.length)v.pictureBag=keys
 }
 const word=simple?choose(v.pictureBag!.length>1?v.pictureBag!.filter(x=>x.toUpperCase()!==past.at(-1)):v.pictureBag!):generated&&!past.includes(generated.toUpperCase())?generated:prompt(kind,past)
 if(simple)v.pictureBag=v.pictureBag!.filter(x=>x!==word)
 v.previous=[...past.slice(-39),word]
 v.word=word;p.ai=s.useAI||word===generated
 if(kind==='imposter')return
 if(kind==='hang'){
 p.mask='_'.repeat(word.length);p.misses=0;p.letters='';p.turn=(v.turn??0)%ids.length
 v.turn=p.turn+1
 }else{
 const hosts=v.hosts??={}
 p.lead=ids[(ids.indexOf(hosts[kind])+1)%ids.length]
 hosts[kind]=p.lead
 if(kind==='draw'){p.ink=[];p.revision=0}
 }
}
export function playParty(g:Room,id:string,act:string,b:{index:number,paper?:number,letter?:string,ink?:Stroke[]}){
 const s=g.session!,p=s.party!,v=g.vault!
 if(p.snap||p.cases||p.stage||p.runs||p.balls)return action(g,id,act,b)
 if(act==='sketch'&&s.kind==='draw'&&id===p.lead){
 const ink=b.ink
 if(!Array.isArray(ink)||ink.length>140)return false
 if(!Number.isInteger(b.index)||b.index<=(p.revision||0)||b.index>100000)return false
 if(ink.some(line=>!line||!Number.isInteger(line.color)||line.color<0||line.color>12||line.width!==undefined&&![8,22,50,90].includes(line.width)||!Array.isArray(line.points)||!line.points.length||line.points.some(n=>!Number.isInteger(n)||n<0||n>999999)))return false
 if(JSON.stringify(ink).length>13000)return false
 if(b.paper!==undefined&&(!Number.isInteger(b.paper)||b.paper<0||b.paper>11))return false
 p.paper=b.paper??0
 p.ink=ink.map(({color,points,width})=>({color,points,width}));p.revision=b.index
 }else if(act==='letter'&&s.kind==='hang'&&s.ids[p.turn!]===id&&typeof b.letter==='string'&&/^[A-Z]$/.test(b.letter)&&!p.letters!.includes(b.letter)&&b.index===p.letters!.length){
 p.letters+=b.letter
 if(!v.word!.includes(b.letter))p.misses=p.misses!+1
 p.mask=Array.from(v.word!,c=>p.letters!.includes(c)?c:'_').join('')
 p.turn=(p.turn!+1)%s.ids.length
 if(!p.mask.includes('_'))p.solver=id
 if(p.solver||p.misses===6)s.stopped=true
 }else if((act==='hit'||act==='stand')&&s.kind==='cards'){
 const h=p.hands!.find(h=>h.id===id)
 if(!h||h.done||h.cards.length!==b.index)return false
 if(act==='hit'&&v.deck?.length)h.cards.push(v.deck.pop()!)
 h.done=act==='stand'||total(h.cards)>=21
 p.left=v.deck!.length
 if(!p.left||p.hands!.every(h=>h.done))s.stopped=true
 }else return false
 if(s.stopped)g.open=false
 return true
}
export function visibleParty(s:Session,v:Vault|undefined,id:string,ended:boolean){
 if(!s.party)return
 const p={...s.party}
 view(p,v,id,ended,s.ids)
 if(s.kind==='hang'&&ended||p.revealed||id&&p.lead===id)p.secret=v?.word
 if(p.hands)p.hands=p.hands.map(h=>({...h,cards:ended||h.id===id?h.cards:h.cards.map(()=>-1)}))
 return p
}
