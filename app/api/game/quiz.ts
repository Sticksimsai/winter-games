import type {Session} from '../../game'

type Card={question:string,options:string[],correct:string}
type History={recent?:string[],solution?:string,topics?:string[]}
type Config={ANTHROPIC_API_KEY?:string,ANTHROPIC_MODEL?:string}
const pick=<T>(items:T[])=>items[Math.floor(Math.random()*items.length)]
function shuffle<T>(items:T[]){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const places=[
 ['🇯🇵','Japan','Tokyo'],['🇫🇷','France','Paris'],['🇮🇹','Italy','Rome'],['🇨🇦','Canada','Ottawa'],
 ['🇧🇷','Brazil','Brasília'],['🇩🇪','Germany','Berlin'],['🇵🇰','Pakistan','Islamabad'],['🇮🇳','India','New Delhi'],
 ['🇪🇬','Egypt','Cairo'],['🇰🇪','Kenya','Nairobi'],['🇦🇺','Australia','Canberra'],['🇬🇷','Greece','Athens'],
 ['🇰🇷','South Korea','Seoul'],['🇵🇹','Portugal','Lisbon'],['🇦🇷','Argentina','Buenos Aires'],['🇲🇦','Morocco','Rabat'],
 ['🇬🇧','United Kingdom','London'],['🇨🇳','China','Beijing'],['🇲🇽','Mexico','Mexico City'],['🇪🇸','Spain','Madrid']
]
const elements='O Oxygen,H Hydrogen,C Carbon,He Helium,Au Gold,Ag Silver,Na Sodium,Fe Iron,Cu Copper,Ne Neon,K Potassium,Hg Mercury,Sn Tin,Pb Lead,N Nitrogen,Ca Calcium'.split(',').map(x=>x.split(' '))
const school=[
 'How many legs has a spider?|8|6|4|10','Which shape has three sides?|Triangle|Square|Circle|Pentagon',
 'What is frozen water called?|Ice|Steam|Rain|Mist','Which is a mammal?|Dolphin|Shark|Trout|Tuna',
 'How many days are in a fortnight?|14|7|10|12','Which planet is called the red planet?|Mars|Venus|Jupiter|Earth',
 'Which word is a verb in “Cats chase mice”?|Chase|Cats|Mice|None',
 'How many minutes are in three quarters of an hour?|45|30|40|75',
 'Which gas do plants take in for photosynthesis?|Carbon dioxide|Oxygen|Helium|Hydrogen',
 'What is the largest ocean?|Pacific|Atlantic|Indian|Arctic',
 'What is the square root of 144?|12|14|11|16',
 'Which is a prime number?|29|27|33|39',
 'How many degrees are in a right angle?|90|45|180|360',
 'Which planet is closest to the Sun?|Mercury|Mars|Venus|Earth',
 'Which part of a plant takes up water from soil?|Roots|Flowers|Petals|Fruit',
 'How many sides does a dodecagon have?|12|10|8|20',
 'Which instrument usually has 88 keys?|Piano|Flute|Violin|Drum',
 'Which is the largest living land animal?|African bush elephant|White rhino|Hippo|Giraffe',
 'Which is the smallest continent by area?|Australia|Europe|Asia|Africa',
 'Which organ pumps blood?|Heart|Liver|Brain|Lung'
]
function fact(question:string,correct:string,pool:string[]):Card{
 return {question,correct,options:shuffle([correct,...shuffle(pool.filter(x=>x!==correct)).slice(0,3)])}
}
function target():Card{
 const a=pick([3,4,5,6,7,8,9]),b=pick([2,3,4,5]),c=pick([1,2,3,4])
 const values=[a*b+c,a*b-c,(a+b)*c,a+b+c]
 if(new Set(values).size!==4)return target()
 const i=pick([0,1,2,3])
 const options=[a+' × '+b+' + '+c,a+' × '+b+' − '+c,'('+a+' + '+b+') × '+c,a+' + '+b+' + '+c]
 return {question:'Make '+values[i]+' using '+[a,b,c].join(' · ')+' once each',correct:options[i],options:shuffle(options)}
}
function bank(topic:string){
 if(topic==='numbers')return Array.from({length:30},target)
 if(topic==='school')return school.map(line=>{
  const [question,correct,...rest]=line.split('|')
  return fact(question,correct,rest)
 })
 if(topic==='science')return elements.map(([symbol,name])=>fact('Which element has the symbol '+symbol+'?',name,elements.map(x=>x[1])))
 return places.map(([flag,name,city])=>topic==='flags'?fact(flag+'  Which country is this?',name,places.map(x=>x[1])):fact('What is the capital of '+name+'?',city,places.map(x=>x[2])))
}
export const topics=['flags','numbers','school','science','geography']
const normal=(x:string)=>x.toLowerCase().replace(/[^\p{L}\p{N}\p{So}]/gu,'')
async function generate(topic:string,config:Config,recent:string[]):Promise<Card|undefined>{
 if(!config.ANTHROPIC_API_KEY||!config.ANTHROPIC_MODEL)return
 try{
  const prompt='Write one UK English family quiz question on '+topic+' for '+pick(['children aged 5–7','children aged 8–10','adults playing with children'])+'. Standalone, safe, timeless, unambiguous, no names of people or mature themes. Only JSON array of 5 strings [question,correct answer,wrong answer,wrong answer,wrong answer]. Avoid these recent questions '+JSON.stringify(recent.slice(-10))
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(3200),
   headers:{'x-api-key':config.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
   body:JSON.stringify({model:config.ANTHROPIC_MODEL,max_tokens:180,messages:[{role:'user',content:prompt}]})})
  if(!res.ok)return
  const result=await res.json() as {content:{text:string}[]}
  const parts=JSON.parse(result.content[0].text)
  if(!Array.isArray(parts)||parts.length!==5||parts.some((x,i)=>typeof x!=='string'||!normal(x)||x.length>(i?45:120))||new Set(parts.map(normal)).size!==5)return
  return fact(parts[0],parts[1],parts.slice(2))
 }catch{return}
}
export function quizFactory(config:Config){
 // Cache within a single request so a database conflict never bills twice.
 let pending:Promise<Card|undefined>|undefined
 return async (s:Session,v:History)=>{
  if(!s.preset)return
  const used=v.topics||[],recent=v.recent||[]
  const topic=s.preset==='mixed'?pick(topics.filter(t=>!used.slice(-4).includes(t))):s.preset
  const pool=bank(topic)
  const age=(card:Card)=>recent.map(normal).lastIndexOf(normal(card.question))
  const generated=s.useAI&&!['numbers','flags'].includes(topic)?await (pending??=generate(topic,config,recent)):undefined
  const oldest=Math.min(...pool.map(age))
  const card=generated&&age(generated)<0?generated:pick(pool.filter(c=>age(c)===oldest))
  s.generated=card===generated
  s.question=card.question
  s.options=s.kind==='choice'?card.options:[]
  v.solution=(s.kind==='choice'?'ABCD'[card.options.indexOf(card.correct)]+' · ':'')+card.correct
  v.recent=[...recent.slice(-99),card.question]
  v.topics=[...used.slice(-3),topic]
 }
}
