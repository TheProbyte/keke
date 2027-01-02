// Every number and name in the game. Formulas live in economy.js.

// name, drink, seconds per brew, dollars per cup, first price, price growth
const stations = [
  ["Drip Machine", "Black Coffee", 12, 1, 40, 1.15],
  ["French Press", "Press Coffee", 10, 5, 320, 1.15],
  ["Pour-over Bar", "Pour-over", 8, 25, 4200, 1.15],
  ["Moka Pot", "Moka", 8, 160, 55e3, 1.15],
  ["Cold Brew Tower", "Cold Brew", 12, 1500, 700e3, 1.15],
  ["Little Breville", "Espresso", 6, 4800, 9.5e6, 1.15],
  ["La Marzocco", "Flat White", 8, 40e3, 120e6, 1.15],
  ["Matcha Station", "Matcha", 12, 380e3, 1.6e9, 1.15],
  ["Siphon Lab", "Siphon", 10, 2e6, 20e9, 1.15],
  ["Copper Roaster", "House Roast", 16, 20e6, 270e9, 1.15],
];
const drinkColors = [
  "#b9693e", "#9c6bb4", "#5496b6", "#c04f3f", "#4f7fb5",
  "#8a4641", "#ecab67", "#7ab459", "#e0708f", "#d9973a",
];
const milestones = [10, 25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];

// One recipe per station. Each doubles its drink.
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
// Keke's own kettle. Every step doubles what a tap earns.
const kettleNames = [
  ["Steel kettle", 0], ["Gooseneck kettle", 150], ["Copper kettle", 2400], ["Enamel kettle", 38e3],
  ["Temperature kettle", 600e3], ["Hammered kettle", 10e6], ["Golden kettle", 160e6], ["Moonstone kettle", 2.5e9],
];
// Holding a finger down brews by itself, this many times a second once it's up to
// speed. The last number is how many fingers count. Learned for good: it comes
// along to every town.
const holdSteps = [
  ["", 0, 1.5], ["Steady hand", 300, 2.5], ["Loose wrist", 12e3, 4], ["Long slow pour", 600e3, 5.5],
  ["Both hands", 40e6, 7, 2], ["Perfect rhythm", 3e9, 8.5, 2], ["Autopilot", 300e9, 10, 2],
];
// Each renovation changes the cart you can see. All sales +10%.
const improvements = [
  ["Flower planters", 1000],
  ["Flower garlands", 4800],
  ["Longer counter", 23e3],
  ["String lights", 110e3],
  ["Bean shelf", 530e3],
  ["Striped canopy", 2.5e6],
  ["Brass queue posts", 12e6],
  ["Hanging baskets", 59e6],
  ["Chalkboard menu", 280e6],
  ["Festival bunting", 1.4e9],
  ["Paper lanterns", 6.5e9],
  ["Golden marquee", 31e9],
];
// Staff add half of base sales each, canopy stars a quarter.
const staffCosts = [10e3, 1.3e6, 170e6, 30e9, 900e9];
const rankCosts = [130e6, 600e6, 2.8e9, 13e9, 60e9];
const openCost = 60e9;
const fittings = [
  ["Bakery case", 450e9],
  ["Single-origin bean wall", 2.1e12],
  ["Hanging gardens", 10.5e12],
  ["Copper espresso bar", 54e12],
  ["Signature syrup shelf", 270e12],
  ["Golden Origin sign", 1.35e15],
];
// Ten things that make the shop a place to stay. Each one shows, and adds 15%.
const comforts = [
  ["Cookie oven", 720e9, "Guests take a warm cookie"],
  ["Burrito grill", 3.6e12, "Breakfast burritos, all day"],
  ["Potted trees", 36e12, "Green in every corner"],
  ["Record corner", 480e12, "It plays while they wait"],
  ["Oak ceiling", 3.6e15, "Warm slats over the bar"],
  ["Reading nook", 12e15, "One good chair and a lamp"],
  ["Hill mural", 30e15, "Painted right on the counter"],
  ["Rattan lamps", 48e15, "Softer light, prettier shadows"],
  ["Long table", 72e15, "Room for everybody"],
  ["Neon cup", 102e15, "It glows in the window"],
];
// Then the stairs go up once more: a terrace on the roof, with the whole town around it.
// Every town has to have one before Keke moves on. Each piece shows, and adds a quarter.
const roofCost = 150e15;
const roofing = [
  ["Festoon lights", 180e15, "From post to post to post"],
  ["Flower boxes", 220e15, "All along the edge"],
  ["Shade sails", 270e15, "In this town’s colors"],
  ["Fire pit", 330e15, "For when it cools down"],
  ["Terrace trees", 400e15, "Somehow they got up the stairs"],
  ["Lounge corner", 490e15, "Deep cushions, no hurry"],
  ["Telescope", 600e15, "Have a good look around"],
  ["ORIGIN, in lights", 740e15, "You can see it from everywhere"],
];
// After the plaza every town has its own stripes
const townCloth = ["", "#5fa6cc", "#f3a0b6", "#c9454c", "#8d7be0", "#7fb4ee", "#ffb928", "#d9582f", "#ff84b4", "#3fae9e",
  "#4f8a5c", "#e08a3c", "#3f9aa8", "#f2b90f", "#c8413a", "#e0902c", "#ff7a1f", "#5a4fd0"];
const canopy = [
  "#fffbee", "#ff927f", "#93cfb4", "#97a8ee", "#e695b9", "#ffce65",
];

// Moving to a new town is the prestige loop.
const places = [
  ["Origin Plaza", "Where the little pop-up began.", 1],
  ["Harbor Pier", "Gulls, sailboats and salty flat whites.", 5],
  ["Blossom Hill", "Petals in every cup, a mountain out back.", 25],
  ["Snowglow Village", "Warm mugs under the northern lights.", 125],
  ["Moon Base Mocha", "Low gravity. Very high foam.", 625],
  ["Cloud Nine", "Left at the moon, then straight up.", 3125],
  ["Boing! Park", "Wall-to-wall trampolines. Socks required.", 15625],
  ["Mars", "Red dust, blue sunsets, strong coffee.", 78125],
  ["Rhinestone Ranch", "Pink barn, big hats, one very shiny ball.", 390625],
  ["Lulu Land", "Small dogs everywhere. Guess who’s the mayor.", 1953125],
  ["Yosemite", "Granite, giants and a bear who likes croissants.", 5 ** 10],
  ["Capybara Springs", "Warm water. Nobody is in a hurry.", 5 ** 11],
  ["Carmel-by-the-Sea", "White sand, crooked cypress, storybook roofs.", 5 ** 12],
  ["New York", "It never sleeps. Now you know why.", 5 ** 13],
  ["Downtown Fresno", "Old neon, warm nights, mountains out back.", 5 ** 14],
  ["Kissing Booth Gate", "One big wooden frame, and the trail begins.", 5 ** 15],
  ["The Sun", "Bring sunscreen. All of it.", 5 ** 16],
  ["Mid Space", "Nothing for light-years. Still a line.", 5 ** 17],
];

