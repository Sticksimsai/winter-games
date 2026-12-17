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
{"answer": "Rainbow", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Silver_and_red_Christmas_bow.jpg/960px-Silver_and_red_Christmas_bow.jpg"], "level": 1, "labels": ["rain", "bow"]},
{"answer": "Sunflower", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Flower_photo_normal.jpg/960px-Flower_photo_normal.jpg"], "level": 1, "labels": ["sun", "flower"]},
{"answer": "Football", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/960px-Toes_%2CFoot_%2CBarefoot.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["foot", "ball"]},
{"answer": "Believe", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Honeybee-.jpg/960px-Honeybee-.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Close-Up_of_Leaf.jpg/960px-Close-Up_of_Leaf.jpg"], "level": 1, "labels": ["bee", "leaf"]},
{"answer": "Parent", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Pear_fruit_in_illorin.jpg/960px-Pear_fruit_in_illorin.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg"], "level": 1, "labels": ["pear", "ant"]},
{"answer": "Eyeball", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["eye", "ball"]},
{"answer": "Snowball", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["snow", "ball"]},
{"answer": "Cowboy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cow_photography.jpg/960px-Cow_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/960px-Happy_kid.jpg"], "level": 1, "labels": ["cow", "boy"]},
{"answer": "Treehouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["tree", "house"]},
{"answer": "Snowman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["snow", "man"]},
{"answer": "Seahorse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG"], "level": 1, "labels": ["sea", "horse"]},
{"answer": "Goldfish", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG"], "level": 1, "labels": ["gold", "fish"]},
{"answer": "Honeybee", "photos": ["https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Honeybee-.jpg/960px-Honeybee-.jpg"], "level": 1, "labels": ["honey", "bee"]},
{"answer": "Moonlight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Photo_of_the_full_moon.jpg/960px-Photo_of_the_full_moon.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["moon", "light"]},
{"answer": "Sunlight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["sun", "light"]},
{"answer": "Lighthouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["light", "house"]},
{"answer": "Handbag", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/A_little_handbag.jpg/960px-A_little_handbag.jpg"], "level": 1, "labels": ["hand", "bag"]},
{"answer": "Barefoot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Brown-bear.jpg/960px-Brown-bear.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/960px-Toes_%2CFoot_%2CBarefoot.jpg"], "level": 1, "labels": ["bear", "foot"]},
{"answer": "Handball", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["hand", "ball"]},
{"answer": "Fireball", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["fire", "ball"]},
{"answer": "Firefly", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "level": 1, "labels": ["fire", "fly"]},
{"answer": "Watermelon", "photos": ["https://cdn.dummyjson.com/product-images/groceries/water/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Melon_from_China_2026_fall.jpg/960px-Melon_from_China_2026_fall.jpg"], "level": 1, "labels": ["water", "melon"]},
{"answer": "Fishcake", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cake0.jpg/960px-Cake0.jpg"], "level": 1, "labels": ["fish", "cake"]},
{"answer": "Teacup", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp"], "level": 1, "labels": ["tea", "cup"]},
{"answer": "Housefly", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "level": 1, "labels": ["house", "fly"]},
{"answer": "Skylight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Cloudy_blue_Sky.jpg/960px-Cloudy_blue_Sky.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["sky", "light"]},
{"answer": "Horseshoe", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp"], "level": 1, "labels": ["horse", "shoe"]},
{"answer": "Beehive", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Honeybee-.jpg/960px-Honeybee-.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Honey_bees_home.jpg/960px-Honey_bees_home.jpg"], "level": 1, "labels": ["bee", "hive"]},
{"answer": "Sandpaper", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Beach_sand_1.jpg/960px-Beach_sand_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/960px-Lack_of_paper_documents.jpg"], "level": 1, "labels": ["sand", "paper"]},
{"answer": "Fireman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["fire", "man"]},
{"answer": "Headlight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["head", "light"]},
{"answer": "Keyboard", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG"], "level": 1, "labels": ["key", "board"]},
{"answer": "Bookcase", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Open_book_%2826421751605%29.jpg/960px-Open_book_%2826421751605%29.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/1.webp"], "level": 1, "labels": ["book", "case"]},
{"answer": "Butterfly", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "level": 1, "labels": ["butter", "fly"]},
{"answer": "Cupcake", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cake0.jpg/960px-Cake0.jpg"], "level": 1, "labels": ["cup", "cake"]},
{"answer": "Meatball", "photos": ["https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg"], "level": 1, "labels": ["meat", "ball"]},
{"answer": "Pancake", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cake0.jpg/960px-Cake0.jpg"], "level": 1, "labels": ["pan", "cake"]},
{"answer": "Rosewater", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://cdn.dummyjson.com/product-images/groceries/water/1.webp"], "level": 1, "labels": ["rose", "water"]},
{"answer": "Snowdrop", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "level": 1, "labels": ["snow", "drop"]},
{"answer": "Rainwater", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://cdn.dummyjson.com/product-images/groceries/water/1.webp"], "level": 1, "labels": ["rain", "water"]},
{"answer": "Buttercup", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp"], "level": 1, "labels": ["butter", "cup"]},
{"answer": "Waterbed", "photos": ["https://cdn.dummyjson.com/product-images/groceries/water/1.webp", "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp"], "level": 1, "labels": ["water", "bed"]},
{"answer": "Doghouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["dog", "house"]},
{"answer": "Honeymoon", "photos": ["https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Photo_of_the_full_moon.jpg/960px-Photo_of_the_full_moon.jpg"], "level": 1, "labels": ["honey", "moon"]},
{"answer": "Season", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg"], "level": 1, "labels": ["sea", "sun"]},
{"answer": "Treason", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg"], "level": 1, "labels": ["tree", "sun"]},
{"answer": "Auntie", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "level": 1, "labels": ["ant", "tea"]},
{"answer": "Potty", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "level": 1, "labels": ["pot", "tea"]},
{"answer": "Treaty", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "level": 1, "labels": ["tree", "tea"]},
{"answer": "Meaty", "photos": ["https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "level": 1, "labels": ["meat", "tea"]},
{"answer": "Icy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["eye", "sea"]},
{"answer": "Juicy", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["juice", "sea"]},
{"answer": "Rosy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["rose", "sea"]},
{"answer": "Nosy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["nose", "sea"]},
{"answer": "Pansy", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["pan", "sea"]},
{"answer": "Footsie", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/960px-Toes_%2CFoot_%2CBarefoot.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["foot", "sea"]},
{"answer": "Antsy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "level": 1, "labels": ["ant", "sea"]},
{"answer": "Milky", "photos": ["https://cdn.dummyjson.com/product-images/groceries/milk/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "level": 1, "labels": ["milk", "key"]},
{"answer": "Hanky", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "level": 1, "labels": ["hand", "key"]},
{"answer": "Pantry", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "level": 1, "labels": ["pan", "tree"]},
{"answer": "Pottery", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "level": 1, "labels": ["pot", "tree"]},
{"answer": "Betray", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Honeybee-.jpg/960px-Honeybee-.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/tray/1.webp"], "level": 1, "labels": ["bee", "tray"]},
{"answer": "Snowboard", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG"], "level": 1, "labels": ["snow", "board"]},
{"answer": "Horsefly", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "level": 1, "labels": ["horse", "fly"]},
{"answer": "Firehouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["fire", "house"]},
{"answer": "Raindrop", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "level": 1, "labels": ["rain", "drop"]},
{"answer": "Teabag", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/A_little_handbag.jpg/960px-A_little_handbag.jpg"], "level": 1, "labels": ["tea", "bag"]},
{"answer": "Teapot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp"], "level": 1, "labels": ["tea", "pot"]},
{"answer": "Cupboard", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG"], "level": 1, "labels": ["cup", "board"]},
{"answer": "Paperboy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/960px-Lack_of_paper_documents.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/960px-Happy_kid.jpg"], "level": 1, "labels": ["paper", "boy"]},
{"answer": "Sandbag", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Beach_sand_1.jpg/960px-Beach_sand_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/A_little_handbag.jpg/960px-A_little_handbag.jpg"], "level": 1, "labels": ["sand", "bag"]},
{"answer": "Headboard", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG"], "level": 1, "labels": ["head", "board"]},
{"answer": "Snowshoe", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp"], "level": 1, "labels": ["snow", "shoe"]},
{"answer": "Eggcup", "photos": ["https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp"], "level": 1, "labels": ["egg", "cup"]},
{"answer": "Seabed", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg", "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp"], "level": 1, "labels": ["sea", "bed"]},
{"answer": "Flowerbed", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Flower_photo_normal.jpg/960px-Flower_photo_normal.jpg", "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp"], "level": 1, "labels": ["flower", "bed"]},
{"answer": "Egghead", "photos": ["https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg"], "level": 1, "labels": ["egg", "head"]},
{"answer": "Glasshouse", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["glass", "house"]},
{"answer": "Handbook", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Open_book_%2826421751605%29.jpg/960px-Open_book_%2826421751605%29.jpg"], "level": 1, "labels": ["hand", "book"]},
{"answer": "Eyedrop", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "level": 1, "labels": ["eye", "drop"]},
{"answer": "Chairman", "photos": ["https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["chair", "man"]},
{"answer": "Teaspoon", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp"], "level": 1, "labels": ["tea", "spoon"]},
{"answer": "Tablespoon", "photos": ["https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp"], "level": 1, "labels": ["table", "spoon"]},
{"answer": "Wheelchair", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Wheel-bicycle.jpg/960px-Wheel-bicycle.jpg", "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp"], "level": 1, "labels": ["wheel", "chair"]},
{"answer": "Milkman", "photos": ["https://cdn.dummyjson.com/product-images/groceries/milk/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["milk", "man"]},
{"answer": "Staircase", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Stairs_steps.jpg/960px-Stairs_steps.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/1.webp"], "level": 1, "labels": ["stairs", "case"]},
{"answer": "Watchdog", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "level": 1, "labels": ["watch", "dog"]},
{"answer": "Watchman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["watch", "man"]},
{"answer": "Sunbed", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp"], "level": 1, "labels": ["sun", "bed"]},
{"answer": "Teacake", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Cake0.jpg/960px-Cake0.jpg"], "level": 1, "labels": ["tea", "cake"]},
{"answer": "Steakhouse", "photos": ["https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["steak", "house"]},
{"answer": "Teahouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["tea", "house"]},
{"answer": "Coffeehouse", "photos": ["https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "level": 1, "labels": ["coffee", "house"]},
{"answer": "Tealight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["tea", "light"]},
{"answer": "Firelight", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "level": 1, "labels": ["fire", "light"]},
{"answer": "Buttermilk", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://cdn.dummyjson.com/product-images/groceries/milk/1.webp"], "level": 1, "labels": ["butter", "milk"]},
{"answer": "Pepperpot", "photos": ["https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp"], "level": 1, "labels": ["pepper", "pot"]},
{"answer": "Flowerpot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Flower_photo_normal.jpg/960px-Flower_photo_normal.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp"], "level": 1, "labels": ["flower", "pot"]},
{"answer": "Honeypot", "photos": ["https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp"], "level": 1, "labels": ["honey", "pot"]},
{"answer": "Sandman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Beach_sand_1.jpg/960px-Beach_sand_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["sand", "man"]},
{"answer": "Horseman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["horse", "man"]},
{"answer": "Sunfish", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG"], "level": 1, "labels": ["sun", "fish"]},
{"answer": "Flypaper", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/960px-Lack_of_paper_documents.jpg"], "level": 1, "labels": ["fly", "paper"]},
{"answer": "Waterwheel", "photos": ["https://cdn.dummyjson.com/product-images/groceries/water/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Wheel-bicycle.jpg/960px-Wheel-bicycle.jpg"], "level": 1, "labels": ["water", "wheel"]},
{"answer": "Bedhead", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg"], "level": 1, "labels": ["bed", "head"]},
{"answer": "Eyeglass", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"], "level": 1, "labels": ["eye", "glass"]},
{"answer": "Fisheye", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "level": 1, "labels": ["fish", "eye"]},
{"answer": "Teacher", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp"], "level": 1, "labels": ["tea", "chair"]},
{"answer": "Monkey", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "level": 1, "labels": ["man", "key"]},
{"answer": "Party", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Pear_fruit_in_illorin.jpg/960px-Pear_fruit_in_illorin.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "level": 1, "labels": ["pear", "tea"]},
{"answer": "Handsome", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg"], "level": 1, "labels": ["hand", "sun"]},
{"answer": "Coffeepot", "photos": ["https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp"], "level": 1, "labels": ["coffee", "pot"]},
{"answer": "Handyman", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg"], "level": 1, "labels": ["hand", "tea", "man"]},
{"answer": "Ancestry", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "level": 1, "labels": ["ant", "sea", "tree"]},
{"answer": "Butterflyfish", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG"], "level": 1, "labels": ["butter", "fly", "fish"]},
{"level": 2, "answer": "Cat", "photos": ["https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg"], "labels": ["chair", "airpods", "teddy"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Bat", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg"], "labels": ["blender", "airpods", "teddy"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Dog", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg"], "labels": ["drop", "oil", "gold"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Hen", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Honey_bees_home.jpg/960px-Honey_bees_home.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["hive", "eye", "nose"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Cow", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Carrot_is_s_orange_vegetable.jpg/960px-Carrot_is_s_orange_vegetable.jpg", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Waterfall_%28%3B.jpg/960px-Waterfall_%28%3B.jpg"], "labels": ["carrot", "oil", "waterfall"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Bee", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/960px-Happy_kid.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["boy", "egg", "eye"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Hat", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp"], "labels": ["horse", "ant", "tongs"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Sea", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp"], "labels": ["stove", "egg", "apple"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Egg", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["eye", "glass", "grater"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Pen", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/plate/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["plate", "eye", "nose"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Car", "photos": ["https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp"], "labels": ["case", "ant", "rice"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Leg", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg"], "labels": ["light", "egg", "gold"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Bed", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/A_little_handbag.jpg/960px-A_little_handbag.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["bag", "egg", "dog"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Red", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["rain", "eye", "dog"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Bag", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg"], "labels": ["butter", "apple", "gold"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Ten", "photos": ["https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["table", "egg", "nose"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Map", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Photo_of_the_full_moon.jpg/960px-Photo_of_the_full_moon.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/yellow-peeler/1.webp"], "labels": ["moon", "ant", "peeler"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Jam", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Mountain-image.jpg/960px-Mountain-image.jpg"], "labels": ["juice", "apple", "mountain"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Pea", "photos": ["https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg"], "labels": ["pepper", "eye", "ant"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Oak", "photos": ["https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/knife/1.webp"], "labels": ["onion", "airpods", "knife"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Tea", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp"], "labels": ["tongs", "eye", "airpods"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Fan", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["fly", "apple", "nose"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Cap", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Carrot_is_s_orange_vegetable.jpg/960px-Carrot_is_s_orange_vegetable.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["carrot", "apple", "pet"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Tap", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Pineapple_fruits_1.jpg/960px-Pineapple_fruits_1.jpg"], "labels": ["teddy", "ant", "pineapple"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Jet", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp"], "labels": ["juice", "egg", "table"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Hop", "photos": ["https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["honey", "oil", "pet"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Pot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Unsharpened_Pencil.jpg/960px-Unsharpened_Pencil.jpg", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "labels": ["pencil", "oil", "tree"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Owl", "photos": ["https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "labels": ["oil", "watch", "light"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Log", "photos": ["https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"], "labels": ["lemon", "onion", "glass"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Rat", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp"], "labels": ["rain", "apple", "tissue"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Toe", "photos": ["https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp"], "labels": ["tissue", "onion", "egg"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Net", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg"], "labels": ["nose", "egg", "tea"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Pet", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Unsharpened_Pencil.jpg/960px-Unsharpened_Pencil.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Toothbrush.jpg/960px-Toothbrush.jpg"], "labels": ["pencil", "egg", "toothbrush"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Ear", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg"], "labels": ["eye", "ant", "rain"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Wet", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "labels": ["watch", "egg", "tree"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Top", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Toothbrush.jpg/960px-Toothbrush.jpg", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp"], "labels": ["toothbrush", "oil", "pepper"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Bow", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/groceries/water/1.webp"], "labels": ["bed", "onion", "water"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Pig", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"], "labels": ["pet", "ice cream", "glass"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Ant", "photos": ["https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "labels": ["apple", "nose", "tree"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Jar", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["juice", "airpods", "rose"], "takes": [1, 1, 1]},
{"level": 2, "answer": "Paw", "photos": ["https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Waterfall_%28%3B.jpg/960px-Waterfall_%28%3B.jpg"], "labels": ["pepper", "apple", "waterfall"], "takes": [1, 1, 1]},
{"level": 3, "answer": "Boat", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Open_book_%2826421751605%29.jpg/960px-Open_book_%2826421751605%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/tray/1.webp"], "labels": ["book", "ant", "tray"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Book", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "labels": ["board", "oil", "key"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Boot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Open_book_%2826421751605%29.jpg/960px-Open_book_%2826421751605%29.jpg", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp"], "labels": ["book", "onion", "tissue"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Star", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp", "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["stove", "table", "rose"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Fish", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://cdn.dummyjson.com/product-images/kitchen-accessories/bamboo-spatula/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg"], "labels": ["fire", "spatula", "house"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Tree", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/tray/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["tray", "egg", "eye"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Frog", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Small_fish_in_water.JPG/960px-Small_fish_in_water.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["fish", "rose", "grater"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Moon", "photos": ["https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp"], "labels": ["meat", "oil", "onion"], "takes": [1, 1, 2]},
{"level": 3, "answer": "Cake", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Carrot_is_s_orange_vegetable.jpg/960px-Carrot_is_s_orange_vegetable.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp"], "labels": ["carrot", "key", "egg"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Rain", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["rose", "airpods", "nose"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Sock", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp", "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "labels": ["sofa", "chair", "key"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Leaf", "photos": ["https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/960px-Toes_%2CFoot_%2CBarefoot.jpg"], "labels": ["lemon", "airpods", "foot"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Bear", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["bed", "airpods", "rose"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Hand", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["house", "ant", "dog"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Pear", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/yellow-peeler/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["peeler", "airpods", "rose"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Bell", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp"], "labels": ["bed", "light", "lipstick"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Snow", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-whisk/1.webp"], "labels": ["spoon", "nose", "whisk"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Pond", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "labels": ["pan", "onion", "drop"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Seal", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "labels": ["sea", "apple", "light"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Hair", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp"], "labels": ["hand", "ice cream", "rice"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Bean", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Brown-bear.jpg/960px-Brown-bear.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg"], "labels": ["bear", "eye", "ant"], "takes": [1, 1, 2]},
{"level": 3, "answer": "Ball", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Developing_banana_fruit.jpg/960px-Developing_banana_fruit.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp"], "labels": ["banana", "lipstick", "lemon"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Game", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Melon_from_China_2026_fall.jpg/960px-Melon_from_China_2026_fall.jpg"], "labels": ["glasses", "airpods", "melon"], "takes": [1, 1, 2]},
{"level": 3, "answer": "Pink", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Pineapple_fruits_1.jpg/960px-Pineapple_fruits_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp"], "labels": ["pineapple", "nose", "kiwi"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Door", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["dog", "onion", "rose"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Kite", "photos": ["https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Toothbrush.jpg/960px-Toothbrush.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["kiwi", "toothbrush", "eye"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Shoe", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp", "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp"], "labels": ["sofa", "honey", "egg"], "takes": [1, 2, 1]},
{"level": 3, "answer": "King", "photos": ["https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp"], "labels": ["kiwi", "nose", "glasses"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Coat", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cow_photography.jpg/960px-Cow_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "labels": ["cow", "ant", "tree"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Card", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Carrot_is_s_orange_vegetable.jpg/960px-Carrot_is_s_orange_vegetable.jpg", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "labels": ["carrot", "rice", "drop"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Ring", "photos": ["https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg"], "labels": ["rice", "nose", "gold"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Tent", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp"], "labels": ["teddy", "nose", "tongs"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Rose", "photos": ["https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "labels": ["rice", "oil", "sea"], "takes": [1, 1, 2]},
{"level": 3, "answer": "Corn", "photos": ["https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["coffee", "rose", "nose"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Nest", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg", "https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp"], "labels": ["nose", "eye", "strawberry"], "takes": [1, 1, 2]},
{"level": 3, "answer": "Milk", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Close-Up_of_Leaf.jpg/960px-Close-Up_of_Leaf.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "labels": ["microwave", "leaf", "key"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Jump", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/960px-Lack_of_paper_documents.jpg"], "labels": ["juice", "microwave", "paper"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Road", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg"], "labels": ["rose", "ant", "drop"], "takes": [2, 1, 1]},
{"level": 3, "answer": "Crab", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Carrot_is_s_orange_vegetable.jpg/960px-Carrot_is_s_orange_vegetable.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Open_book_%2826421751605%29.jpg/960px-Open_book_%2826421751605%29.jpg"], "labels": ["carrot", "rain", "book"], "takes": [1, 2, 1]},
{"level": 3, "answer": "Rope", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Unsharpened_Pencil.jpg/960px-Unsharpened_Pencil.jpg"], "labels": ["rose", "onion", "pencil"], "takes": [1, 1, 2]},
{"level": 4, "answer": "Chair", "photos": ["https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp"], "labels": ["charger", "headphones", "airpods"], "takes": [1, 1, 3]},
{"level": 4, "answer": "Bread", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Picture_of_butterfly.jpg/960px-Picture_of_butterfly.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg"], "labels": ["butterfly", "rose", "head"], "takes": [1, 1, -3]},
{"level": 4, "answer": "Table", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp"], "labels": ["tree", "airpods", "blender"], "takes": [1, 1, 3]},
{"level": 4, "answer": "Tiger", "photos": ["https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["tissue", "glass", "grater"], "takes": [2, 1, -2]},
{"level": 4, "answer": "Scarf", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp", "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/fork/1.webp"], "labels": ["spoon", "car", "fork"], "takes": [1, 3, 1]},
{"level": 4, "answer": "Train", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["teddy", "rain", "nose"], "takes": [1, 3, 1]},
{"level": 4, "answer": "Panda", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/pan/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp"], "labels": ["pan", "dog", "airpods"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Smile", "photos": ["https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Close-Up_of_Leaf.jpg/960px-Close-Up_of_Leaf.jpg"], "labels": ["strawberry", "microwave", "leaf"], "takes": [1, 2, 2]},
{"level": 4, "answer": "Candy", "photos": ["https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg"], "labels": ["chair", "ant", "teddy"], "takes": [1, 2, -2]},
{"level": 4, "answer": "Happy", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Front_view_of_a_house.jpg/960px-Front_view_of_a_house.jpg", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/960px-Happy_kid.jpg"], "labels": ["house", "apple", "boy"], "takes": [1, 3, -1]},
{"level": 4, "answer": "Horse", "photos": ["https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "labels": ["honey", "rice", "sea"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Honey", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["horse", "nose", "eye"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Water", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["watch", "teddy", "rose"], "takes": [2, 2, 1]},
{"level": 4, "answer": "Lemon", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Close-Up_of_Leaf.jpg/960px-Close-Up_of_Leaf.jpg", "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp"], "labels": ["leaf", "meat", "onion"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Peach", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Groundnut_peanut.jpg/960px-Groundnut_peanut.jpg", "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp"], "labels": ["peanut", "chicken", "headphones"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Plant", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Unsharpened_Pencil.jpg/960px-Unsharpened_Pencil.jpg", "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg"], "labels": ["pencil", "lemon", "ant"], "takes": [1, 1, 3]},
{"level": 4, "answer": "Beach", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Brown-bear.jpg/960px-Brown-bear.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Honey_bees_home.jpg/960px-Honey_bees_home.jpg"], "labels": ["bear", "cup", "hive"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Mouse", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Mountain-image.jpg/960px-Mountain-image.jpg", "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["mountain", "sofa", "eye"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Watch", "photos": ["https://cdn.dummyjson.com/product-images/groceries/water/1.webp", "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp"], "labels": ["water", "chair", "headphones"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Green", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp", "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg"], "labels": ["grater", "coffee", "nose"], "takes": [2, -2, 1]},
{"level": 4, "answer": "Night", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Led_light_bulb.jpg/960px-Led_light_bulb.jpg"], "labels": ["nose", "ice cream", "light"], "takes": [1, 1, -3]},
{"level": 4, "answer": "Magic", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/My_personal_portrait.jpg/960px-My_personal_portrait.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp"], "labels": ["man", "glass", "ice cream"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Heart", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Headshot.jpg/960px-Headshot.jpg", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp"], "labels": ["head", "rice", "tongs"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Giant", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg"], "labels": ["gold", "ice cream", "ant"], "takes": [1, 1, 3]},
{"level": 4, "answer": "Garden", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/glass/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG", "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/1.webp"], "labels": ["glass", "board", "chicken"], "takes": [1, -3, -2]},
{"level": 4, "answer": "Dance", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Black_ant_closeup.jpg/960px-Black_ant_closeup.jpg", "https://cdn.dummyjson.com/product-images/groceries/juice/1.webp"], "labels": ["dog", "ant", "juice"], "takes": [1, 2, -2]},
{"level": 4, "answer": "Whale", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Wheel-bicycle.jpg/960px-Wheel-bicycle.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp", "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp"], "labels": ["wheel", "airpods", "lemon"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Stone", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/kitchen-sieve/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp", "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp"], "labels": ["sieve", "tongs", "egg"], "takes": [1, 3, 1]},
{"level": 4, "answer": "Butter", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Groundnut_peanut.jpg/960px-Groundnut_peanut.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["ball", "peanut", "grater"], "takes": [1, -2, -3]},
{"level": 4, "answer": "Grape", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Pineapple_fruits_1.jpg/960px-Pineapple_fruits_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/BROWN_EYE.jpg/960px-BROWN_EYE.jpg"], "labels": ["grater", "pineapple", "eye"], "takes": [3, 1, 1]},
{"level": 4, "answer": "Shirt", "photos": ["https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp", "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg"], "labels": ["shoe", "chair", "teddy"], "takes": [2, -2, 1]},
{"level": 4, "answer": "Toast", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp", "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Stairs_steps.jpg/960px-Stairs_steps.jpg"], "labels": ["tongs", "apple", "stairs"], "takes": [2, 1, 2]},
{"level": 4, "answer": "Robot", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/BlankChalkboard.JPG/960px-BlankChalkboard.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Tree_pic.jpg/960px-Tree_pic.jpg"], "labels": ["rose", "board", "tree"], "takes": [2, 2, 1]},
{"level": 4, "answer": "Sheep", "photos": ["https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp", "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://cdn.dummyjson.com/product-images/groceries/potatoes/1.webp"], "labels": ["shoe", "coffee", "potato"], "takes": [2, -2, 1]},
{"level": 4, "answer": "Spoon", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Cloudy_blue_Sky.jpg/960px-Cloudy_blue_Sky.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp"], "labels": ["sky", "pot", "onion"], "takes": [1, 2, 2]},
{"level": 5, "answer": "Rocket", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["rose", "lipstick", "pet"], "takes": [2, -2, -2]},
{"level": 5, "answer": "Planet", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/plate/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Nose_of_a_male_Human.jpg/960px-Nose_of_a_male_Human.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["plate", "nose", "pet"], "takes": [3, 1, -2]},
{"level": 5, "answer": "Carrot", "photos": ["https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toes_%2CFoot_%2CBarefoot.jpg/960px-Toes_%2CFoot_%2CBarefoot.jpg"], "labels": ["car", "rose", "foot"], "takes": [3, 1, -2]},
{"level": 5, "answer": "Sunset", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Horse_Profile.JPG/960px-Horse_Profile.JPG", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Teddy01.jpg/960px-Teddy01.jpg"], "labels": ["sun", "horse", "teddy"], "takes": [3, -2, 1]},
{"level": 5, "answer": "Monster", "photos": ["https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp", "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["lemon", "steak", "rose"], "takes": [-3, 3, 1]},
{"level": 5, "answer": "Pirate", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/PianoKeyboard2.jpg/960px-PianoKeyboard2.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/plate/1.webp"], "labels": ["piano", "rain", "plate"], "takes": [2, 1, -3]},
{"level": 5, "answer": "Family", "photos": ["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp", "https://cdn.dummyjson.com/product-images/groceries/milk/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "labels": ["sofa", "milk", "fly"], "takes": [-2, 2, -2]},
{"level": 5, "answer": "Monkey", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Photo_of_the_full_moon.jpg/960px-Photo_of_the_full_moon.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Detail_of_a_key.jpg/960px-Detail_of_a_key.jpg"], "labels": ["moon", "rain", "key"], "takes": [2, -1, 3]},
{"level": 5, "answer": "Winter", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Wrist_watchs.jpg/960px-Wrist_watchs.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rainy_day_photography.jpg/960px-Rainy_day_photography.jpg", "https://cdn.dummyjson.com/product-images/groceries/water/1.webp"], "labels": ["watch", "rain", "water"], "takes": [1, -2, -3]},
{"level": 5, "answer": "Spider", "photos": ["https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/PianoKeyboard2.jpg/960px-PianoKeyboard2.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp"], "labels": ["steak", "piano", "blender"], "takes": [1, 2, -3]},
{"level": 5, "answer": "Music", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/black-aluminium-cup/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/red-tongs/1.webp", "https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp"], "labels": ["mug", "tongs", "ice cream"], "takes": [2, -1, 2]},
{"level": 5, "answer": "Button", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp", "https://cdn.dummyjson.com/product-images/groceries/chicken-meat/1.webp"], "labels": ["butter", "onion", "chicken"], "takes": [4, 1, -1]},
{"level": 5, "answer": "People", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Close-Up_of_Leaf.jpg/960px-Close-Up_of_Leaf.jpg"], "labels": ["pet", "drop", "leaf"], "takes": [2, -2, 2]},
{"level": 5, "answer": "Teacher", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["tea", "charger", "grater"], "takes": [3, 2, -2]},
{"level": 5, "answer": "Flower", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg", "https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp"], "labels": ["fly", "snow", "pepper"], "takes": [2, -2, -2]},
{"level": 5, "answer": "Bowl", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Happy_kid.jpg/960px-Happy_kid.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-whisk/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Unsharpened_Pencil.jpg/960px-Unsharpened_Pencil.jpg"], "labels": ["boy", "whisk", "pencil"], "takes": [2, 1, -1]},
{"level": 5, "answer": "Window", "photos": ["https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/A_hand.jpg/960px-A_hand.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Snow_%28Unsplash%29.jpg/960px-Snow_%28Unsplash%29.jpg"], "labels": ["kiwi", "hand", "snow"], "takes": [-2, -2, -2]},
{"level": 5, "answer": "Castle", "photos": ["https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/1.webp", "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Pineapple_fruits_1.jpg/960px-Pineapple_fruits_1.jpg"], "labels": ["case", "steak", "pineapple"], "takes": [2, 2, -2]},
{"level": 5, "answer": "Balloon", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Soccer_ball_on_ground.jpg/960px-Soccer_ball_on_ground.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/spoon/1.webp"], "labels": ["ball", "lipstick", "spoon"], "takes": [3, 1, -3]},
{"level": 5, "answer": "Dragon", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Water_droplet_1.jpg/960px-Water_droplet_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/A_little_handbag.jpg/960px-A_little_handbag.jpg", "https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp"], "labels": ["drop", "bag", "onion"], "takes": [2, -2, 2]},
{"level": 5, "answer": "Forest", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/fork/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp", "https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp"], "labels": ["fork", "microwave", "steak"], "takes": [3, -1, 2]},
{"level": 5, "answer": "Pocket", "photos": ["https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg"], "labels": ["pot", "lipstick", "pet"], "takes": [2, -2, -2]},
{"level": 5, "answer": "Pickle", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lack_of_paper_documents.jpg/960px-Lack_of_paper_documents.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp"], "labels": ["paper", "lipstick", "lemon"], "takes": [1, -3, 2]},
{"level": 5, "answer": "Cheese", "photos": ["https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp", "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Waves_in_sea.jpg/960px-Waves_in_sea.jpg"], "labels": ["charger", "coffee", "sea"], "takes": [2, -2, 2]},
{"level": 5, "answer": "Skater", "photos": ["https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/knife/1.webp", "https://cdn.dummyjson.com/product-images/groceries/water/1.webp"], "labels": ["strawberry", "knife", "water"], "takes": [1, 1, -4]},
{"level": 5, "answer": "Dinner", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Photo_of_a_dog.jpg/960px-Photo_of_a_dog.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Mountain-image.jpg/960px-Mountain-image.jpg", "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp"], "labels": ["dog", "mountain", "trainer"], "takes": [1, -2, -3]},
{"level": 5, "answer": "Letter", "photos": ["https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cup_of_tea_image.jpg/960px-Cup_of_tea_image.jpg", "https://cdn.dummyjson.com/product-images/kitchen-accessories/grater-black/1.webp"], "labels": ["lemon", "tea", "grater"], "takes": [2, 1, -3]},
{"level": 5, "answer": "Jelly", "photos": ["https://cdn.dummyjson.com/product-images/groceries/juice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Wheel-bicycle.jpg/960px-Wheel-bicycle.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Housefly_%28Musca_domestica.%29.jpg/960px-Housefly_%28Musca_domestica.%29.jpg"], "labels": ["juice", "wheel", "fly"], "takes": [1, -2, -2]},
{"level": 5, "answer": "Sunrise", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bright_sun_image.jpg/960px-Bright_sun_image.jpg", "https://cdn.dummyjson.com/product-images/groceries/rice/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Red_Rose_photography.jpg/960px-Red_Rose_photography.jpg"], "labels": ["sun", "rice", "rose"], "takes": [3, 2, -2]},
{"level": 5, "answer": "Firework", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/A_Fire.JPG/960px-A_Fire.JPG", "https://cdn.dummyjson.com/product-images/kitchen-accessories/black-whisk/1.webp", "https://cdn.dummyjson.com/product-images/kitchen-accessories/fork/1.webp"], "labels": ["fire", "whisk", "fork"], "takes": [4, 1, -3]},
{"level": 5, "answer": "Glitter", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Chip_gold_bullion_bar.jpg/960px-Chip_gold_bullion_bar.jpg", "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flour_and_butter.jpg/960px-Flour_and_butter.jpg"], "labels": ["gold", "lipstick", "butter"], "takes": [1, 2, -4]},
{"level": 5, "answer": "Candle", "photos": ["https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cow_photography.jpg/960px-Cow_photography.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Beach_sand_1.jpg/960px-Beach_sand_1.jpg", "https://cdn.dummyjson.com/product-images/groceries/lemon/1.webp"], "labels": ["cow", "sand", "lemon"], "takes": [1, -3, 2]}
]
export function visual(kind?:string){return kind==='memory'||kind==='rebus'}
export function dealPictures(s:Session,v:{recentClues?:number[]},leg=s.leg||1){
 if(s.kind==='memory'){
 const pool=deck.map((_,i)=>i)
 s.pictureIds=Array.from({length:24},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }else{
 const recent=v.recentClues||[]
 // Say What You See is sound-it-out only: every round draws from the picture-sum puzzles.
 const level=1
 const seen=new Set(recent.slice(-4).flatMap(i=>clues[i]?.photos||[]))
 const pool=clues.map((c,i)=>({i,level:c.level,last:recent.lastIndexOf(i),overlap:c.photos.filter(p=>seen.has(p)).length,roll:Math.random()}))
 .filter(c=>c.level===level).sort((a,b)=>a.last-b.last||a.overlap-b.overlap||a.roll-b.roll)
 const index=pool[0].i
 s.pictureIds=[index]
 v.recentClues=[...recent.filter(i=>i!==index),index]
 }
 delete s.notes
 delete s.hint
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
export function pictureView(s:Session,now:number,admin=false){
 const ids=s.pictureIds||[]
 if(s.kind==='rebus'){
 const puzzle=clues[ids[0]%clues.length]
 const answer=puzzle?.answer||''
 return {level:puzzle?.level,takes:puzzle?.takes,labels:s.hint||s.stopped?puzzle?.labels:undefined,options:puzzle?.photos||[],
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
