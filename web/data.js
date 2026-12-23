// Every number and name in the game. Formulas live in economy.js.

// name, drink, seconds per brew, dollars per cup, first price, price growth
const stations = [
  ["Drip Machine", "Black Coffee", 2, 1, 4, 1.12],
  ["French Press", "Press Coffee", 3, 5, 90, 1.14],
  ["Pour-over Bar", "Pour-over", 4, 30, 1800, 1.14],
  ["Moka Pot", "Moka", 3, 115, 42e3, 1.15],
  ["Cold Brew Tower", "Cold Brew", 6, 1150, 1.1e6, 1.15],
  ["Little Breville", "Espresso", 3, 4200, 32e6, 1.15],
  ["Grand Breville", "Flat White", 4, 33e3, 1e9, 1.15],
  ["Matcha Station", "Matcha", 8, 390e3, 35e9, 1.15],
  ["Siphon Lab", "Siphon", 6, 1.8e6, 1.4e12, 1.15],
  ["Copper Roaster", "House Roast", 12, 21e6, 60e12, 1.15],
];
const drinkColors = [
  "#b9693e", "#9c6bb4", "#5496b6", "#c04f3f", "#4f7fb5",
  "#8a4641", "#ecab67", "#7ab459", "#e0708f", "#d9973a",
];
const milestones = [10, 25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];

// One recipe per station. Each triples its drink.
const recipes = [
  ["Cinnamon dust", "Black Coffee"],
  ["Brown sugar", "Press Coffee"],
  ["Rose water", "Pour-over"],
  ["Orange zest", "Moka"],
  ["Hand-cut ice", "Cold Brew"],
  ["Sea salt cream", "Espresso"],
  ["Oat milk", "Flat White"],
  ["Ceremonial whisk", "Matcha"],
  ["Cherry blossom", "Siphon"],
  ["Smoked maple", "House Roast"],
];
// Each renovation changes the cart you can see. All sales ×1.15.
const improvements = [
  ["Sidewalk sign", 40],
  ["White canopy", 400],
  ["Double counter", 3500],
  ["Herb planters", 24e3],
  ["Printed menu", 160e3],
  ["Stone cladding", 1.1e6],
  ["Twin grinders", 8e6],
  ["String lights", 55e6],
  ["Queue rails", 380e6],
  ["Street poster", 2.6e9],
  ["Flower baskets", 18e9],
  ["Festival bunting", 90e9],
];
const staffCosts = [2500, 150e3, 20e6, 2.5e9];
const rankCosts = [90e6, 700e6, 6e9, 45e9, 300e9];
const collectorCost = 6000;
const openCost = 400e9;
const fittings = [
  ["Bakery case", 4e12],
  ["Single-origin bean wall", 40e12],
  ["Hanging gardens", 500e12],
  ["Copper espresso bar", 8e15],
  ["Signature syrup shelf", 150e15],
  ["Golden Origin marquee", 4e18],
];
const canopy = [
  "#fffbee", "#ff927f", "#93cfb4", "#97a8ee", "#e695b9", "#ffce65",
];

// Moving to a new town is the prestige loop.
const places = [
  ["Origin Plaza", "Where the little cart began.", 1],
  ["Harbor Pier", "Gulls, sailboats and salty flat whites.", 2],
  ["Blossom Hill", "Petals in every cup, a mountain out back.", 4],
  ["Snowglow Village", "Warm mugs under the northern lights.", 8],
  ["Moon Base Mocha", "Low gravity. Very high foam.", 16],
];

// id, name, description per level, levels, first cost, cost growth
const perks = [
  ["blend", "House blend", "All sales ×1.5", 10, 1, 2],
  ["tips", "Mochi on the till", "Payments collect themselves from the start", 1, 1, 1],
  ["fingers", "Magic fingers", "Tapping earns twice as much", 5, 1, 2.2],
  ["hand", "Steady hand", "Wider green zone when you pour", 3, 2, 2],
  ["seed", "Family recipe", "Start each town with more machines", 4, 2, 2.5],
  ["blue", "Blueprints", "Keep three more renovations when you move", 4, 3, 2],
  ["rush", "Extra shot", "Coffee Rush lasts 8 seconds longer", 4, 3, 2],
  ["luck", "Lucky beans", "Golden beans drift by more often", 4, 3, 2],
  ["barter", "Bulk order", "Machines cost 8% less", 4, 4, 2.2],
  ["night", "Night shift", "Earn 50% more while away", 4, 4, 2],
  ["word", "Good word", "Order rewards doubled", 3, 5, 2.4],
  ["mile", "Muscle memory", "Machine milestones give ×2.2 instead of ×2", 1, 20, 1],
];