// ---- What makes every town its own. The drink it loves pays three times as much.
const townDrink = [-1, 4, 7, 3, 8, 6, 5, 9, 0, 2, 3, 7, 6, 0, 5, 2, 4, 6];
const townShort = ["Plaza", "Pier", "Hill", "Village", "Moon", "Cloud", "Boing", "Mars", "Ranch", "Lulu", "Yosemite", "Springs", "Carmel", "New York", "Fresno", "Gate", "Sun", "Space"];
// What happens there every few minutes: name, what people shout
const townEvents = [
  ["Market bells", "The bells! Everybody’s out!"],
  ["The ferry", "The ferry is in!"],
  ["Petal storm", "Petal storm!"],
  ["Northern lights", "Look up! Northern lights!"],
  ["Meteor shower", "Meteor shower!"],
  ["The sky whale", "Look! The whale!"],
  ["Glow hour", "Glow hour! Everybody jump!"],
  ["The supply rocket", "Rocket! Stand back!"],
  ["Line dance", "Line dance! Grab a hat!"],
  ["The zoomies", "ZOOMIES!"],
  ["The firefall", "The waterfall’s on fire!"],
  ["Soak hour", "Everybody in the water!"],
  ["Kite hour", "Wind’s up! Grab a kite!"],
  ["The parade", "A parade! A parade!"],
  ["Cruise night", "Here they come! Cruise night!"],
  ["Superbloom", "Look! It’s all in bloom!"],
  ["Solar flare", "Flare! Sunglasses on!"],
  ["The comet", "Comet! Make a wish!"],
];
// Local know-how: name, what it does, how much a level adds, tier. Ten levels each. A
// tier stays a secret until enough of the ones before it is bought.
const localTiers = [0, 8, 22, 40];
const locals = [
  [["Sidewalk chalk", "all", 0.03, 0], ["A smile for everyone", "taps", 0.06, 0], ["Warm cups", "d0", 0.15, 0],
    ["Bike rack", "all", 0.03, 1], ["Punch cards", "orders", 0.06, 1], ["Bell ringer", "event", 0.03, 1],
    ["Beans by the sack", "cheap", 0.01, 2], ["Sunday paper", "all", 0.04, 2],
    ["Word on the street", "all", 0.05, 3], ["Keys to the plaza", "taps", 0.1, 3]],
  [["Salt air", "all", 0.03, 0], ["Ice from the fish market", "d4", 0.15, 0], ["Sailor’s knots", "taps", 0.06, 0],
    ["Ferry timetable", "event", 0.03, 1], ["Deck chairs", "all", 0.03, 1], ["Order by flag", "orders", 0.06, 1],
    ["Wholesale by boat", "cheap", 0.01, 2], ["Lighthouse blend", "all", 0.04, 2],
    ["Captain’s table", "all", 0.05, 3], ["Tide in, tide out", "event", 0.04, 3]],
  [["Bamboo whisks", "d7", 0.15, 0], ["Paper lantern path", "all", 0.03, 0], ["Calm hands", "taps", 0.06, 0],
    ["Picnic blankets", "all", 0.03, 1], ["Petal counting", "event", 0.03, 1], ["Tea house manners", "orders", 0.06, 1],
    ["Terrace garden", "cheap", 0.01, 2], ["Mountain water", "all", 0.04, 2],
    ["Hundred-year cherry", "all", 0.05, 3], ["Slow mornings", "taps", 0.1, 3]],
  [["Fireside moka", "d3", 0.15, 0], ["Wool blankets", "all", 0.03, 0], ["Mittens with holes", "taps", 0.06, 0],
    ["Sled deliveries", "orders", 0.06, 1], ["Hot stones", "all", 0.03, 1], ["Stargazers’ club", "event", 0.03, 1],
    ["Pine workshop", "cheap", 0.01, 2], ["Candlelit windows", "all", 0.04, 2],
    ["Village choir", "all", 0.05, 3], ["Longest night", "event", 0.04, 3]],
  [["Bubble siphons", "d8", 0.15, 0], ["Low-gravity foam", "taps", 0.06, 0], ["Dome garden", "all", 0.03, 0],
    ["Meteor forecast", "event", 0.03, 1], ["Rover drive-through", "orders", 0.06, 1], ["Earthrise terrace", "all", 0.03, 1],
    ["Printed spare parts", "cheap", 0.01, 2], ["Solar roasting", "all", 0.04, 2],
    ["Zero-G cups", "taps", 0.1, 3], ["Coffee for the stars", "all", 0.05, 3]],
  [["Real cloud foam", "d6", 0.15, 0], ["Rope bridges", "all", 0.03, 0], ["Light as a feather", "taps", 0.06, 0],
    ["Whale watching", "event", 0.03, 1], ["Balloon deliveries", "orders", 0.06, 1], ["Soft landings", "all", 0.03, 1],
    ["Wind-powered grinders", "cheap", 0.01, 2], ["Rainwater espresso", "all", 0.04, 2],
    ["Head in the clouds", "taps", 0.1, 3], ["Ninth heaven", "all", 0.05, 3]],
  [["Double-bounce shots", "d5", 0.15, 0], ["Grippy socks", "taps", 0.06, 0], ["Spill-proof lids", "all", 0.03, 0],
    ["Lights off, glow on", "event", 0.03, 1], ["Birthday tables", "orders", 0.06, 1], ["Foam pit rescue", "all", 0.03, 1],
    ["Springs in bulk", "cheap", 0.01, 2], ["One more jump", "all", 0.04, 2],
    ["Triple flip", "taps", 0.1, 3], ["Bounce house blend", "all", 0.05, 3]],
  [["Lava roast", "d9", 0.15, 0], ["Dust covers", "all", 0.03, 0], ["Thick gloves", "taps", 0.06, 0],
    ["Rover route", "orders", 0.06, 1], ["Landing lights", "event", 0.03, 1], ["Blue sunset seats", "all", 0.03, 1],
    ["Ice from the pole", "cheap", 0.01, 2], ["Beans under glass", "all", 0.04, 2],
    ["Extra 39 minutes a day", "taps", 0.1, 3], ["First cup on Mars", "all", 0.05, 3]],
  [["Campfire coffee", "d0", 0.15, 0], ["Hat check", "all", 0.03, 0], ["Quick draw", "taps", 0.06, 0],
    ["Dance floor", "event", 0.03, 1], ["Saddlebag deliveries", "orders", 0.06, 1], ["Bedazzled cups", "all", 0.03, 1],
    ["Friends with a tractor", "cheap", 0.01, 2], ["Hay bale lounge", "all", 0.04, 2],
    ["All that glitters", "all", 0.05, 3], ["One more song", "event", 0.04, 3]],
  [["Paw-over bar", "d2", 0.15, 0], ["Water bowls", "all", 0.03, 0], ["Ear scratches", "taps", 0.06, 0],
    ["Fetch and carry", "orders", 0.06, 1], ["Squeaky floor", "event", 0.03, 1], ["Sunny spots", "all", 0.03, 1],
    ["Buried supplies", "cheap", 0.01, 2], ["Laps for everyone", "all", 0.04, 2],
    ["The mayor approves", "all", 0.05, 3], ["Belly up", "taps", 0.1, 3]],
  [["Camp stove moka", "d3", 0.15, 0], ["Trail maps", "all", 0.03, 0], ["Chalked hands", "taps", 0.06, 0],
    ["Bear-proof boxes", "all", 0.03, 1], ["Orders by mule", "orders", 0.06, 1], ["Sunset lookout", "event", 0.03, 1],
    ["Meltwater kettle", "cheap", 0.01, 2], ["Under the giants", "all", 0.04, 2],
    ["Top of the dome", "all", 0.05, 3], ["Free climbers", "taps", 0.1, 3]],
  [["Yuzu matcha", "d7", 0.15, 0], ["Warm towels", "all", 0.03, 0], ["No rush at all", "taps", 0.06, 0],
    ["Floating trays", "orders", 0.06, 1], ["Oranges for hats", "all", 0.03, 1], ["Longer soaks", "event", 0.03, 1],
    ["Heat from below", "cheap", 0.01, 2], ["Everybody’s friend", "all", 0.04, 2],
    ["Total calm", "all", 0.05, 3], ["Pruney fingers", "taps", 0.1, 3]],
  [["Sea foam flat white", "d6", 0.15, 0], ["Driftwood stools", "all", 0.03, 0], ["Sandy toes", "taps", 0.06, 0],
    ["Dogs welcome", "all", 0.03, 1], ["Picnic baskets", "orders", 0.06, 1], ["More kites", "event", 0.03, 1],
    ["Gallery leftovers", "cheap", 0.01, 2], ["Fairy tale roof", "all", 0.04, 2],
    ["The lone cypress", "all", 0.05, 3], ["Golden hour", "event", 0.04, 3]],
  [["Regular coffee", "d0", 0.15, 0], ["Corner spot", "all", 0.03, 0], ["New York minute", "taps", 0.06, 0],
    ["Whole office orders", "orders", 0.06, 1], ["Pigeon patrol", "all", 0.03, 1], ["Extra confetti", "event", 0.03, 1],
    ["A guy who knows a guy", "cheap", 0.01, 2], ["Express train", "all", 0.04, 2],
    ["Name in lights", "all", 0.05, 3], ["Never sleeps", "taps", 0.1, 3]],
  [["Tower espresso", "d5", 0.15, 0], ["Shade and misters", "all", 0.03, 0], ["Hot hands", "taps", 0.06, 0],
    ["Orchard boxes", "orders", 0.06, 1], ["Parking for classics", "event", 0.03, 1], ["Neon repair kit", "all", 0.03, 1],
    ["Straight from the farm", "cheap", 0.01, 2], ["Art hop", "all", 0.04, 2],
    ["Water tower view", "all", 0.05, 3], ["Encore at midnight", "event", 0.04, 3]],
  [["Trailhead pour-over", "d2", 0.15, 0], ["Good boots", "all", 0.03, 0], ["A kiss for luck", "taps", 0.06, 0],
    ["Backpack orders", "orders", 0.06, 1], ["Wildflower seeds", "event", 0.03, 1], ["Shady oak", "all", 0.03, 1],
    ["Reclaimed wood", "cheap", 0.01, 2], ["River at the bottom", "all", 0.04, 2],
    ["Names in the frame", "all", 0.05, 3], ["One more kiss", "taps", 0.1, 3]],
  [["Ice in everything", "d4", 0.15, 0], ["SPF one million", "all", 0.03, 0], ["Oven mitts", "taps", 0.06, 0],
    ["Flare warnings", "event", 0.03, 1], ["Orders at light speed", "orders", 0.06, 1], ["Very big umbrella", "all", 0.03, 1],
    ["Free heating", "cheap", 0.01, 2], ["Sun tea", "all", 0.04, 2],
    ["Eight minutes to Earth", "taps", 0.1, 3], ["Center of everything", "all", 0.05, 3]],
  [["Floating siphon", "d8", 0.15, 0], ["Magnet cups", "all", 0.03, 0], ["No up, no down", "taps", 0.06, 0],
    ["Signal to everyone", "orders", 0.06, 1], ["Comet calendar", "event", 0.03, 1], ["Very quiet hours", "all", 0.03, 1],
    ["Drifting parts", "cheap", 0.01, 2], ["Starlight roast", "all", 0.04, 2],
    ["First contact", "all", 0.05, 3], ["Slingshot", "taps", 0.1, 3]],
];
const localCosts = [[600, 1800, 5e3], [1e6, 3e6, 9e6], [3e10, 1e11], [2e14, 6e14]],
  localGrowth = [2.8, 3.1, 3.1, 2.4];
