import type {Session,Outcome} from '../../game'
// Product photography from DummyJSON and CC0 photographs from Wikimedia Commons.
// The Commons filename in each URL identifies the source file and licence page.
const deck=[
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
  "names": [
   "apple",
   "red apple"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp",
  "names": [
   "steak",
   "beef",
   "meat",
   "beef steak"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/cat-food/1.webp",
  "names": [
   "cat food",
   "cat biscuits",
   "cat treats",
   "catfood"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/1.webp",
  "names": [
   "chicken",
   "chicken meat",
   "chicken leg",
   "chicken breast"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp",
  "names": [
   "oil",
   "cooking oil",
   "bottle of oil",
   "olive oil"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/cucumber/1.webp",
  "names": [
   "cucumber",
   "cucumba",
   "cucumer"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/dog-food/1.webp",
  "names": [
   "dog food",
   "dog biscuits",
   "dog treats"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp",
  "names": [
   "egg",
   "eggs",
   "egg carton",
   "box of eggs"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp",
  "names": [
   "pepper",
   "bell pepper",
   "green pepper",
   "capsicum",
   "green bell pepper"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/green-chili-pepper/1.webp",
  "names": [
   "chilli",
   "chili",
   "green chilli",
   "chilli pepper",
   "green chili pepper"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
  "names": [
   "honey",
   "honey jar",
   "jar of honey",
   "huny"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp",
  "names": [
   "ice cream",
   "icecream",
   "ice cream cone",
   "icecreem"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/juice/1.webp",
  "names": [
   "juice",
   "fruit juice",
   "orange juice",
   "juice box",
   "juice carton"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp",
  "names": [
   "kiwi",
   "kiwi fruit"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp",
  "names": [
   "lemon"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/milk/1.webp",
  "names": [
   "milk",
   "milk carton",
   "bottle of milk",
   "milk bottle",
   "carton of milk"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/mulberry/1.webp",
  "names": [
   "berry",
   "mulberry",
   "blackberry",
   "blackberries",
   "berries",
   "mulberries"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp",
  "names": [
   "coffee",
   "coffee jar",
   "nescafe",
   "instant coffee",
   "cofee",
   "coffy"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/potatoes/1.webp",
  "names": [
   "potato",
   "potatoes",
   "potatos",
   "spud"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp",
  "names": [
   "onion",
   "red onion",
   "purple onion"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp",
  "names": [
   "rice",
   "bowl of rice",
   "white rice"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/soft-drinks/1.webp",
  "names": [
   "fizzy drink",
   "soft drink",
   "soda",
   "cola",
   "coke",
   "pop",
   "drink",
   "cans",
   "coca cola"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp",
  "names": [
   "strawberry",
   "strawberries",
   "strawbery",
   "strawberrys",
   "strawberies"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp",
  "names": [
   "tissue",
   "tissues",
   "tissue box",
   "box of tissues",
   "tissue paper",
   "kleenex"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/groceries/water/1.webp",
  "names": [
   "water",
   "water bottle",
   "bottle of water",
   "bottled water"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/bamboo-spatula/1.webp",
  "names": [
   "spatula",
   "wooden spoon",
   "wooden spatula",
   "bamboo spatula"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp",
  "names": [
   "mug",
   "cup",
   "black cup",
   "black mug",
   "coffee cup",
   "tea cup"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-whisk/1.webp",
  "names": [
   "whisk",
   "egg beater",
   "wisk"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp",
  "names": [
   "blender",
   "food processor",
   "mixer",
   "juicer"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/chopping-board/1.webp",
  "names": [
   "chopping board",
   "cutting board",
   "board",
   "bread board"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/citrus-squeezer-yellow/1.webp",
  "names": [
   "lemon squeezer",
   "squeezer",
   "citrus press",
   "citrus squeezer"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp",
  "names": [
   "stove",
   "cooker",
   "hob",
   "electric stove",
   "hot plate"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/fork/1.webp",
  "names": [
   "fork"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp",
  "names": [
   "glass",
   "drinking glass",
   "tumbler",
   "water glass"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp",
  "names": [
   "grater",
   "cheese grater",
   "grater black"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/ice-cube-tray/1.webp",
  "names": [
   "ice tray",
   "ice cube tray",
   "ice cubes",
   "ice",
   "ice cube"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/kitchen-sieve/1.webp",
  "names": [
   "sieve",
   "strainer",
   "colander",
   "siv"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/knife/1.webp",
  "names": [
   "knife",
   "kitchen knife",
   "nife"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/lunch-box/1.webp",
  "names": [
   "lunch box",
   "lunchbox",
   "food box",
   "container"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp",
  "names": [
   "microwave",
   "microwave oven",
   "oven",
   "microwav"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp",
  "names": [
   "pan",
   "frying pan",
   "skillet",
   "saucepan"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/plate/1.webp",
  "names": [
   "plate",
   "dish"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp",
  "names": [
   "tongs",
   "red tongs",
   "tong"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp",
  "names": [
   "pot",
   "cooking pot",
   "silver pot",
   "pot with lid"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp",
  "names": [
   "spoon",
   "table spoon",
   "tea spoon"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/tray/1.webp",
  "names": [
   "tray",
   "serving tray"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/wooden-rolling-pin/1.webp",
  "names": [
   "rolling pin",
   "roller",
   "rollin pin"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/kitchen-accessories/yellow-peeler/1.webp",
  "names": [
   "peeler",
   "vegetable peeler",
   "potato peeler"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp",
  "names": [
   "bed",
   "double bed"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
  "names": [
   "sofa",
   "couch",
   "settee",
   "soffa"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp",
  "names": [
   "table",
   "bedside table",
   "nightstand",
   "drawers",
   "cabinet",
   "side table"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
  "names": [
   "chair",
   "office chair",
   "desk chair",
   "seat"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp",
  "names": [
   "airpods",
   "earbuds",
   "earphones",
   "air pod",
   "ear buds"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp",
  "names": [
   "headphones",
   "headset",
   "head phones",
   "beats"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp",
  "names": [
   "charger",
   "phone charger",
   "plug",
   "apple charger",
   "iphone charger"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
  "names": [
   "watch",
   "apple watch",
   "smartwatch",
   "wristwatch"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/1.webp",
  "names": [
   "phone case",
   "case",
   "iphone case",
   "phone cover"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-stick-monopod/1.webp",
  "names": [
   "selfie stick",
   "monopod"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp",
  "names": [
   "trainer",
   "shoe",
   "sneaker",
   "trainers",
   "shoes",
   "sneakers"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp",
  "names": [
   "lipstick",
   "lip stick",
   "red lipstick"
  ]
 },
 {
  "url": "https://cdn.dummyjson.com/product-images/beauty/red-nail-polish/1.webp",
  "names": [
   "nail polish",
   "nail varnish",
   "nail paint"
  ]
 }
]
const clues=[
{"category":"Animals","level":1,"answer":"Goldfish","photos":["/clue-d.webp#11","/clue-e.webp#1","/clue-a.webp#27"]},
{"category":"Animals","level":1,"answer":"Butterfly","photos":["/clue-a.webp#24","/clue-a.webp#26","/clue-d.webp#34"]},
{"category":"Animals","level":1,"answer":"Bee","photos":["/clue-e.webp#3","/clue-d.webp#34","/clue-d.webp#32"]},
{"category":"Animals","level":2,"answer":"Frog","photos":["/clue-e.webp#0","/clue-e.webp#1","/clue-a.webp#26"]},
{"category":"Animals","level":2,"answer":"Monkey","photos":["/clue-e.webp#6","/clue-b.webp#22","/clue-e.webp#33"]},
{"category":"Animals","level":2,"answer":"Shark","photos":["/clue-b.webp#28","/clue-a.webp#27","/clue-d.webp#14"]},
{"category":"Animals","level":3,"answer":"Caterpillar","photos":["/clue-a.webp#3","/clue-a.webp#4","/clue-a.webp#5"]},
{"category":"Animals","level":3,"answer":"Seahorse","photos":["/clue-b.webp#28","/clue-a.webp#31","/clue-a.webp#27"]},
{"category":"Animals","level":3,"answer":"Owl","photos":["/clue-e.webp#34","/clue-e.webp#35","/clue-c.webp#2"]},
{"category":"Animals","level":4,"answer":"Duck","photos":["/clue-e.webp#0","/clue-e.webp#35","/clue-e.webp#1"]},
{"category":"Animals","level":4,"answer":"Bear","photos":["/clue-a.webp#21","/clue-e.webp#3","/clue-a.webp#27"]},
{"category":"Animals","level":4,"answer":"Starfish","photos":["/clue-c.webp#27","/clue-b.webp#28","/clue-a.webp#27"]},
{"category":"Animals","level":5,"answer":"Orangutan","photos":["/clue-a.webp#6","/clue-a.webp#7","/clue-a.webp#8"]},
{"category":"Animals","level":5,"answer":"Penguin","photos":["/clue-b.webp#26","/clue-e.webp#35","/clue-a.webp#27"]},
{"category":"Animals","level":5,"answer":"Dragonfly","photos":["/clue-b.webp#12","/clue-a.webp#26","/clue-e.webp#1"]},
{"category":"Education","level":1,"answer":"School","photos":["/clue-c.webp#0","/clue-c.webp#1","/clue-c.webp#35"]},
{"category":"Education","level":1,"answer":"Maths","photos":["/clue-c.webp#3","/clue-c.webp#4","/clue-c.webp#5"]},
{"category":"Education","level":1,"answer":"Art","photos":["/clue-c.webp#31","/clue-c.webp#30","/clue-c.webp#32"]},
{"category":"Education","level":2,"answer":"Music","photos":["/clue-a.webp#22","/clue-c.webp#12","/clue-c.webp#17"]},
{"category":"Education","level":2,"answer":"Science","photos":["/clue-c.webp#7","/clue-c.webp#6","/clue-a.webp#7"]},
{"category":"Education","level":2,"answer":"Graduation","photos":["/clue-c.webp#33","/clue-c.webp#34","/clue-e.webp#30"]},
{"category":"Education","level":3,"answer":"Geography","photos":["/clue-b.webp#18","/clue-b.webp#19","/clue-b.webp#4"]},
{"category":"Education","level":3,"answer":"Astronomy","photos":["/clue-c.webp#8","/clue-c.webp#27","/clue-b.webp#18"]},
{"category":"Education","level":3,"answer":"Biology","photos":["/clue-c.webp#6","/clue-a.webp#29","/clue-d.webp#18"]},
{"category":"Education","level":4,"answer":"Literature","photos":["/clue-c.webp#2","/clue-b.webp#10","/clue-c.webp#22"]},
{"category":"Education","level":4,"answer":"Homework","photos":["/clue-c.webp#2","/clue-c.webp#1","/clue-d.webp#13"]},
{"category":"Education","level":4,"answer":"Chemistry","photos":["/clue-c.webp#7","/clue-e.webp#1","/clue-c.webp#10"]},
{"category":"Education","level":5,"answer":"Geometry","photos":["/clue-c.webp#3","/clue-b.webp#0","/clue-b.webp#18"]},
{"category":"Education","level":5,"answer":"Physics","photos":["/clue-a.webp#7","/clue-c.webp#10","/clue-c.webp#8"]},
{"category":"Education","level":5,"answer":"Botany","photos":["/clue-c.webp#6","/clue-d.webp#32","/clue-d.webp#18"]},
{"category":"History","level":1,"answer":"Pirate","photos":["/clue-b.webp#3","/clue-b.webp#5","/clue-b.webp#19"]},
{"category":"History","level":1,"answer":"Knight","photos":["/clue-a.webp#31","/clue-b.webp#8","/clue-b.webp#7"]},
{"category":"History","level":1,"answer":"King","photos":["/clue-b.webp#2","/clue-b.webp#6","/clue-b.webp#9"]},
{"category":"History","level":2,"answer":"Sphinx","photos":["/clue-b.webp#0","/clue-a.webp#3","/clue-b.webp#25"]},
{"category":"History","level":2,"answer":"Dinosaur","photos":["/clue-b.webp#13","/clue-b.webp#14","/clue-b.webp#24"]},
{"category":"History","level":2,"answer":"Viking","photos":["/clue-b.webp#3","/clue-b.webp#7","/clue-b.webp#8"]},
{"category":"History","level":3,"answer":"Titanic","photos":["/clue-a.webp#18","/clue-a.webp#19","/clue-a.webp#20"]},
{"category":"History","level":3,"answer":"Gladiator","photos":["/clue-b.webp#16","/clue-b.webp#8","/clue-b.webp#7"]},
{"category":"History","level":3,"answer":"Pharaoh","photos":["/clue-b.webp#2","/clue-b.webp#0","/clue-b.webp#1"]},
{"category":"History","level":4,"answer":"Explorer","photos":["/clue-b.webp#4","/clue-b.webp#3","/clue-b.webp#18"]},
{"category":"History","level":4,"answer":"Archaeology","photos":["/clue-b.webp#14","/clue-b.webp#13","/clue-b.webp#15"]},
{"category":"History","level":4,"answer":"Monarchy","photos":["/clue-b.webp#2","/clue-b.webp#6","/clue-b.webp#11"]},
{"category":"History","level":5,"answer":"Pompeii","photos":["/clue-b.webp#24","/clue-b.webp#17","/clue-b.webp#15"]},
{"category":"History","level":5,"answer":"Navigation","photos":["/clue-b.webp#4","/clue-c.webp#27","/clue-b.webp#3"]},
{"category":"History","level":5,"answer":"Treaty","photos":["/clue-b.webp#9","/clue-b.webp#10","/clue-b.webp#11"]},
{"category":"Seasons","level":1,"answer":"Winter","photos":["/clue-d.webp#24","/clue-d.webp#29","/clue-d.webp#33"]},
{"category":"Seasons","level":1,"answer":"Summer","photos":["/clue-d.webp#21","/clue-a.webp#13","/clue-d.webp#31"]},
{"category":"Seasons","level":1,"answer":"Christmas","photos":["/clue-d.webp#27","/clue-d.webp#26","/clue-e.webp#30"]},
{"category":"Seasons","level":2,"answer":"Autumn","photos":["/clue-d.webp#18","/clue-d.webp#28","/clue-d.webp#33"]},
{"category":"Seasons","level":2,"answer":"Spring","photos":["/clue-d.webp#34","/clue-d.webp#20","/clue-a.webp#30"]},
{"category":"Seasons","level":2,"answer":"Halloween","photos":["/clue-d.webp#28","/clue-e.webp#21","/clue-c.webp#24"]},
{"category":"Seasons","level":3,"answer":"Snowman","photos":["/clue-d.webp#22","/clue-d.webp#24","/clue-c.webp#24"]},
{"category":"Seasons","level":3,"answer":"Holiday","photos":["/clue-d.webp#30","/clue-a.webp#13","/clue-b.webp#22"]},
{"category":"Seasons","level":3,"answer":"Harvest","photos":["/clue-d.webp#28","/clue-c.webp#11","/clue-d.webp#32"]},
{"category":"Seasons","level":4,"answer":"Rainbow","photos":["/clue-d.webp#20","/clue-d.webp#21","/clue-e.webp#1"]},
{"category":"Seasons","level":4,"answer":"Blizzard","photos":["/clue-d.webp#22","/clue-d.webp#19","/clue-d.webp#33"]},
{"category":"Seasons","level":4,"answer":"Sunburn","photos":["/clue-d.webp#21","/clue-a.webp#19","/clue-a.webp#13"]},
{"category":"Seasons","level":5,"answer":"Hibernation","photos":["/clue-a.webp#21","/clue-d.webp#22","/clue-d.webp#18"]},
{"category":"Seasons","level":5,"answer":"Pollination","photos":["/clue-e.webp#18","/clue-d.webp#34","/clue-d.webp#32"]},
{"category":"Seasons","level":5,"answer":"Solstice","photos":["/clue-d.webp#21","/clue-b.webp#18","/clue-d.webp#13"]},
{"category":"Food & Drink","level":1,"answer":"Milkshake","photos":["/clue-e.webp#4","/clue-a.webp#16","/clue-a.webp#17"]},
{"category":"Food & Drink","level":1,"answer":"Lemonade","photos":["/clue-e.webp#2","/clue-e.webp#1","/clue-a.webp#0"]},
{"category":"Food & Drink","level":1,"answer":"Sandwich","photos":["/clue-e.webp#10","/clue-e.webp#8","/clue-a.webp#24"]},
{"category":"Food & Drink","level":2,"answer":"Pancake","photos":["/clue-e.webp#0","/clue-e.webp#16","/clue-a.webp#10"]},
{"category":"Food & Drink","level":2,"answer":"Breakfast","photos":["/clue-a.webp#9","/clue-e.webp#0","/clue-a.webp#25"]},
{"category":"Food & Drink","level":2,"answer":"Smoothie","photos":["/clue-e.webp#6","/clue-a.webp#1","/clue-a.webp#17"]},
{"category":"Food & Drink","level":3,"answer":"Omelette","photos":["/clue-e.webp#0","/clue-e.webp#8","/clue-a.webp#10"]},
{"category":"Food & Drink","level":3,"answer":"Honey","photos":["/clue-e.webp#18","/clue-d.webp#34","/clue-e.webp#14"]},
{"category":"Food & Drink","level":3,"answer":"Cake","photos":["/clue-e.webp#16","/clue-a.webp#24","/clue-e.webp#17"]},
{"category":"Food & Drink","level":4,"answer":"Cheesecake","photos":["/clue-e.webp#8","/clue-a.webp#1","/clue-e.webp#17"]},
{"category":"Food & Drink","level":4,"answer":"Mocha","photos":["/clue-a.webp#15","/clue-e.webp#13","/clue-a.webp#16"]},
{"category":"Food & Drink","level":4,"answer":"Curry","photos":["/clue-e.webp#11","/clue-e.webp#9","/clue-e.webp#26"]},
{"category":"Food & Drink","level":5,"answer":"Sorbet","photos":["/clue-e.webp#2","/clue-e.webp#4","/clue-d.webp#31"]},
{"category":"Food & Drink","level":5,"answer":"Fondue","photos":["/clue-e.webp#8","/clue-e.webp#15","/clue-e.webp#10"]},
{"category":"Food & Drink","level":5,"answer":"Meringue","photos":["/clue-e.webp#0","/clue-e.webp#16","/clue-e.webp#17"]},
{"category":"Geography","level":1,"answer":"France","photos":["/clue-b.webp#30","/clue-e.webp#10","/clue-e.webp#8"]},
{"category":"Geography","level":1,"answer":"Egypt","photos":["/clue-b.webp#34","/clue-b.webp#0","/clue-b.webp#25"]},
{"category":"Geography","level":1,"answer":"Beach","photos":["/clue-b.webp#22","/clue-b.webp#28","/clue-d.webp#30"]},
{"category":"Geography","level":2,"answer":"London","photos":["/clue-b.webp#31","/clue-d.webp#19","/clue-c.webp#35"]},
{"category":"Geography","level":2,"answer":"Italy","photos":["/clue-b.webp#17","/clue-b.webp#16","/clue-b.webp#15"]},
{"category":"Geography","level":2,"answer":"India","photos":["/clue-b.webp#35","/clue-e.webp#9","/clue-e.webp#11"]},
{"category":"Geography","level":3,"answer":"China","photos":["/clue-b.webp#33","/clue-e.webp#9","/clue-e.webp#12"]},
{"category":"Geography","level":3,"answer":"Island","photos":["/clue-b.webp#22","/clue-e.webp#1","/clue-b.webp#28"]},
{"category":"Geography","level":3,"answer":"Hawaii","photos":["/clue-e.webp#7","/clue-b.webp#28","/clue-b.webp#22"]},
{"category":"Geography","level":4,"answer":"Antarctica","photos":["/clue-b.webp#26","/clue-b.webp#4","/clue-d.webp#22"]},
{"category":"Geography","level":4,"answer":"Desert","photos":["/clue-b.webp#23","/clue-d.webp#30","/clue-d.webp#21"]},
{"category":"Geography","level":4,"answer":"Waterfall","photos":["/clue-b.webp#21","/clue-e.webp#1","/clue-d.webp#20"]},
{"category":"Geography","level":5,"answer":"Equator","photos":["/clue-b.webp#18","/clue-d.webp#21","/clue-b.webp#22"]},
{"category":"Geography","level":5,"answer":"Archipelago","photos":["/clue-b.webp#29","/clue-b.webp#19","/clue-b.webp#3"]},
{"category":"Geography","level":5,"answer":"Glacier","photos":["/clue-b.webp#21","/clue-d.webp#22","/clue-b.webp#26"]},
{"category":"Sports","level":1,"answer":"Football","photos":["/clue-d.webp#10","/clue-d.webp#7","/clue-d.webp#0"]},
{"category":"Sports","level":1,"answer":"Tennis","photos":["/clue-d.webp#8","/clue-d.webp#1","/clue-d.webp#10"]},
{"category":"Sports","level":1,"answer":"Golf","photos":["/clue-d.webp#9","/clue-d.webp#3","/clue-c.webp#29"]},
{"category":"Sports","level":2,"answer":"Boxing","photos":["/clue-d.webp#6","/clue-d.webp#13","/clue-d.webp#11"]},
{"category":"Sports","level":2,"answer":"Swimming","photos":["/clue-d.webp#14","/clue-e.webp#1","/clue-d.webp#13"]},
{"category":"Sports","level":2,"answer":"Skiing","photos":["/clue-d.webp#17","/clue-b.webp#21","/clue-d.webp#22"]},
{"category":"Sports","level":3,"answer":"Cricket","photos":["/clue-d.webp#4","/clue-b.webp#7","/clue-c.webp#29"]},
{"category":"Sports","level":3,"answer":"Running","photos":["/clue-d.webp#10","/clue-d.webp#13","/clue-d.webp#11"]},
{"category":"Sports","level":3,"answer":"Skating","photos":["/clue-d.webp#16","/clue-d.webp#22","/clue-d.webp#11"]},
{"category":"Sports","level":4,"answer":"Cycling","photos":["/clue-d.webp#12","/clue-b.webp#7","/clue-d.webp#13"]},
{"category":"Sports","level":4,"answer":"Surfing","photos":["/clue-b.webp#28","/clue-a.webp#13","/clue-d.webp#15"]},
{"category":"Sports","level":4,"answer":"Rugby","photos":["/clue-d.webp#5","/clue-d.webp#10","/clue-c.webp#29"]},
{"category":"Sports","level":5,"answer":"Triathlon","photos":["/clue-d.webp#14","/clue-d.webp#12","/clue-d.webp#10"]},
{"category":"Sports","level":5,"answer":"Motorsport","photos":["/clue-a.webp#12","/clue-b.webp#7","/clue-d.webp#13"]},
{"category":"Sports","level":5,"answer":"Equestrian","photos":["/clue-a.webp#31","/clue-b.webp#7","/clue-d.webp#11"]},
{"category":"Entertainment","level":1,"answer":"Cinema","photos":["/clue-c.webp#19","/clue-c.webp#21","/clue-c.webp#20"]},
{"category":"Entertainment","level":1,"answer":"Magic","photos":["/clue-c.webp#24","/clue-c.webp#25","/clue-c.webp#26"]},
{"category":"Entertainment","level":1,"answer":"Concert","photos":["/clue-c.webp#13","/clue-c.webp#15","/clue-c.webp#21"]},
{"category":"Entertainment","level":2,"answer":"Theatre","photos":["/clue-c.webp#22","/clue-c.webp#23","/clue-c.webp#21"]},
{"category":"Entertainment","level":2,"answer":"Orchestra","photos":["/clue-c.webp#12","/clue-c.webp#16","/clue-c.webp#17"]},
{"category":"Entertainment","level":2,"answer":"Dance","photos":["/clue-c.webp#28","/clue-c.webp#14","/clue-d.webp#10"]},
{"category":"Entertainment","level":3,"answer":"Karaoke","photos":["/clue-c.webp#15","/clue-c.webp#14","/clue-c.webp#27"]},
{"category":"Entertainment","level":3,"answer":"Circus","photos":["/clue-a.webp#32","/clue-c.webp#24","/clue-c.webp#23"]},
{"category":"Entertainment","level":3,"answer":"Comedy","photos":["/clue-c.webp#22","/clue-c.webp#15","/clue-c.webp#21"]},
{"category":"Entertainment","level":4,"answer":"Rock","photos":["/clue-c.webp#13","/clue-c.webp#17","/clue-c.webp#15"]},
{"category":"Entertainment","level":4,"answer":"Jazz","photos":["/clue-c.webp#16","/clue-a.webp#22","/clue-c.webp#15"]},
{"category":"Entertainment","level":4,"answer":"Director","photos":["/clue-c.webp#18","/clue-c.webp#20","/clue-c.webp#23"]},
{"category":"Entertainment","level":5,"answer":"Ballet","photos":["/clue-d.webp#10","/clue-c.webp#12","/clue-c.webp#23"]},
{"category":"Entertainment","level":5,"answer":"Soundtrack","photos":["/clue-c.webp#14","/clue-c.webp#20","/clue-a.webp#22"]},
{"category":"Entertainment","level":5,"answer":"Audition","photos":["/clue-c.webp#15","/clue-a.webp#20","/clue-c.webp#23"]}
]
export function visual(kind?:string){return kind==='memory'||kind==='rebus'}
export function dealPictures(s:Session,v:{recentClues?:number[]},leg=s.leg||1){
 if(s.kind==='memory'){
 const pool=deck.map((_,i)=>i)
 s.pictureIds=Array.from({length:24},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }else{
 const category=s.category??'Animals'
 const played=new Set(s.played)
 const recent=v.recentClues||[]
 const level=1+Math.floor(4*(leg-1)/Math.max(1,(s.rounds||5)-1))
 const seen=new Set(recent.slice(-4).flatMap(i=>clues[i]?.photos||[]))
 const pool=clues.flatMap((c,i)=>c.category!==category||played.has(i)?[]:[{
 i,distance:Math.abs(c.level-level),last:recent.lastIndexOf(i),
 overlap:c.photos.filter(p=>seen.has(p)).length,roll:Math.random()
 }]).sort((a,b)=>a.distance-b.distance||a.last-b.last||a.overlap-b.overlap||a.roll-b.roll)
 // Reserve enough unused puzzles for all remaining rounds, even after redraws.
 if(pool.length<=Math.max(0,(s.rounds||1)-leg))return false
 const index=pool[0].i
 s.category=category
 s.pictureIds=[index]
 s.played=[...played,index]
 v.recentClues=[...recent.filter(i=>i!==index),index]
 }
 delete s.notes
 delete s.hint
 delete s.report
 delete s.corrections
 delete s.edits
 return true
}
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const dictionary=deck.flatMap((card,index)=>card.names.flatMap(name=>{
 const n=norm(name)
 return [n,n.endsWith('y')&&!/[aeiou]y$/.test(n)?n.slice(0,-1)+'ies':n+(/(ch|sh|s|x)$/.test(n)?'es':'s')].map(word=>({word,index}))
}))
const exact=new Map(dictionary.map(({word,index})=>[word,index]))
// Bounded edit distance with adjacent transpositions. Short words need a
// stronger match, so "cat" doesn't turn into "hat" or "cup".
function distance(a:string,b:string){
 let older:number[]=[],prev=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
 const row=[i]
 for(let j=1;j<=b.length;j++){
 let d=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]))
 if(i>1&&j>1&&a[i-2]===b[j-1]&&a[i-1]===b[j-2])d=Math.min(d,older[j-2]+1)
 row.push(d)
 }
 older=prev;prev=row
 }
 return prev[b.length]
}
function identify(w:string){
 if(exact.has(w))return exact.get(w)
 if(w.length<4||w.length>24)return
 let best=3,pick:number|undefined
 for(const {word,index} of dictionary){
 const limit=word.length>=8?2:1
 if(word.length<4||Math.abs(w.length-word.length)>limit||w[0]!==word[0]&&w.slice(-2)!==word.slice(-2))continue
 const d=distance(w,word)
 if(d>limit||d>best)continue
 if(d<best){best=d;pick=index}else if(pick!==index)pick=undefined
 }
 return pick
}
export function mark(text:string,ids:number[]){
 const hits=new Set<number>(),review:{guess:string,item:number}[]=[]
 const words=text.toLowerCase().replace(/\b(?:a|an|the|and|some|i|saw|there|was|is)\b/g,' ').match(/[a-z]+|[,;\n.]+/g)||[]
 for(let i=0;i<words.length&&review.length<24;){
 if(!/^[a-z]/.test(words[i])){i++;continue}
 let n=1,idx:number|undefined
 for(let j=Math.min(4,words.length-i);j>=1;j--){
 const key=words.slice(i,i+j).join('')
 if(exact.has(key)){idx=exact.get(key);n=j;break}
 }
 if(idx===undefined){
 // Try a single misspelt object before combining words.
 idx=identify(words[i])
 if(idx===undefined&&i+1<words.length&&!exact.has(words[i+1])&&/^[a-z]/.test(words[i+1])){
 idx=identify(words[i]+words[i+1]);if(idx!==undefined)n=2
 }
 }
 const item=idx===undefined?-1:ids.indexOf(idx)
 if(item>=0)hits.add(item)
 review.push({guess:words.slice(i,i+n).join(' '),item})
 i+=n
 }
 return {hits:[...hits],review}
}
export function pictureView(s:Session,now:number,admin=false){
 const ids=s.pictureIds||[]
 if(s.kind==='rebus'){
 const puzzle=clues[ids[0]%clues.length]
 const answer=puzzle?.answer||''
 return {category:puzzle?.category,level:puzzle?.level,options:puzzle?.photos||[],
 letters:answer.length,initial:s.hint?answer[0]:undefined,
 solution:(admin&&s.startAt===undefined)||(s.stopped&&(s.passed||0)>=s.submitted.length)?answer:undefined}
 }
 const cards=ids.map(i=>deck[i]).filter(Boolean)
 const options=cards.map(c=>c.url)
 if(!s.stopped)return {options:s.startAt!==undefined||now<s.ends-60000?options:[]}
 const scores=s.ids.map(id=>{const marked=mark(s.answers[id]||" ",ids);return {id,...marked,hits:s.corrections?.[id]??marked.hits}}).sort((a,b)=>b.hits.length-a.hits.length)
 const best=scores[0]?.hits.length||0
 const leaders=scores.filter(x=>best&&x.hits.length===best).map(x=>x.id)
 const results:Record<string,Outcome>={}
 for(const id of s.ids)results[id]=leaders.includes(id)?leaders.length===1?'W':'D':'L'
 return {options,report:{scores,leaders,results,labels:cards.map(c=>c.names[0])}}
}