// Dream Points buy furniture. Each piece adds 5% to all sales.
const furniture = [
  ["Plant", 1, "A monstera named Steve"],
  ["Lamp", 1, "For reading recipes at 2 am"],
  ["Cat bed", 2, "Mochi moves in at once"],
  ["Star mobile", 2, "Five hand-folded stars"],
  ["Record player", 3, "Only plays rainy-day jazz"],
  ["Fairy lights", 3, "Twinkle, slightly out of time"],
  ["Bean bag", 4, "Not that kind of bean"],
  ["Fish tank", 5, "Two goldfish: Latte and Lungo"],
  ["Arcade cabinet", 6, "High score: MOCHI"],
  ["Big poster", 6, "World map of coffee farms"],
  ["Telescope", 8, "Pointed at the Moon, for now"],
  ["Disco ball", 10, "Because you earned it"],
];
// name, cost, apron, apron light, cap, cap light
const aprons = [
  ["Fern", 0, "#407c68", "#9cd877"],
  ["Berry", 2, "#a83f5f", "#ff9ab0"],
  ["Denim", 3, "#3f5f9c", "#96bdf5"],
  ["Lavender", 4, "#7457b0", "#cdb2ff"],
  ["Honey", 5, "#bd7a1f", "#ffd76a"],
  ["Midnight", 7, "#2e2f55", "#7f86d6"],
  ["Gold", 12, "#c78d1c", "#fff0a0"],
];
// name, cost, coat, light, shade
const cats = [
  ["Marmalade", 0, "#ffcb76", "#fff4d8", "#935039"],
  ["Shadow", 3, "#4b4458", "#6d6480", "#2c2637"],
  ["Snowball", 3, "#fdf6ec", "#ffffff", "#cfc2c4"],
  ["Matcha", 6, "#a9cf7c", "#e8f8c8", "#5e8d4c"],
  ["Cosmic", 9, "#8f6be0", "#e3c8ff", "#4a3591"],
];