// Marks a town leaves on your name for good
const medalNames = ["Shop open", "Shop finished", "Local expert", "Any machine at level 150"];

// ---- Parties. Somebody asks for coffee, there are three things to get ready, and then
// it's on. Five times each, and every one is bigger. host, name, how they ask, what they
// say afterwards, and the three things: what kind, and for "drink" which one.
const parties = [
  [0, "Porch concert", "I’m playing on the porch Friday! I’ll do the songs. Can you do the coffee?", "They clapped louder for the lattes. I’m okay with it.", [["cups"], ["drink", 6], ["perfect"]]],
  [6, "Finish line 5K", "I’m hosting a run. I’m also winning it. Have cups at the end.", "New personal best. For the coffee, too.", [["drink", 0], ["taps"], ["orders"]]],
  [2, "Potluck", "I told everybody you’d bring something. You will, won’t you?", "Every cup was gone before my casserole was. That’s my girl.", [["cups"], ["orders"], ["treats"]]],
  [1, "Church picnic", "Blankets, sunshine and two hundred thirsty people. What could go wrong?", "Best attended picnic in years. I’d like to think it was the sermon.", [["cups"], ["drink", 5], ["goldens"]]],
  [48, "Movie night", "KEKE! Movie night! I picked the movie! You bring the coffee! It’s going to be HUGE!", "The movie? Ten out of ten. The coffee? ELEVEN.", [["drink", 5], ["treats"], ["rushes"]]],
  [50, "Worship night", "We’ve got a worship night coming up. The band runs on espresso.", "Nobody missed the bridge. First time ever. It was the coffee.", [["drink", 1], ["perfect"], ["cups"]]],
  [51, "Youth camp", "So. Thirty teenagers, one weekend, no sleep. Help.", "All thirty made it home. So did both my flip-flops.", [["cups"], ["treats"], ["pets"]]],
  [49, "Staff breakfast", "Northpointe’s having a staff breakfast. I’d hire you back just for this.", "Shortest meeting we’ve ever had. You’re promoted. Honorary.", [["orders"], ["cups"], ["drink", 1]]],
  [46, "Girls’ night", "It’s just a few of us. Okay, it’s twelve of us.", "We laughed till midnight. You should’ve stayed!", [["drink", 4], ["treats"], ["perfect"]]],
  [47, "The black dinner", "Black tablecloths. Black plates. Black coffee. You get it.", "It was dark. It was perfect.", [["drink", 0], ["rushes"], ["perfect"]]],
  [25, "Vinyl night", "One turntable, forty records, no skipping. Bring something slow.", "Somebody cried during side B. In a good way.", [["drink", 9], ["cups"], ["goldens"]]],
  [45, "Craft 1979 open house", "We’re opening the doors at Craft 1979. Real tools, real wood. Real coffee?", "Folks came for the workbench and stayed for the cup. Thank you.", [["drink", 9], ["orders"], ["taps"]]],
];
const partyMost = 5;
// What each kind of job is called, and how much of it there is in each of the five rounds.
// Cups and treats go by how much is made in this many seconds.
const partySeconds = [900, 2700, 7200, 18000, 43200];
// name on the card, amounts, and how it reads after a number
const partyJobs = {
  cups: ["Sell cups", null, "cups"], drink: ["Sell"], treats: ["Bake treats", null, "treats"],
  orders: ["Fill big orders", [2, 4, 8, 14, 22], "big orders"], perfect: ["Pour good cups", [4, 10, 20, 35, 60], "good pours"], rushes: ["Start rushes", [2, 4, 8, 14, 22], "rushes"],
  goldens: ["Catch golden beans", [2, 4, 8, 14, 22], "golden beans"], pets: ["Pet Lulu", [5, 10, 20, 35, 60], "pets for Lulu"], taps: ["Tap or hold", [400, 1000, 2500, 5000, 9000], "taps"],
};
const partyStars = [2, 3, 5, 8, 12];
const plannerRanks = [[0, "First-time host"], [5, "Party helper"], [12, "Party planner"], [24, "Life of the party"], [40, "Talk of the town"], [60, "Legend"]];

// ---- Signature drinks. Every cup of a drink ever sold makes it better, in every town.
const drinkMost = 100;
const drinkUnit = 150;
const drinkMedals = [[10, "Bronze", "#c98350", 3], [25, "Silver", "#b9c4cc", 5], [50, "Gold", "#f2bd3a", 10], [100, "Diamond", "#8fe0f4", 20]];

