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
 {
  "answer": "Rainbow fish",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/500px-Rainy_day_photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Silver_and_red_Christmas_bow.jpg/500px-Silver_and_red_Christmas_bow.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/500px-Small_fish_in_water.JPG"
  ]
 },
 {
  "answer": "Sunflower seeds",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/500px-Bright_sun_image.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Flower_photo_normal.jpg/500px-Flower_photo_normal.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Living_seeds_-_March_2024.jpg/500px-Living_seeds_-_March_2024.jpg"
  ]
 },
 {
  "answer": "Cowboy boots",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cow_photography.jpg/500px-Cow_photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/500px-Happy_kid.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Boots_%28Unsplash%29.jpg/500px-Boots_%28Unsplash%29.jpg"
  ]
 },
 {
  "answer": "Cowboy hat",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cow_photography.jpg/500px-Cow_photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/500px-Happy_kid.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Fashion-hat-straw-hat_%2823959098129%29.jpg/500px-Fashion-hat-straw-hat_%2823959098129%29.jpg"
  ]
 },
 {
  "answer": "Ice cream truck",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Icecube_experiment.jpg/500px-Icecube_experiment.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Ice_cream_photography.jpg/500px-Ice_cream_photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/FedEx_Truck.jpg/500px-FedEx_Truck.jpg"
  ]
 },
 {
  "answer": "Football goal",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/500px-Toes_%2CFoot_%2CBarefoot.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Football_kick-off.jpg/500px-Football_kick-off.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Soccer_goal_on_a_foggy_field_%28Unsplash%29.jpg/500px-Soccer_goal_on_a_foggy_field_%28Unsplash%29.jpg"
  ]
 },
 {
  "answer": "Treehouse key",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/500px-Tree_pic.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/500px-Front_view_of_a_house.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/500px-Detail_of_a_key.jpg"
  ]
 },
 {
  "answer": "Fire engine driver",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/500px-A_Fire.JPG",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/DAF_328_fire_truck_photo_1.jpg/500px-DAF_328_fire_truck_photo_1.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Car-vehicle-vintage-driving_%2824326353545%29.jpg/500px-Car-vehicle-vintage-driving_%2824326353545%29.jpg"
  ]
 },
 {
  "answer": "Snowman hat",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/500px-Snow_%28Unsplash%29.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Portrait_%28CreativeCommons%29.jpg/500px-Portrait_%28CreativeCommons%29.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Fashion-hat-straw-hat_%2823959098129%29.jpg/500px-Fashion-hat-straw-hat_%2823959098129%29.jpg"
  ]
 },
 {
  "answer": "iPhone charger",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/500px-BROWN_EYE.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Celullar_or_mobile_phone.jpg/500px-Celullar_or_mobile_phone.jpg",
   "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp"
  ]
 },
 {
  "answer": "Seahorse shoe",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/500px-Waves_in_sea.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/500px-Horse_Profile.JPG",
   "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp"
  ]
 },
 {
  "answer": "Goldfish tank",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/A_bottle_of_gold.jpg/500px-A_bottle_of_gold.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/500px-Small_fish_in_water.JPG",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Pet_store_gold_fish_in_tank_1.jpg/500px-Pet_store_gold_fish_in_tank_1.jpg"
  ]
 },
 {
  "answer": "Rock paper scissors",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Igneous_Rock_01.jpg/500px-Igneous_Rock_01.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/500px-Lack_of_paper_documents.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Small_scissors.jpg/500px-Small_scissors.jpg"
  ]
 },
 {
  "answer": "Hot dog bun",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/500px-A_Fire.JPG",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/500px-Photo_of_a_dog.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Baked_buns_%281%29.jpg/500px-Baked_buns_%281%29.jpg"
  ]
 },
 {
  "answer": "Honeybee hive",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Honeybee-.jpg/500px-Honeybee-.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Honey_bees_home.jpg/500px-Honey_bees_home.jpg"
  ]
 },
 {
  "answer": "Bedside table lamp",
  "photos": [
   "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp",
   "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/500px-Led_light_bulb.jpg"
  ]
 },
 {
  "answer": "Moonlight walk",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Photo_of_the_full_moon.jpg/500px-Photo_of_the_full_moon.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/500px-Led_light_bulb.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Walking_Barefoot.jpg/500px-Walking_Barefoot.jpg"
  ]
 },
 {
  "answer": "Apple juice glass",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
   "https://cdn.dummyjson.com/product-images/groceries/juice/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"
  ]
 },
 {
  "answer": "Strawberry milkshake",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp",
   "https://cdn.dummyjson.com/product-images/groceries/milk/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp"
  ]
 },
 {
  "answer": "Ice cream cake",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Icecube_experiment.jpg/500px-Icecube_experiment.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Ice_cream_photography.jpg/500px-Ice_cream_photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cake0.jpg/500px-Cake0.jpg"
  ]
 },
 {
  "answer": "Fire door key",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/500px-A_Fire.JPG",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Original_front_door_entrance.jpg/500px-Original_front_door_entrance.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/500px-Detail_of_a_key.jpg"
  ]
 },
 {
  "answer": "Apple watch charger",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
   "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
   "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp"
  ]
 },
 {
  "answer": "Orange juice glass",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Oranges_a_fruit.jpg/500px-Oranges_a_fruit.jpg",
   "https://cdn.dummyjson.com/product-images/groceries/juice/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"
  ]
 },
 {
  "answer": "House key ring",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/500px-Front_view_of_a_house.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/500px-Detail_of_a_key.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Sterling_silver_Claddagh_ring.jpg/500px-Sterling_silver_Claddagh_ring.jpg"
  ]
 },
 {
  "answer": "Car door key",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Car_Photography.jpg/500px-Car_Photography.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Original_front_door_entrance.jpg/500px-Original_front_door_entrance.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/500px-Detail_of_a_key.jpg"
  ]
 },
 {
  "answer": "Sunflower oil",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/500px-Bright_sun_image.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Flower_photo_normal.jpg/500px-Flower_photo_normal.jpg",
   "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp"
  ]
 },
 {
  "answer": "Honey lemon tea",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
   "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/500px-Cup_of_tea_image.jpg"
  ]
 },
 {
  "answer": "Apple juice box",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
   "https://cdn.dummyjson.com/product-images/groceries/juice/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/lunch-box/1.webp"
  ]
 },
 {
  "answer": "Fish and chips",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/500px-Small_fish_in_water.JPG",
   "https://cdn.dummyjson.com/product-images/groceries/potatoes/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp"
  ]
 },
 {
  "answer": "Football boots",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/500px-Toes_%2CFoot_%2CBarefoot.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Football_kick-off.jpg/500px-Football_kick-off.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Boots_%28Unsplash%29.jpg/500px-Boots_%28Unsplash%29.jpg"
  ]
 },
 {
  "answer": "Coffee table book",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp",
   "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Blank_book_on_a_table.jpg/500px-Blank_book_on_a_table.jpg"
  ]
 },
 {
  "answer": "Strawberry ice cream",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Icecube_experiment.jpg/500px-Icecube_experiment.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Ice_cream_photography.jpg/500px-Ice_cream_photography.jpg"
  ]
 },
 {
  "answer": "Hot water bottle",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/500px-A_Fire.JPG",
   "https://cdn.dummyjson.com/product-images/groceries/water/1.webp",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Bottle_image.jpg/500px-Bottle_image.jpg"
  ]
 },
 {
  "answer": "Chicken fried rice",
  "photos": [
   "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/1.webp",
   "https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp",
   "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp"
  ]
 },
 {
  "answer": "Light house key",
  "photos": [
   "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/500px-Led_light_bulb.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/500px-Front_view_of_a_house.jpg",
   "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/500px-Detail_of_a_key.jpg"
  ]
 }
]
export function visual(kind?:string){return kind==='memory'||kind==='rebus'}
export function dealPictures(s:Session,v:{recentClues?:number[]}){
 const memory=s.kind==='memory'
 const pool=(memory?deck:clues).map((_,i)=>i).filter(i=>memory||!v.recentClues?.includes(i))
 s.pictureIds=Array.from({length:memory?24:1},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 if(!memory)v.recentClues=[...(v.recentClues||[]),...s.pictureIds].slice(-Math.min(20,clues.length-1))
 delete s.report
 delete s.corrections
 delete s.edits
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
export function pictureView(s:Session,now:number){
 const ids=s.pictureIds||[]
 if(s.kind==='rebus'){
 const puzzle=clues[ids[0]]
 return {options:puzzle?.photos||[],solution:s.stopped&&(s.passed||0)>=s.submitted.length?puzzle?.answer:undefined}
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
