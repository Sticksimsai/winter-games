import type {Session,Outcome} from '../../game'

// Answer keys stay in the server bundle. Alternatives share one item ID.
const items=`🔑 key
🧦 sock
🪥 toothbrush
🧼 soap
🧽 sponge
🪣 bucket|pail
🧹 broom|brush|sweeping brush
🧸 teddy|bear|teddy bear
🪑 chair
🛋️ sofa|couch|settee
🛏️ bed
🛁 bath|bathtub|tub
🚽 toilet|loo
🚪 door
🪟 window
🪞 mirror
🧻 toilet roll|toilet paper|tissue|loo roll
🧺 basket|laundry basket
💡 light bulb|bulb|light
🔦 torch|flashlight
🕯️ candle
⏰ clock|alarm|alarm clock
📺 television|tv|telly
📱 phone|mobile|mobile phone|smartphone|cell phone
💻 laptop|computer
🎧 headphones|headset|earphones
📷 camera
🎮 controller|gamepad|games controller|video game
📚 book|books
✏️ pencil
✂️ scissors|pair of scissors
📎 paperclip|clip
📏 ruler
✉️ envelope|letter|mail
🖌️ paintbrush
🧲 magnet
🔨 hammer
🪛 screwdriver
🔒 lock|padlock
🧯 fire extinguisher|extinguisher
☂️ umbrella
🎒 backpack|bag|school bag|rucksack
🧢 cap|hat|baseball cap
👟 trainer|sneaker|shoe
👓 glasses|spectacles|eyeglasses
👕 shirt|t-shirt|tee
👖 jeans|trousers|pants
⌚ watch|wristwatch
🍴 cutlery|fork|knife and fork|fork and knife
🥄 spoon
☕ cup|mug|tea|coffee|coffee cup
🍳 frying pan|pan|egg|fried egg
🧊 ice|ice cube
🍎 apple
🍌 banana
🥕 carrot
🍕 pizza|pizza slice|slice of pizza
🍞 bread|loaf|loaf of bread
🧀 cheese
🍪 cookie|biscuit
🍓 strawberry
🍉 watermelon|melon
🍩 doughnut|donut
🌵 cactus
🎈 balloon
⚽ football|ball|soccer ball|soccer
🎸 guitar
🚲 bicycle|bike`.split('\n')
const puzzles=`🌧️ 🏹 🐟 rainbow fish
🧊 🍦 🚚 ice cream truck|ice cream van
🧊 🍦 🍰 ice cream cake
🍎 🥧 🧊 🍦 apple pie and ice cream|apple pie with ice cream|apple pie ice cream
☀️ 🌸 🌱 sunflower seed|sunflower seeds
🧊 🍦 🥪 ice cream sandwich
🧸 🐻 🧺 teddy bears picnic|teddy bear picnic
🏠 🍬 🏠 home sweet home
🧑‍🚒 🚒 🔥 firefighter|fireman|fire brigade
🐑 🐕 sheepdog
🌊 🐚 🏖️ seashells on the beach|seashell beach|shell beach
🚗 🧼 🧽 car wash|washing a car|washing the car
⏰ ⬆️ ☕ wake up and smell the coffee|wake up coffee
🍫 🍪 🥛 chocolate cookies and milk|chocolate biscuits and milk|chocolate chip cookies and milk
🦁 👑 the lion king|lion king
👸 🐸 💋 kiss a frog|the princess and the frog|princess and the frog
🐷 🐷 🐷 three little pigs|the three little pigs|three pigs|3 little pigs
👧 🐻 🐻 🐻 goldilocks and the three bears|goldilocks and the 3 bears|goldilocks
🧒 🐺 📣 the boy who cried wolf|boy who cried wolf
🪨 📄 ✂️ rock paper scissors|rock paper scissors shoot
🍋 ➕ 🧊 🫖 lemon iced tea|iced lemon tea|lemon ice tea
📱 🔋 🪫 low battery|phone battery low|low phone battery
🪥 🦷 🌙 brush your teeth at night|brushing teeth at night|brush teeth at night
🍯 🌙 honeymoon
🐝 4️⃣ before
👁️ 🥫 🏊 I can swim
👁️ 🥫 👀 🫵 I can see you
🐝 ➕ 🍃 belief|believe
🍐 🍐 pair of pears|two pears|a pair of pears
🌞 🌷 sunflower
⭐ 🐟 starfish
🧊 ☕ ice coffee|iced coffee
🔥 🚒 fire engine|fire truck
🧈 🪰 butterfly
🌙 💡 moonlight
🐴 👞 horseshoe
🌊 🐚 seashell
🍐 🐜 parent
🧊 🍦 ice cream
🌧️ 🧥 raincoat
🦷 🧚 tooth fairy
🍯 🐝 honeybee
🐈 🐟 catfish
☀️ 👓 sunglasses
🛏️ 🕰️ 📖 bedtime story
🌧️ 🏹 rainbow
🦶 ⚽ 🥅 football goal
🍎 🥧 apple pie
🍫 🍪 chocolate biscuit|chocolate cookie
🌽 🐕 corn dog
⛱️ ⚽ beach ball
🐄 👦 🎩 cowboy hat
🐄 👦 👢 cowboy boots
🐻 ➕ 🦶 barefoot|bear foot
👁️ ❤️ 🍕 I love pizza
👁️ ❤️ 🐶 I love dogs|I love my dog|I love dog
🐟 ➕ 🍟 fish and chips
🧂 ➕ 🌶️ salt and pepper
🐱 ➕ 🐭 cat and mouse
🍞 ➕ 🧈 bread and butter
🌧️ 🐱 🐶 raining cats and dogs|it's raining cats and dogs
🔑 🕳️ keyhole
🧊 ⛸️ ice skating|ice skate|ice skates
🔥 🐕 hot dog
🌲 🏠 treehouse
🍵 🪴 tea plant
🧀 🍔 cheeseburger
🌊 🐴 seahorse
🐉 🪰 dragonfly
🕷️ 🕸️ spider web|cobweb
🐝 🏠 beehive|bee house
🍫 🥛 🍨 chocolate milkshake|chocolate ice cream
🍌 🥛 🍨 banana milkshake|banana ice cream
🍓 🥛 🍨 strawberry milkshake|strawberry ice cream
👂 💍 earring
🐦 🏠 birdhouse
🧊 🏰 ice castle
🌞 ⬇️ sunset
🌜 🚶 moonwalk
🧠 ⛈️ brainstorm|brainstorming`.split('\n')
function split(line:string){
 const parts=line.split(' '),icons:string[]=[]
 while(parts.length&&!/^[a-z]/i.test(parts[0]))icons.push(parts.shift()!)
 return {icons,names:parts.join(' ').split('|')}
}
const deck=items.map(split),clues=puzzles.map(split)
export function visual(kind?:string){return kind==='memory'||kind==='rebus'}
export function dealPictures(s:Session,v:{recentClues?:number[]}){
 if(!visual(s.kind))return
 const memory=s.kind==='memory'
 const pool=(memory?deck:clues).map((_,i)=>i).filter(i=>memory||!v.recentClues?.includes(i))
 s.pictureIds=Array.from({length:memory?24:1},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 if(!memory)v.recentClues=[...(v.recentClues||[]),...s.pictureIds].slice(-20)
 delete s.report
 delete s.edits
}
function norm(x:string){return x.toLowerCase().replace(/[^a-z0-9]/g,'')}
function matches(word:string,names:string[],plural:boolean){
 return names.some(name=>{
 const n=norm(name)
 return word===n||plural&&word===(n.endsWith('y')&&!/[aeiou]y$/.test(n)?n.slice(0,-1)+'ies':n+(/(ch|sh|s|x)$/.test(n)?'es':'s'))
 })
}
export function pictureView(s:Session,now:number){
 const memory=s.kind==='memory',done=!!s.stopped
 const cards=(s.pictureIds||[]).map(i=>(memory?deck:clues)[i])
 const icons=done||!memory||now<s.ends-30000?cards.flatMap(c=>c.icons):[]
 if(!done)return {options:icons}
 const scores=s.ids.map(id=>{
 const words=(s.answers[id]||'').split(memory?/[\n,;]+/:/\n/).map(norm).filter(Boolean).slice(0,memory?24:1)
 const hits=cards.flatMap((c,i)=>words.some(w=>matches(w,c.names,memory))?[i]:[])
 return {id,hits}
 }).sort((a,b)=>b.hits.length-a.hits.length)
 const best=scores[0]?.hits.length||0
 const leaders=scores.filter(x=>best&&x.hits.length===best).map(x=>x.id)
 const results:Record<string,Outcome>={}
 for(const id of s.ids)results[id]=leaders.includes(id)?leaders.length===1?'W':'D':'L'
 return {options:icons,report:{scores,leaders,results,labels:cards.map(c=>c.names[0])}}
}