// ---- The van. name, minutes, how many things come back, trips before it's offered
const vanTrips = [["Quick errand", 10, 1, 0], ["Day out", 60, 2, 2], ["Road trip", 240, 4, 6], ["Long weekend", 600, 7, 12]];
// What it brings home, five from each town: name, what it does, how much a level adds, how
// rare. More of the same make it better, up to level 5.
const rarities = [["Common", 60, "#8a6f5a"], ["Uncommon", 25, "#4f8a4a"], ["Rare", 11, "#3f78b8"], ["Legendary", 4, "#c07a12"]];
const finds = [
  ["Tram ticket", "taps", 0.04, 0], ["Lucky penny", "golden", 0.12, 0], ["Chess knight", "orders", 0.12, 1], ["Old plaza key", "away", 0.1, 2], ["The very first cup", "all", 0.08, 3],
  ["Sea glass", "all", 0.02, 0], ["Tiny anchor", "orders", 0.08, 0], ["Captain’s cap", "event", 0.06, 1], ["Message in a bottle", "beans", 0.03, 2], ["Pink pearl", "all", 0.08, 3],
  ["Pressed blossom", "all", 0.02, 0], ["Paper crane", "taps", 0.04, 0], ["Tea bowl", "d7", 0.15, 1], ["Wind chime", "event", 0.08, 2], ["Golden koi", "golden", 0.25, 3],
  ["Wool mitten", "all", 0.02, 0], ["Sleigh bell", "orders", 0.08, 0], ["Snow globe", "taps", 0.06, 1], ["Cuckoo clock", "away", 0.1, 2], ["Aurora in a jar", "event", 0.15, 3],
  ["Moon rock", "all", 0.02, 0], ["Space pen", "taps", 0.04, 0], ["Little rover", "cheap", 0.01, 1], ["Lost satellite", "golden", 0.2, 2], ["Bottled star", "beans", 0.06, 3],
  ["Long white feather", "taps", 0.04, 0], ["Runaway kite", "all", 0.02, 0], ["Weather vane", "event", 0.08, 1], ["Cloud in a cup", "d6", 0.2, 2], ["End of the rainbow", "all", 0.08, 3],
  // One from every stop on the road
  ["Golden acorn", "taps", 0.05, 2], ["Movie ticket", "event", 0.1, 2], ["Heart-shaped pearl", "all", 0.03, 2], ["Waving cat", "golden", 0.18, 2],
  ["Gold record", "away", 0.08, 2], ["Jar of sunshine", "all", 0.03, 2], ["Moon’s spare nightcap", "away", 0.08, 2], ["Golden to-go cup", "all", 0.05, 3],
  // The towns past Cloud Nine, five each again
  ["Lost sock", "all", 0.02, 0], ["Super bouncy ball", "taps", 0.04, 0], ["Foam cube", "away", 0.06, 1], ["Glow stick", "event", 0.08, 2], ["Gold wristband", "taps", 0.12, 3],
  ["Red pebble", "all", 0.02, 0], ["Freeze-dried latte", "orders", 0.08, 0], ["Rover wheel", "cheap", 0.01, 1], ["Tiny flag", "golden", 0.2, 2], ["Somebody’s antenna", "beans", 0.06, 3],
  ["Bandana", "all", 0.02, 0], ["Loose rhinestone", "golden", 0.12, 0], ["Lucky horseshoe", "golden", 0.18, 1], ["Belt buckle", "orders", 0.16, 2], ["Mirror ball", "event", 0.15, 3],
  ["Chewed slipper", "taps", 0.04, 0], ["Squeaky toy", "all", 0.02, 0], ["Good bone", "d2", 0.15, 1], ["Best in show", "away", 0.1, 2], ["Key to the city", "all", 0.08, 3],
  ["Pine cone", "all", 0.02, 0], ["Bear bell", "event", 0.05, 0], ["Carabiner", "taps", 0.06, 1], ["Chip of granite", "cheap", 0.01, 2], ["Ranger’s hat", "all", 0.08, 3],
  ["Floating orange", "all", 0.02, 0], ["Wooden bucket", "orders", 0.08, 0], ["Rubber capybara", "taps", 0.06, 1], ["Hot stone", "away", 0.1, 2], ["Golden yuzu", "golden", 0.25, 3],
  ["Sand dollar", "golden", 0.1, 0], ["Sea glass", "all", 0.02, 0], ["Tiny watercolor", "event", 0.08, 1], ["Crooked door knob", "orders", 0.16, 2], ["Otter’s best rock", "beans", 0.06, 3],
  ["Subway token", "taps", 0.04, 0], ["Pizza slice", "all", 0.02, 0], ["Taxi light", "orders", 0.12, 1], ["Playbill", "event", 0.1, 2], ["Little green lady", "all", 0.08, 3],
  ["Box of raisins", "all", 0.02, 0], ["Valley peach", "taps", 0.04, 0], ["Hood ornament", "event", 0.08, 1], ["Neon letter", "golden", 0.2, 2], ["Key to the water tower", "away", 0.12, 3],
  ["Poppy", "all", 0.02, 0], ["Walking stick", "taps", 0.04, 0], ["Trail marker", "orders", 0.12, 1], ["Initials in wood", "d2", 0.2, 2], ["Lipstick kiss", "all", 0.08, 3],
  ["Melted ice cube", "d4", 0.1, 0], ["Cool sunglasses", "taps", 0.04, 0], ["Empty sunscreen", "all", 0.03, 1], ["Sunspot", "away", 0.1, 2], ["Piece of corona", "beans", 0.06, 3],
  ["Floating spoon", "taps", 0.04, 0], ["Space dust", "all", 0.02, 0], ["Satellite dish", "orders", 0.12, 1], ["Wish from a comet", "golden", 0.2, 2], ["Pocket galaxy", "all", 0.1, 3],
];
// How many can stand on the shelf, once this many different ones are found
const shelfRoom = [0, 0, 4, 10, 18];

// ---- The bakery next door. It makes treats of its own, which buy more bakes and better
// tools, and it stays when you move. Name, treats a second, first price.
const bakes = [
  ["Cookies", 0.2, 10],
  ["Muffins", 1, 120],
  ["Croissants", 5, 1500],
  ["Cinnamon rolls", 26, 20e3],
  ["Macarons", 130, 270e3],
  ["Fruit tarts", 700, 6e6],
  ["Pies", 3600, 180e6],
  ["Celebration cakes", 19e3, 5e9],
];
const bakeGrowth = 1.19,
  bakeMost = 100;
const bakeSteps = [10, 25, 50, 75];
// Name, price, whether it helps the oven or your own two hands, and how much
const bakeTools = [
  ["Marble counter", 250, "tap", 3],
  ["Bigger oven", 3e3, "all", 2],
  ["Stand mixer", 90e3, "all", 2],
  ["Copper cutters", 900e3, "tap", 4],
  ["Stone oven", 40e6, "all", 2],
  ["Cooling racks", 2e9, "all", 2],
  ["Early shift", 90e9, "all", 2],
  ["Wedding orders", 4e12, "all", 3],
  ["Golden rolling pin", 60e12, "tap", 10],
  ["A second kitchen", 900e12, "all", 3],
];