// name, hair, hair light, skin, shirt, shirt light, accessory, favourite, town, stories
const regulars = [
  ["June", "#6e3833", "#b46345", "#ffc691", "#e76054", "#ffd682", "flowers", 0, 0,
    ["First customer ever. Left a drawing of your cart on a napkin.", "She’s writing a novel. You’re in chapter three.", "The novel is out. The dedication just says “for the coffee.”"]],
  ["Teo", "#302739", "#63425a", "#db9167", "#409fa0", "#89ded0", "beanie", 1, 0,
    ["Skates here. Has never once spilled.", "Taught Mochi to sit on the board.", "Opened a skate school. Lesson one is balance, lesson two is espresso."]],
  ["Marlow", "#ab562c", "#f79b49", "#ffe0aa", "#725baf", "#cbb5ff", "shades", 5, 0,
    ["Very mysterious. Tips in exact change.", "Not a spy. Said so without being asked.", "Okay, a spy. Retired now, for the pastries."]],
  ["Amara", "#472538", "#883d3d", "#a86144", "#518659", "#b5dd78", "bun", 2, 0,
    ["Runs the flower stall on the corner.", "Your herb planters were her idea, really.", "Named a dahlia after you."]],
  ["Finn", "#343448", "#635571", "#ffc79b", "#4480ae", "#8acbeb", "cap", 3, 0,
    ["Delivers mail. Reads the postcards.", "Your moka pot times his whole route.", "Wrote you a postcard. Delivered it himself."]],
  ["Odette", "#7f4131", "#c5884e", "#edac78", "#e89239", "#ffe597", "sunhat", 7, 0,
    ["On holiday since 1998.", "Has tried every café in the city. Ranks them loudly.", "You’re number one. She had the sign made."]],
  ["Baz", "#2b2b38", "#4d4d63", "#c98a5e", "#d9534f", "#ff9b8f", "phones", 4, 0,
    ["Makes beats from café sounds.", "Sampled your steam wand. It slaps.", "The lo-fi you’re hearing? That’s Baz."]],
  ["Nana Pru", "#b9b3c4", "#ece8f2", "#f4c6a3", "#a34f7c", "#eba6c8", "bun", 0, 0,
    ["“Just a small one, dear.” Orders a large.", "Knitted Mochi a scarf. Mochi ate it.", "Knitted another. Mochi wears it on Sundays."]],
  ["Wren", "#a83f5f", "#ee7f98", "#ffdcc0", "#3f7a72", "#8fd8c6", "beret", 6, 0,
    ["Paints the plaza every single day.", "In every painting your cart is a bit bigger.", "Gallery show! Sold out. Except the ones of Mochi."]],
  ["Captain Io", "#e6e1d4", "#ffffff", "#d99a6c", "#2f4f86", "#f2f2f2", "sailor", 1, 1,
    ["Boat’s called Second Breakfast.", "Navigates by smell. You’re north.", "Renamed the boat after your cart."]],
  ["Marina", "#1f5a66", "#48a3a8", "#f0b78c", "#f08a5d", "#ffd3a8", "flowers", 4, 1,
    ["Swims before sunrise, then cold brew.", "Found your lost spoon on the seabed.", "Definitely a regular human, she says, dripping."]],
  ["Gus", "#9a5a2c", "#d08b4c", "#f2b98f", "#f2c230", "#fff0a0", "beanie", 3, 1,
    ["Lighthouse keeper. Works nights, obviously.", "Blinks the light twice when coffee’s ready.", "The whole harbor sets its clocks by you."]],
  ["Hana", "#2c2338", "#5b4a72", "#ffd9b8", "#d95878", "#ffc2d0", "bun", 8, 2,
    ["Tends the oldest cherry tree on the hill.", "The tree likes the coffee grounds.", "It bloomed twice this year. She blames you."]],
  ["Kitsu", "#d9742c", "#ffb05e", "#fff0dc", "#f4f0ea", "#ffffff", "fox", 7, 2,
    ["Pays with leaves. The leaves are gold.", "Mochi bows when they arrive.", "Left a tail hair for luck. It glows."]],
  ["Old Sora", "#d8d5de", "#ffffff", "#eeb98d", "#5d6d8f", "#a8b9da", "sunhat", 2, 2,
    ["Climbs the mountain weekly. For the view of you.", "Says patience is just slow pouring.", "Brought you a stone from the summit."]],
  ["Freya", "#e0b050", "#ffe08a", "#ffe0cc", "#4f86b8", "#c5e6fa", "beanie", 6, 3,
    ["Ice sculptor. Needs warm hands.", "Carved Mochi life-size. Then twelve feet tall.", "The village voted: the statue stays all year."]],
  ["Bjorn", "#7a3b24", "#b3603a", "#f0b48c", "#8a4038", "#d98a78", "phones", 9, 3,
    ["Avalanche dog trainer. The dog orders first.", "The dog has a loyalty card.", "Card full. Best day of the dog’s life."]],
  ["Lumi", "#7fc4d8", "#d6f6ff", "#eaf4ff", "#8a7ad8", "#d6ccff", "crown", 8, 3,
    ["Only comes when the sky is green.", "Leaves frost in the shape of stars.", "The aurora waved. You waved back."]],
  ["Cmdr. Vega", "#33303e", "#5b566c", "#b87850", "#e8e8f0", "#ffffff", "helmet", 5, 4,
    ["384,400 km commute. Worth it.", "Filed a mission report: “crema excellent.”", "Planted a flag. It has your logo on it."]],
  ["Zib", "#5fae6a", "#a8f0a0", "#9be08a", "#5a4fa8", "#a99cff", "alien", 7, 4,
    ["Sipped with the forehead. We don’t ask.", "Traded a small star for a matcha.", "Their planet has declared Coffee a colour."]],
  ["B-34N", "#8c96a8", "#c8d2e0", "#d4dbe6", "#e0803c", "#ffc890", "robot", 9, 4,
    ["CAFFEINE HAS NO EFFECT. ONE MORE PLEASE.", "HAS LEARNED FOAM ART. IT IS ALL SQUARES.", "ERROR: FEELING DETECTED. DIAGNOSIS: HOME."]],
];
const heartVisits = [1, 5, 15, 40, 100];

const orderNames = [
  "Picnic pair", "Book club", "Studio crew", "Garden party", "Night market",
  "Yoga class", "Chess finals", "Film set", "Wedding brunch", "Moonlight gala",
];