// What Golden Beans buy. id, name, description per level, levels, first cost, cost
// growth, shelf. The shelves open one after another as more is bought.
const shelves = [["Perks", 0], ["Drinks", 15], ["Team", 28], ["Extras", 40], ["Legends", 75]];
const perks = [
  ["blend", "House blend", "All sales ×1.5", 10, 1, 2, 0],
  ["tips", "Tip jar", "Guests tip: all sales +25%", 1, 1, 1, 0],
  ["fingers", "Magic fingers", "Taps and holding earn +60%", 5, 1, 2.2, 0],
  ["hand", "Steady hand", "Wider green zone when you pour", 3, 2, 2, 0],
  ["seed", "Family recipe", "Start each town with more machines", 4, 2, 2.5, 0],
  ["blue", "Blueprints", "Keep three more renovations when you move", 4, 3, 2, 0],
  ["rush", "Extra shot", "Coffee Rush lasts 8 seconds longer", 4, 3, 2, 0],
  ["luck", "Lucky beans", "Golden beans drift by more often", 4, 3, 2, 0],
  ["barter", "Bulk order", "Machines cost 8% less", 4, 4, 2.2, 0],
  ["night", "Night shift", "Earn 25% more of your sales while away", 4, 4, 2, 0],
  ["word", "Good word", "Order rewards doubled", 3, 5, 2.4, 0],
  ["mile", "Muscle memory", "Machine level bonuses give ×2.2 instead of ×2", 1, 20, 1, 0],
  // One for every machine
  ["drink0", "The perfect black coffee", "Black Coffee pays +50%", 20, 20, 1.3, 1],
  ["drink1", "The perfect press", "Press Coffee pays +50%", 20, 25, 1.3, 1],
  ["drink2", "The perfect pour-over", "Pour-over pays +50%", 20, 32, 1.3, 1],
  ["drink3", "The perfect moka", "Moka pays +50%", 20, 40, 1.3, 1],
  ["drink4", "The perfect cold brew", "Cold Brew pays +50%", 20, 50, 1.3, 1],
  ["drink5", "The perfect espresso", "Espresso pays +50%", 20, 65, 1.3, 1],
  ["drink6", "The perfect flat white", "Flat White pays +50%", 20, 80, 1.3, 1],
  ["drink7", "The perfect matcha", "Matcha pays +50%", 20, 100, 1.3, 1],
  ["drink8", "The perfect siphon", "Siphon pays +50%", 20, 130, 1.3, 1],
  ["drink9", "The perfect house roast", "House Roast pays +50%", 20, 160, 1.3, 1],
  // What everybody at Origin gets better at
  ["hunter", "Hunter’s paintbrush", "Every renovation adds 1% more", 5, 40, 2, 2],
  ["destiny", "Destiny’s order book", "Big orders ask for 6% fewer cups", 6, 45, 1.9, 2],
  ["brady", "Brady’s heavy lifting", "Family recipe machines start 5 levels higher", 5, 60, 2.1, 2],
  ["mikayla", "Mikayla’s warm welcome", "Friends help out 8 seconds longer", 6, 50, 1.9, 2],
  ["gabby", "Gabby’s latte class", "A good pour lasts 5 seconds longer", 6, 50, 1.9, 2],
  ["kade", "Kade’s extra shift", "Kade’s shifts add 10% more", 6, 70, 1.9, 2],
  ["lulu", "Lulu’s good nose", "Lulu digs up 50% more coins", 8, 40, 1.8, 2],
  // Everything else that makes the days nicer
  ["friends", "Old friends", "Every heart adds 0.5% more", 6, 120, 2.1, 3],
  ["cozy", "Cozy home", "Everything at home adds 1% more", 6, 140, 2.1, 3],
  ["proud", "Trophy shelf", "Every goal adds 0.5% more", 6, 160, 2.1, 3],
  ["shine", "Golden hour", "Golden beans pay 30 more seconds of sales", 8, 90, 1.8, 3],
  ["pages", "Recipe book", "Keep two more recipes when you move", 5, 80, 1.8, 3],
  ["crew", "Loyal crew", "Keep one more barista when you move", 5, 150, 2.2, 3],
  ["spout", "Keke’s own kettle", "Start each town one kettle further", 7, 60, 1.9, 3],
  ["wind", "Second wind", "Coffee Rush pays another ×0.25", 6, 110, 2, 3],
  // These never run out
  ["fame", "World famous", "All sales +25%", 999, 250, 1.3, 4],
  ["touch", "Golden touch", "Taps and holding earn +10%", 999, 200, 1.25, 4],
  ["harvest", "Bean harvest", "Moving brings 5% more beans", 999, 300, 1.4, 4],
];

// Dream Points buy furniture. Each piece adds 5% to all sales.
const furniture = [
  ["Sunflower lamp", 1, "Warm light and a lot of petals. Tap it"],
  ["Black futon", 1, "Finally, somewhere to sit"],
  ["Pink van print", 2, "The big one, over the couch"],
  ["Surf bus picture", 2, "Three boards, one road trip"],
  ["Mushroom shelf", 2, "Three little ones, in a row"],
  ["Beetle on a shelf", 3, "Parked here since forever"],
  ["Yellow road-tripper", 3, "Luggage on the roof, ready to go"],
  ["Plushie line-up", 4, "Avocado, unicorn, chick and friends"],
  ["Pillow pile", 4, "More pillows than couch"],
  ["Traffic light", 5, "Goes with everything. Tap it"],
  ["Neon lips", 5, "Mwah. Tap to switch off"],
  ["Amy on vinyl", 5, "The best voice in the room"],
  ["Iron mushroom", 3, "Dark, spotty and lovely"],
  ["Sparkly cowboy hat", 4, "Lives on top of the lamp"],
  ["Blue dresser", 5, "With a diffuser that smells of home"],
  ["Trinket shelf", 4, "Every one has a story"],
  ["Desk corner", 6, "A speaker, and a clock that’s right"],
  ["The two of you", 1, "In the frame it always hung in"],
];
const homeyThings = ["Fresh sheets", "A new candle", "Clean windows", "Flowers on the table", "A softer rug", "Polaroids on the fridge", "Two new mugs", "A blanket for Lulu"];
// How many pieces the apartment holds. They are drawn and priced in flat.js.
const flatCount = 21;
// name, cost, apron, apron light, cap, cap light
const aprons = [
  ["Fern", 0, "#407c68", "#9cd877"],
  ["Berry", 2, "#a83f5f", "#ff9ab0"],
  ["Denim", 3, "#3f5f9c", "#96bdf5"],
  ["Lavender", 4, "#7457b0", "#cdb2ff"],
  ["Honey", 5, "#bd7a1f", "#ffd76a"],
  ["Midnight", 7, "#2e2f55", "#7f86d6"],
  ["Gold", 12, "#c78d1c", "#fff0a0"],
  ["Origin cream", 0, "#ecdcbb", "#5f7a4c"],
];
// name, cost, wool, trim. Lulu herself is always cream.
const sweaters = [
  ["No sweater", 0, "", ""],
  ["Charcoal", 3, "#4b4458", "#ffcb76"],
  ["Snowy", 3, "#c4dcf0", "#e2504a"],
  ["Matcha", 6, "#8fbf66", "#f0fbd8"],
  ["Cosmic", 9, "#8f6be0", "#ffe08a"],
];

// name, hair, hair light, skin, shirt, shirt light, accessory, favourite, town, stories
const regulars = [
  // The first nine are Keke's own people. cast.js knows the rest of how they look.
  ["Meghan", "#7a4a2c", "#a86f45", "#ffd0aa", "#fbf5ea", "#cf8f6a", "", 6, 0,
    ["Hunter’s wife. Gets a wave from behind the counter.", "Says the coffee tastes better when Hunter makes it.", "Hunter says it’s the same coffee."]],
  ["Shane", "#6b4a38", "#8a6550", "#f4be95", "#4d5f7d", "#c9d6e6", "", 5, 0,
    ["The pastor. Orders shots of espresso. Only shots.", "Asked if the shots come in a bigger cup.", "They do now."]],
  ["Darla", "#e5c27c", "#f8e2ac", "#ffd6b8", "#d95878", "#ffe3ea", "", 0, 0,
    ["Keke’s mom.", "Tells everyone in line that’s her daughter.", "Your number one fan. Always was."]],
  ["Kade", "#dfb35c", "#f7da8c", "#ffd0aa", "#3f5a6e", "#f1e4c8", "", 2, 0,
    ["Keke’s husband. Here for the coffee, mostly.", "Always finds a reason to stop by.", "Still thinks the barista is cute."]],
  ["Rylie", "#e9c77a", "#fff0b4", "#ffdcc0", "#8fb8c9", "#f4fbff", "", 4, 0,
    ["Keke’s friend. Stays to chat.", "“Just one more minute,” an hour ago.", "Has a spot at the counter that’s just hers."]],
  ["Sarah", "#2a2129", "#574452", "#a86a44", "#e89239", "#fff0c9", "", 7, 0,
    ["Always in a good mood by the first sip.", "Knows the whole menu by heart.", "The line feels shorter when she’s in it."]],
  ["Nana", "#b9b4b4", "#eceaea", "#f7cfb2", "#eef1f8", "#3d4a78", "", 0, 0,
    ["Keke’s grandma. First in line, every time.", "Jogged here. Wasn’t even breathing hard.", "Challenged Lulu to a race. Won."]],
  ["Kelly", "#ecc873", "#fff0b8", "#ffd0aa", "#2f9a94", "#d6f4ee", "", 7, 0,
    ["Kade’s mom, and Keke’s mother-in-law.", "Has already worked out. Twice.", "Bought the whole stand a round of water."]],
  ["Jonathan", "#3a2a26", "#6b4a3c", "#ffdcc4", "#3f6fb0", "#6f9bd6", "", 5, 0,
    ["An old friend of Keke’s. Says hey.", "Comes straight from a shift, in blue scrubs.", "Hey."]],
  ["Captain Io", "#e6e1d4", "#ffffff", "#d99a6c", "#2f4f86", "#f2f2f2", "sailor", 1, -1,
    ["Boat’s called Second Breakfast.", "Navigates by smell. You’re north.", "Renamed the boat after your cart."]],
  ["Marina", "#1f5a66", "#48a3a8", "#f0b78c", "#f08a5d", "#ffd3a8", "flowers", 4, -1,
    ["Swims before sunrise, then cold brew.", "Found your lost spoon on the seabed.", "Definitely a regular human, she says, dripping."]],
  ["Gus", "#9a5a2c", "#d08b4c", "#f2b98f", "#f2c230", "#fff0a0", "beanie", 3, -1,
    ["Lighthouse keeper. Works nights, obviously.", "Blinks the light twice when coffee’s ready.", "The whole harbor sets its clocks by you."]],
  ["Hana", "#2c2338", "#5b4a72", "#ffd9b8", "#d95878", "#ffc2d0", "bun", 8, -1,
    ["Tends the oldest cherry tree on the hill.", "The tree likes the coffee grounds.", "It bloomed twice this year. She blames you."]],
  ["Kitsu", "#d9742c", "#ffb05e", "#fff0dc", "#f4f0ea", "#ffffff", "fox", 7, -1,
    ["Pays with leaves. The leaves are gold.", "Lulu bows when they arrive.", "Left a tail hair for luck. It glows."]],
  ["Old Sora", "#d8d5de", "#ffffff", "#eeb98d", "#5d6d8f", "#a8b9da", "sunhat", 2, -1,
    ["Climbs the mountain weekly. For the view of you.", "Says patience is just slow pouring.", "Brought you a stone from the summit."]],
  ["Freya", "#e0b050", "#ffe08a", "#ffe0cc", "#4f86b8", "#c5e6fa", "beanie", 6, -1,
    ["Ice sculptor. Needs warm hands.", "Carved Lulu life-size. Then twelve feet tall.", "The village voted: the statue stays all year."]],
  ["Bjorn", "#7a3b24", "#b3603a", "#f0b48c", "#8a4038", "#d98a78", "phones", 9, -1,
    ["Avalanche dog trainer. The dog orders first.", "The dog has a loyalty card.", "Card full. Best day of the dog’s life."]],
  ["Lumi", "#7fc4d8", "#d6f6ff", "#eaf4ff", "#8a7ad8", "#d6ccff", "crown", 8, -1,
    ["Only comes when the sky is green.", "Leaves frost in the shape of stars.", "The aurora waved. You waved back."]],
  ["Cmdr. Vega", "#33303e", "#5b566c", "#b87850", "#e8e8f0", "#ffffff", "helmet", 5, -1,
    ["384,400 km commute. Worth it.", "Filed a mission report: “crema excellent.”", "Planted a flag. It has your logo on it."]],
  ["Zib", "#5fae6a", "#a8f0a0", "#9be08a", "#5a4fa8", "#a99cff", "alien", 7, -1,
    ["Sipped with the forehead. We don’t ask.", "Traded a small star for a matcha.", "Their planet has declared Coffee a colour."]],
  ["B-34N", "#8c96a8", "#c8d2e0", "#d4dbe6", "#e0803c", "#ffc890", "robot", 9, -1,
    ["CAFFEINE HAS NO EFFECT. ONE MORE PLEASE.", "HAS LEARNED FOAM ART. IT IS ALL SQUARES.", "ERROR: FEELING DETECTED. DIAGNOSIS: HOME."]],
  // More of Keke's own people. New ones go at the end, so saves keep their hearts.
  ["Annie", "#a5a2a6", "#dcdade", "#ffd6bd", "#7f8fc4", "#f0e4f4", "", 0, 0,
    ["Darla’s sister. Takes her time, and it’s worth the wait.", "Brought a cookie for everybody in line.", "Remembers every kind thing you ever did."]],
  ["Kyler", "#6b442c", "#94623f", "#ffcfa8", "#6f8f5a", "#e6eed4", "", 3, 1,
    ["Kade’s brother. The jokes are free.", "Has a pun ready for every machine.", "You laughed once. He’s never let it go."]],
  ["Hannah", "#b98f58", "#e0bd84", "#ffd8bd", "#c9705a", "#ffe6d2", "", 6, 1,
    ["Kyler’s wife. Has heard all the jokes.", "Laughs anyway. Don’t tell him.", "Told one of her own. It was better."]],
  ["Kya", "#b08a58", "#dcb884", "#ffd4b4", "#e0567a", "#ffd9e4", "", 4, 1,
    ["Kade’s little sister. Not impressed. Yet.", "Rolled her eyes, then ordered another.", "Said it was “fine”. That’s five stars."]],
  ["Kailyn", "#5f3a28", "#8f5c3e", "#ffd0b0", "#c08a3a", "#f4e3bd", "", 8, 0,
    ["Kade’s big sister. Knew this place before it was cool.", "Made you a playlist. It’s all vinyl crackle.", "Says your foam has a real point of view."]],
  ["Eric", "#4a3428", "#74543f", "#f4c39c", "#a8413c", "#2f2a38", "onward", 9, 0,
    ["Kailyn’s husband. Always has a camera.", "Says your steam has great light.", "Your stand is the poster for his next film."]],
  ["Terry", "#5f5b60", "#a5a2a6", "#f2bd96", "#7a3f3a", "#e8c9a0", "", 0, 0,
    ["Keke’s dad. One regular leg, one bionic one.", "Beat Nana in a race. Asked her not to tell anyone.", "Tapped the cup and said “that’s my girl.”"]],
  ["Ben", "#5a3b28", "#87603f", "#ffd2ae", "#4f7f4a", "#8fc27a", "", 9, 0,
    ["A pastor, and tall enough to read the menu from the back.", "Never without the green puffer jacket. Even in July.", "Prayed for the espresso machine. It’s been fine since."]],
  ["Preston", "#7d5230", "#a87748", "#ffd2ae", "#b5654a", "#f0dcb4", "", 4, 1,
    ["Hunter’s little brother. Same mullet, browner.", "Made you a mixtape. An actual tape.", "Says his band is playing here Friday. There is no band yet."]],
  ["Gail", "#6a432c", "#9a6a48", "#ffd6b8", "#7fa88f", "#f3ead2", "", 6, 2,
    ["Keke’s cousin, somewhere along the family tree.", "Needs to stand on her toes to see the pastries.", "Small order, small person, big hug."]],
  ["Aunt Poopsie", "#d8b878", "#f3dfae", "#ffd3b4", "#a8688f", "#f3dcea", "", 0, 2,
    ["Keke’s aunt, and everybody’s grandma.", "Has a tissue, a mint and an opinion for you.", "Kept your first paper cup. It’s on her shelf."]],
  ["Carl", "#9c989c", "#cbc8cc", "#f6c4a2", "#55728c", "#dfe6ea", "", 9, 2,
    ["Aunt Poopsie’s husband. Brought his own beer.", "Sits, sips, nods. That’s a five-star review.", "Tried the coffee once. Said it was “no beer”."]],
  ["Ashley", "#e6c478", "#fbe8b2", "#ffd6b8", "#c23f41", "#fff6ea", "", 5, 3,
    ["Aunt Poopsie’s daughter. A mom on a mission.", "It’s always Christmas sweater season.", "Drank one while it was still hot. A miracle."]],
  ["Chris", "#26202a", "#4b4350", "#b57f55", "#4a7f86", "#f2e6cf", "", 3, 3,
    ["Ashley’s husband. Carries all the bags.", "Knows exactly where both kids are. Usually.", "Fixed the wobbly table without a word."]],
  ["Joe", "#6a4a36", "#8f6a50", "#f8c8a6", "#5d6f52", "#d9dfc6", "", 2, 3,
    ["Keke’s.. brother?", "Taste-tests everything. For safety.", "Told the whole line you’ve always been this good."]],
  ["Morgan", "#dcbc76", "#f4e0a8", "#fbd3b8", "#4d5160", "#e9e9ee", "", 1, 3,
    ["Joe’s wife. Firm handshake, firm order.", "The line goes a little quiet.", "Nodded at you once. People still talk about it."]],
  ["Tomas", "#241e24", "#4a4048", "#d8a478", "#7a4b3a", "#e8cf9f", "", 9, 4,
    ["A friend from church. The hair does what it wants.", "Holds the door for the whole line.", "Brought tacos. Best day the stand ever had."]],
  ["Kate", "#a9794c", "#d3a672", "#ffdcc6", "#8fa6c4", "#f6efe0", "", 7, 4,
    ["Tomas’s wife. Orders for both of them.", "Has never once spilled. Not even close.", "Always finds you after church to say hi."]],
  ["Hannah C.", "#d9702c", "#f7a65a", "#ffd9c2", "#5a4f86", "#f0c75e", "", 8, 4,
    ["Arrives like a parade.", "Ordered, danced, forgot what she ordered.", "Named a dance after your cold foam."]],
  ["Joe C.", "#2b2226", "#53454a", "#d2a07a", "#3b3a48", "#e2574f", "", 2, 4,
    ["Hannah C.’s husband. Drums on everything.", "The counter has never had better rhythm.", "Wrote a beat called “Double Shot”."]],
  ["Amber", "#6b452e", "#9a6c4a", "#ffd6b8", "#c98a4a", "#fbeed2", "", 4, 2,
    ["Gail’s big sister. Taller, just barely.", "Reaches the top shelf for Gail. On tiptoe.", "They have the same laugh. It’s contagious."]],
  ["Cindy B.", "#7a5238", "#a87a58", "#ffd8c0", "#6f8fa8", "#f7f1e6", "", 6, 4,
    ["Doesn’t come often. The tip jar remembers every time.", "Paid for the whole line and left quietly.", "Says good things should be tipped."]],
  ["Papa", "#e3dfdb", "#ffffff", "#f8c6aa", "#a9c0ec", "#f7f9ff", "", 0, 0,
    ["Keke’s grandpa. Kind eyes, and never in a hurry.", "Always has a pen in his pocket, just in case.", "The whole line feels calmer when he’s in it."]],
  ["Jaime", "#a09ca2", "#d6d3d8", "#fbd0b2", "#4f8a86", "#f2e6c8", "", 6, 0,
    ["Terry’s wife. A teacher, and you can tell.", "Gave your latte art a gold star.", "Graded the menu. A-plus."]],
  ["Steve", "#5a3a26", "#8a5e40", "#f6c7a2", "#2fc0d2", "#8fe6ee", "", 9, 0,
    ["From Craft 1979. Doesn’t get out here often.", "Knocked on the counter and called it “solid work”.", "Says you make a cup the way things used to be made."]],
  ["Ashley G.", "#b8935a", "#dcbc84", "#ffd6ba", "#8fae9b", "#f3efe2", "", 4, 0,
    ["Small order, small person, no fuss.", "Her ponytail gets to the counter a second after she does.", "Slipped a thank-you note under the cup."]],
  ["Ieon", "#231f28", "#4a4350", "#e8b48c", "#2c2a33", "#4a4753", "", 1, 0,
    ["Wears black. Drinks it, too.", "Asked for something darker than his shirt.", "Owns a second shirt. It’s also black."]],
  ["AJ", "#6e452b", "#9a6a46", "#f4c096", "#9c3140", "#ffd9a0", "", 5, 0,
    ["Teaches the grown-ups at church. Loudly.", "Has seen every movie. Will tell Keke which ones are good.", "Gave your foam two thumbs up and a standing ovation."]],
  ["Andrew", "#26212a", "#4d4652", "#edbd98", "#5f7ea3", "#e8eef6", "", 1, 0,
    ["Manager at Northpointe. Used to be Keke’s boss.", "Ducks under the canopy. Every single time.", "Tried to give you a performance review. All fives."]],
  ["Kyle", "#7a5436", "#a87d58", "#ffd0ae", "#6b7f92", "#eef1f4", "", 0, 0,
    ["Leads worship on Sundays. A friend of Keke’s.", "Never takes the earpiece out. The coffee says hi.", "Counted you in. “One, two, espresso, four.”"]],
  ["Collin", "#6b4a2e", "#94704c", "#f8c8a2", "#6f7d4c", "#4a5636", "", 4, 0,
    ["The high school pastor. Flip-flops in any weather.", "You didn’t see him come in. It’s the camo.", "Brought thirty teenagers. Tipped for thirty, too."]],
];
// Made-up guests from before Keke's own people filled every town. They don't come by
// any more, but the hearts they gave still count.
const retired = (id) => regulars[id][8] < 0;
const heartVisits = [1, 5, 15, 40, 100];