const lattes = [
  ["Heart", ["..............", "...##....##...", "..####..####..", ".############.", ".############.", ".############.", "..##########..", "...########...", "....######....", ".....####.....", "......##......", ".............."]],
  ["Tulip", ["......##......", ".....####.....", "...########...", "..####..####..", "..##......##..", "...########...", "..####..####..", "..##......##..", "...########...", "....######....", ".....####.....", "......##......"]],
  ["Rosetta", ["......##......", "....##..##....", "...#..##..#...", "..#..####..#..", ".#.##.##.##.#.", ".##..####..##.", ".#.##.##.##.#.", "..#..####..#..", "...##.##.##...", "....######....", "......##......", "......##......"]],
  ["Star", ["......##......", "......##......", ".....####.....", ".....####.....", "##############", ".############.", "...########...", "...########...", "..####..####..", "..###....###..", ".##........##.", ".............."]],
  ["Swan", ["...###........", "..##.##.......", ".....##....#..", "....##...###..", "...##..####.#.", "...##.####.##.", "...########.#.", "...##########.", "....########..", ".....######...", "..##########..", ".............."]],
  ["Mochi", ["..#........#..", "..##......##..", "..###....###..", "..##########..", ".############.", ".##..####..##.", ".##..####..##.", ".############.", ".#####..#####.", "..####..####..", "...########...", ".............."]],
];

// id, title, stat, target, Dream Points
const goals = [
  ["Warm-up", "Tap the cart 25 times", "taps", 25, 1],
  ["First pot", "Sell 50 cups", "cups", 50, 1],
  ["Nice wrist", "Pour one perfect latte", "perfect", 1, 1],
  ["Hello, regular", "Meet 3 regulars", "met", 3, 1],
  ["Rush hour", "Start a Coffee Rush", "rushes", 1, 1],
  ["Good boy", "Pet Mochi 10 times", "pets", 10, 1],
  ["Room service", "Complete 3 orders", "orders", 3, 1],
  ["Pay day", "Earn $10K", "life", 1e4, 1],
  ["Ten of a kind", "Get any machine to level 25", "best", 25, 1],
  ["Ooh, shiny", "Catch a golden bean", "goldens", 1, 1],
  ["Pastel town", "Finish 4 renovations", "reno", 4, 2],
  ["Drip, drip", "Sell 5K cups", "cups", 5e3, 1],
  ["Hot streak", "Pour 3 perfect lattes in a row", "bestStreak", 3, 2],
  ["Millionaire", "Earn $1M", "life", 1e6, 2],
  ["Rapid fire", "Tap 1,000 times", "taps", 1e3, 2],
  ["Local legend", "Meet 6 regulars", "met", 6, 2],
  ["Homebody", "Own 4 pieces of furniture", "items", 4, 1],
  ["Full bar", "Own 6 kinds of machine", "kinds", 6, 2],
  ["Rush addict", "Start 15 rushes", "rushes", 15, 2],
  ["Bean counter", "Catch 10 golden beans", "goldens", 10, 2],
  ["Triple digits", "Get any machine to level 100", "best", 100, 2],
  ["Catering", "Complete 20 orders", "orders", 20, 2],
  ["Tycoon", "Earn $1B", "life", 1e9, 2],
  ["Grand opening", "Open Origin Coffee", "opened", 1, 3],
  ["Heartwarmer", "Earn 25 hearts from regulars", "hearts", 25, 2],
  ["Latte artist", "Pour 50 perfect lattes", "perfect", 50, 2],
  ["Bon voyage", "Move to a new town", "trips", 1, 3],
  ["Ocean of coffee", "Sell 250K cups", "cups", 250e3, 2],
  ["Untouchable", "Pour 10 perfect lattes in a row", "bestStreak", 10, 3],
  ["Purr machine", "Pet Mochi 100 times", "pets", 100, 2],
  ["Trillionaire", "Earn $1T", "life", 1e12, 3],
  ["Whole menu", "Own all 10 machines", "kinds", 10, 3],
  ["Everybody knows you", "Meet 14 regulars", "met", 14, 3],
  ["Dream house", "Own every piece of furniture", "items", 12, 5],
  ["Midas", "Catch 50 golden beans", "goldens", 50, 3],
  ["World tour", "Visit all 5 towns", "towns", 5, 5],
  ["Family", "Earn 80 hearts from regulars", "hearts", 80, 5],
  ["Quadrillionaire", "Earn $1Qa", "life", 1e15, 4],
  ["Two fifty", "Get any machine to level 250", "best", 250, 4],
  ["Coffee is love", "Meet every regular", "met", 21, 6],
];