// id, title, stat, target, Dream Points
const goals = [
  ["Warm-up", "Tap the cart 50 times", "taps", 50, 1],
  ["First pot", "Sell 100 cups", "cups", 100, 1],
  ["Nice wrist", "Pour one perfect latte", "perfect", 1, 1],
  ["Hello, regular", "Meet 3 regulars", "met", 3, 1],
  ["Rush hour", "Start a Coffee Rush", "rushes", 1, 1],
  ["Good dog", "Pet Lulu 10 times", "pets", 10, 1],
  ["Room service", "Fill 3 big orders", "orders", 3, 1],
  ["Pay day", "Earn $5,000", "life", 5e3, 1],
  ["Ten of a kind", "Get any machine to level 25", "best", 25, 1],
  ["Ooh, shiny", "Catch a golden bean", "goldens", 1, 1],
  ["Pastel town", "Finish 4 renovations", "reno", 4, 2],
  ["Drip, drip", "Sell 2,500 cups", "cups", 2500, 1],
  ["Hot streak", "Pour 3 good lattes in a row", "bestStreak", 3, 2],
  ["Millionaire", "Earn $1M", "life", 1e6, 2],
  ["Rapid fire", "Tap 1,000 times", "taps", 1e3, 2],
  ["Local legend", "Meet 6 regulars", "met", 6, 2],
  ["Homebody", "Own 4 pieces of furniture", "items", 4, 1],
  ["Full bar", "Own 6 kinds of machine", "kinds", 6, 2],
  ["Rush addict", "Start 15 rushes", "rushes", 15, 2],
  ["Bean counter", "Catch 10 golden beans", "goldens", 10, 2],
  ["Triple digits", "Get any machine to level 100", "best", 100, 2],
  ["Catering", "Fill 20 big orders", "orders", 20, 2],
  ["Tycoon", "Earn $1B", "life", 1e9, 2],
  ["Grand opening", "Open Origin Coffee", "opened", 1, 3],
  ["Heartwarmer", "Earn 25 hearts from regulars", "hearts", 25, 2],
  ["Latte artist", "Pour 50 perfect lattes", "perfect", 50, 2],
  ["Bon voyage", "Move to a new town", "trips", 1, 3],
  ["Ocean of coffee", "Sell 100K cups", "cups", 100e3, 2],
  ["Untouchable", "Pour 6 good lattes in a row", "bestStreak", 6, 3],
  ["Belly rubs", "Pet Lulu 100 times", "pets", 100, 2],
  ["Trillionaire", "Earn $1T", "life", 1e12, 3],
  ["Whole menu", "Own all 10 machines", "kinds", 10, 3],
  ["Everybody knows you", "Meet 14 regulars", "met", 14, 3],
  ["Dream house", "Own every piece of furniture", "items", furniture.length, 5],
  ["Midas", "Catch 50 golden beans", "goldens", 50, 3],
  ["World tour", "Visit 5 towns", "towns", 5, 5],
  ["Family", "Earn 80 hearts from regulars", "hearts", 80, 5],
  ["Quadrillionaire", "Earn $1Qa", "life", 1e15, 4],
  ["Two fifty", "Get any machine to level 250", "best", 250, 4],
  ["Coffee is love", "Meet every regular", "met", regulars.filter((r) => r[8] >= 0).length, 6],
  ["Regular traveller", "Move 5 times", "trips", 5, 4],
  ["Bean collector", "Earn 500 Golden Beans", "beans", 500, 4],
  ["Good dog, great nose", "Dig with Lulu 15 times", "digs", 15, 3],
  ["Never forgets a cup", "Finish all 6 rounds of Who ordered what?", "whose", 6, 3],
  ["Quick study", "Buy 50 bean upgrades", "perks", 50, 4],
  ["Caterer to the stars", "Fill 100 big orders", "orders", 100, 4],
  ["Three fifty", "Get any machine to level 350", "best", 350, 5],
  ["Steady as she goes", "Pour 200 perfect lattes", "perfect", 200, 4],
  ["Bean whisperer", "Catch 200 golden beans", "goldens", 200, 4],
  ["Sextillionaire", "Earn $1Sx", "life", 1e21, 5],
  ["Rush hour hero", "Start 150 rushes", "rushes", 150, 4],
  ["River of coffee", "Sell 10M cups", "cups", 10e6, 4],
  ["Been everywhere twice", "Move 10 times", "trips", 10, 6],
  ["Everybody’s favorite", "Earn 130 hearts from regulars", "hearts", 130, 6],
  ["Bean baron", "Earn 10,000 Golden Beans", "beans", 10e3, 6],
  ["Best friends", "Pet Lulu 500 times", "pets", 500, 5],
  ["Overachiever", "Buy 150 bean upgrades", "perks", 150, 6],
  ["Octillionaire", "Earn $1Oc", "life", 1e27, 6],
  ["Five hundred", "Get any machine to level 500", "best", 500, 6],
  ["Moonlight pourer", "Pour 1,000 perfect lattes", "perfect", 1e3, 6],
  ["Always on the road", "Move 25 times", "trips", 25, 8],
  ["Bean royalty", "Earn 1M Golden Beans", "beans", 1e6, 8],
  ["Sky full of beans", "Catch 1,000 golden beans", "goldens", 1e3, 8],
  ["Living legend", "Buy 300 bean upgrades", "perks", 300, 10],
  ["You’re invited", "Get your first party ready", "parties", 1, 2],
  ["Guest list", "Get 10 parties ready", "parties", 10, 4],
  ["Party of the year", "Get 30 parties ready", "parties", 30, 6],
  ["Every last balloon", "Get all 60 parties ready", "parties", 60, 12],
  ["Signature", "Win a medal with a drink", "drinkMedals", 1, 3],
  ["House special", "Win 15 drink medals", "drinkMedals", 15, 6],
  ["Head in the clouds", "Visit 6 towns", "towns", 6, 6],
  ["First batch", "Sell 100M cups", "cups", 100e6, 6],
  ["On the road again", "Open 4 stops", "stops", 4, 8],
  ["Fully loaded", "Put all 12 things on the bus", "busParts", 12, 10],
  ["The long way home", "Reach Origin Street", "stops", 8, 12],
  ["Stamp collector", "Earn 80 stamps", "stamps", 80, 12],
  ["Off the map", "Open 15 stops", "stops", 15, 15],
  ["Boing!", "Visit 7 towns", "towns", 7, 7],
  ["Farther still", "Visit 8 towns", "towns", 8, 8],
  ["Top dog", "Visit 10 towns", "towns", 10, 15],
  ["Top floor", "Build a rooftop terrace", "roofs", 1, 5],
  ["State of mind", "Visit 14 towns", "towns", 14, 15],
  ["Too close to the sun", "Visit 17 towns", "towns", 17, 15],
  ["Every town there is", "Visit all 18 towns", "towns", 18, 20],
  ["Queen of the rooftops", "Finish 8 rooftop terraces", "roofsDone", 8, 20],
];

// Features arrive one at a time. id, when, icon, title, how it works
const features = [
  ["upgrade", () => stat("kinds") >= 1, "Upgrade", "Your first machine!", "It brews on its own, even while you rest. Level it up in Upgrade: level 10 and level 25 double what it earns."],
  ["pour", () => stat("best") >= 10, "cup", "Hold to pour", "Hold the button, then let go on the green. That boosts sales for 25 seconds. Pour again before it ends for an even bigger boost, up to ×4, but each cup is harder. Miss, and the boost is gone and the cup needs washing."],
  ["guests", () => met() >= 4, "Guests", "You have regulars", "Guests come back and grow fond of you. Every heart they earn adds 2% to all sales. Tap someone waiting in line to say hello: it counts as an extra visit. See them all in Guests."],
  ["goals", () => stat("kinds") >= 2, "Goals", "Goals", "Finish goals to earn purple Dream Points. Every goal also adds to all sales."],
  ["local", () => stat("kinds") >= 2 && (stat("cups") >= 120 || save.trips > 0), "note", "Local know-how", "The plaza has its own tricks. They’re in Upgrade, on their own page, and there are more than you can see. Every town has different ones."],
  ["trips", () => stat("kinds") >= 4 || save.trips > 0, "Travel", "The van", "Somebody will take the van out for you, even while you’re away, and bring back whatever they find. Put the best finds on the shelf: they help the shop. It’s all in Travel."],
  ["order", () => stat("kinds") >= 3, "order", "Big orders", "One guest at a time asks for a big batch. Their card sits at the top left and fills as you sell cups. When it’s full, tap it to get paid."],
  ["home", () => save.claimed.length >= 3 || save.items.length > 0, "Home", "Keke’s room", "Swipe sideways to go home and back. Spend Dream Points on things for her room, aprons and sweaters for Lulu. Each piece of furniture adds 5% to all sales."],
  ["rush", () => stat("kinds") >= 4, "bolt", "Coffee Rush", "Tapping and serving fill the rush bar. When it’s full, start a rush: all sales ×3 for 20 seconds."],
  ["golden", () => stat("kinds") >= 5, "bean", "Golden beans", "Every few minutes a golden bean floats by. Tap it for two minutes’ worth of sales. Now and then a special one turns up instead."],
  ["parties", () => stat("kinds") >= 5 && stat("orders") >= 3 && partyOffers().length >= 3, "party", "Parties", "Your guests throw parties, and they’d like your coffee there. Say yes to one in Guests, then get three things ready. There’s no deadline. Every party adds 3% to all sales for good, and the next one is bigger."],
  ["drinks", () => save.trips > 0, "medal", "Signature drinks", "Your drinks have a name by now. Every cup you’ve ever sold of a drink makes it worth more, and that comes along to every town. See how far each one is in Upgrade, under the medal."],
  ["bakery", () => stat("opened") >= 1 && (save.cafe >= 1 || save.trips > 0), "bakery", "The bakery", "There’s a second counter next door! Swipe left to see it. Brady, Mikayla and Gabby bake there day and night, and everything they learn adds to all sales, in every town."],
  ["travel", () => stat("opened") >= 1 || save.trips > 0, "Travel", "New towns", "Finish the shop here first; Travel shows what’s left. Then move to a new town and earn Golden Beans, which buy permanent perks. You start a fresh cart there, but everything grows faster."],
  ["roof", () => save.open === 1 && save.cafe >= fittings.length && save.decor >= comforts.length, "Upgrade", "One more floor", "There’s a ladder behind the bar, and nobody ever asked where it goes. Up there is a whole empty roof, with the best view in town. Build the terrace in Upgrade: every shop gets one before you move on."],
  ["road", () => (save.place === 5 && save.lv.every((lv) => lv > 0)) || (save.place !== 5 && save.towns.includes(5)), "bus", "A letter for Keke", "“This old bus has been in my barn for years. She runs, mostly. Take her wherever there’s coffee missing.” The keys are taped to the back. Tap the bus on the right to drive. The road has a till of its own, and nothing on it ever starts over: every stop you open stays yours and keeps earning."],
];
