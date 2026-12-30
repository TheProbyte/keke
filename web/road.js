// The Open Road: what comes after the last town. An old bus, eight stops and then as many
// more as anybody likes. Nothing here ever starts over: every stop stays and keeps
// earning, and the bus has a till of its own, so moving towns doesn't touch any of it.
// Rules and numbers only, no drawing, so the tests can play it headless. The scenery is
// in stops.js, the bus and everything on it in bus.js.

// name, what it's like, who does well there, its two machines and what they make, what can
// be put up there, what happens there now and then and what people shout, who lives there
const roadStops = [
  { name: "Toadstool Woods", line: "The mushrooms are taller than the bus.", likes: "calm",
    machines: [["Acorn Grinder", "Acorn latte"], ["Mushroom Percolator", "Forest roast"]],
    touches: ["Toadstool stools", "Firefly jars", "A log full of cups", "The little red house", "The old giant"],
    event: ["Firefly hour", "Here come the fireflies!"], folk: "moss" },
  { name: "Sunset Drive-In", line: "It’s always just before the movie.", likes: "funny",
    machines: [["Milkshake Mixer", "Road shake"], ["Soda Fountain", "Coffee float"]],
    touches: ["Potted cactuses", "Neon arrow", "Popcorn cart", "A pink convertible", "The big marquee"],
    event: ["Double feature", "The movie’s starting!"], folk: "roxie" },
  { name: "Coral Café", line: "Bring a towel. You won’t need it.", likes: "calm",
    machines: [["Bubble Brewer", "Bubble coffee"], ["Pearl Tea Maker", "Pearl tea"]],
    touches: ["Shell seats", "Sea fans", "Jellyfish lamps", "Treasure chest", "The sunken ship"],
    event: ["Whale song", "Listen! A whale!"], folk: "pip" },
  { name: "Lantern Night Market", line: "It rains, and nobody minds.", likes: "quick",
    machines: [["Wok Roaster", "Fire roast"], ["Sugar-Art Stand", "Sugar swirl"]],
    touches: ["Paper umbrellas", "Lucky cat", "Dumpling cart", "Rows of lanterns", "The paper dragon"],
    event: ["Lantern release", "Up they go!"], folk: "mei" },
  { name: "Vinyl Valley", line: "The hills have grooves.", likes: "funny",
    machines: [["Turntable Brewer", "Slow spin"], ["Amp Espresso", "Loud espresso"]],
    touches: ["Picnic blankets", "Crates of records", "Speaker stacks", "Mirror ball", "The big stage"],
    event: ["Encore", "One more song!"], folk: "dizzy" },
  { name: "Sunflower Sea", line: "Yellow, all the way to the sky.", likes: "warm",
    machines: [["Sun Kettle", "Sun tea"], ["Honey Press", "Honey latte"]],
    touches: ["Hay bales", "Beehives", "A flower arch", "Grandma’s swing", "The old windmill"],
    event: ["Golden hour", "Look at that light!"], folk: "bea" },
  { name: "Dreamland", line: "Keke fell asleep at the wheel. Lulu says it’s fine.", likes: "warm",
    machines: [["Pillow Steamer", "Cloud milk"], ["Dream Siphon", "Dream drip"]],
    touches: ["Cloud cushions", "Sheep to count", "A music box", "The biggest teddy", "Stairs to the moon"],
    event: ["Falling stars", "Make a wish!"], folk: "nod" },
  { name: "Origin Street", line: "Back where it began. The whole street, this time.", likes: "quick",
    machines: [["The First Drip, Reborn", "The first cup"], ["The Giant Roaster", "Origin roast"]],
    touches: ["Flower barrels", "Street lights", "Keke’s mural", "The fountain", "The golden arch"],
    event: ["Street parade", "It’s a parade!"], folk: "goldie" },
];
// What a machine costs and makes, counted in the seconds of sales you arrive with. So a stop
// is as long for somebody who has everything as for somebody who has just enough.
const roadCost = [20, 1500],
  roadGain = [0.01, 0.13],
  roadGrowth = [1.215, 1.235],
  touchCosts = [800, 6e3, 40e3, 250e3, 9e5],
  touchTimes = 1.7,
  // The next stop, in the same seconds
  stopCost = 6e6,
  roadMarks = [10, 25, 50, 75, 100];
// Things for the bus: name, what you'll see, at which stop it can first be found, its price there
const busParts = [
  ["Fresh paint", "Any color you like", 0, 150],
  ["Striped awning", "Shade for whoever’s first in line", 0, 20e3],
  ["Curtains", "She sewed them herself", 1, 300],
  ["Fairy lights", "All along the roof", 1, 40e3],
  ["Roof rack", "With far too many suitcases", 2, 2e3],
  ["Chalkboard", "Today: coffee", 2, 200e3],
  ["Flower boxes", "They like the wind", 3, 4e3],
  ["Surfboards", "Nobody surfs. Still", 4, 4e3],
  ["Lulu’s lookout", "A cushion on the roof, just for her", 5, 4e3],
  ["Record player", "It only skips on bumps", 5, 400e3],
  ["Sunroof garden", "Tomatoes, mostly", 6, 8e3],
  ["Golden hubcaps", "Hard to steer. Worth it", 7, 8e3],
];
const busTimes = 1.3;
// One tap is worth this many seconds of all sales on the road, on top of a dollar and a
// little for every level there is, so it grows from the first cup on.
const tapShare = 0.02;
let tapLevel = 0.35;
const busColors = [["Buttercup", "#f2b53c"], ["Sage", "#86a878"], ["Tomato", "#dd6250"], ["Seaside", "#5aa9b8"], ["Rose", "#e98fa4"], ["Lavender", "#9b86cf"], ["Peach", "#f4a06c"], ["Midnight", "#46538c"]];
// What people are good at
const knacks = { calm: "Calm", quick: "Quick", funny: "Funny", warm: "Warm", strong: "Hard-working" };
const knackOf = { 0: "warm", 1: "strong", 2: "warm", 3: "funny", 4: "calm", 5: "warm", 6: "quick", 7: "quick", 8: "funny", 21: "warm", 22: "strong", 23: "calm", 24: "quick", 25: "calm", 26: "funny", 27: "strong", 28: "calm", 29: "quick", 30: "warm", 31: "warm", 32: "calm", 33: "funny", 34: "strong", 35: "funny", 36: "strong", 37: "strong", 38: "quick", 39: "funny", 40: "quick", 41: "warm", 42: "calm", 43: "calm", 44: "warm", 45: "strong", 46: "quick", 47: "calm", 48: "funny", 49: "strong", 50: "calm", 51: "quick" };
const knackFor = (id) => knackOf[id] || "strong";

// ---- The stamp book. Three ways through it, and whoever fills one gets to the last page.
// id, name, what it does, stamps, what has to be there first, column and row on the map
const stampBook = [
  ["engine", "Tuned engine", "Road sales ×1.5", 2, [], 0, 0],
  ["thumbs", "Two thumbs up", "Tapping on the road ×2", 3, ["engine"], 0, 1],
  ["short", "Short cuts", "Machines on the road cost 15% less", 4, ["thumbs"], 0, 2],
  ["night", "Night driver", "The road earns 25% more while you’re away", 5, ["short"], 0, 3],
  ["open", "Open throttle", "Road sales ×2", 8, ["night"], 0, 4],
  ["tags", "Name tags", "Whoever’s in charge sells 50% more", 2, [], 1, 0],
  ["radio", "Local radio", "Things happen twice as often", 3, ["tags"], 1, 1],
  ["jackets", "Matching jackets", "The right person for a stop: ×3 instead of ×2", 4, ["radio"], 1, 2],
  ["stay", "Stay a while", "Things that happen last 15 seconds longer", 5, ["jackets"], 1, 3],
  ["all", "All together", "Everybody in charge adds 10% to every stop", 8, ["stay"], 1, 4],
  ["cards", "Postcards home", "Sales in town +25%", 2, [], 2, 0],
  ["globe", "Snow globes", "Every decoration ×1.8 instead of ×1.7", 3, ["cards"], 2, 1],
  ["trunk", "Bigger trunk", "Every part of the bus ×1.35 instead of ×1.3", 4, ["globe"], 2, 2],
  ["found", "Finders keepers", "What drifts by pays double", 5, ["trunk"], 2, 3],
  ["both", "Two places at once", "Sales in town +50%", 8, ["found"], 2, 4],
  ["long", "The long way round", "Road sales ×1.25, again and again", 10, ["open", "all", "both"], 1, 5],
];

// ---- Beyond Origin Street: a new place every time, from bits of all the others
const farFirst = ["Peppermint", "Marshmallow", "Moonlit", "Velvet", "Thunder", "Honeycomb", "Paper", "Copper", "Whispering", "Upside-Down", "Sugar", "Blueberry", "Sleepy", "Rainbow", "Caramel", "Feather"],
  farLast = ["Bay", "Hollow", "Crossing", "Flats", "Point", "Heights", "Springs", "Corner", "Canyon", "Harbor", "Meadows", "Junction", "Falls"];
// name, what it means, and what it does: taps, first machine, second machine, prices, whoever's in charge
const roadTwists = [
  ["Quick hands", "Tapping pays ×4", { taps: 4 }],
  ["Old favorites", "The first machine sells ×4", { a: 4 }],
  ["New tastes", "The second machine sells ×2", { b: 2 }],
  ["Bargain town", "Machines cost a third less", { cheap: 0.67 }],
  ["Good company", "Whoever’s in charge counts double", { boss: 2 }],
  ["Never a dull day", "Things happen all the time", { often: 3 }],
  ["Stamp collectors", "Three extra stamps", { stamps: 3 }],
];
const farWeather = ["clear", "rain", "snow", "petals", "fireflies", "stars"];
// The same number always gives the same place.
function farStop(n) {
  const dice = (k, most) => Math.floor((Math.abs(Math.sin(n * 127.1 + k * 311.7) * 43758.5453) % 1) * most),
    scenes = [0, 1, 2, 3, 4, 5, 6],
    look = scenes[(n * 3 + dice(1, 2)) % 7],
    a = dice(2, 8),
    b = (a + 1 + dice(3, 7)) % 8;
  return {
    name: farFirst[(n * 5 + dice(4, 3)) % farFirst.length] + " " + farLast[(n * 7 + dice(5, 2)) % farLast.length],
    line: "Not on any map.", likes: ["calm", "quick", "funny", "warm"][n % 4], look, hue: look === 6 ? (300 + dice(6, 5) * 30) % 360 : 40 + dice(6, 9) * 30, weather: farWeather[(n + dice(7, 2)) % 6], twist: roadTwists[(n * 3 + dice(8, 2)) % roadTwists.length],
    machines: [roadStops[a].machines[0], roadStops[b].machines[1]], arts: [a * 2, b * 2 + 1],
    touches: roadStops[look].touches, event: roadStops[look].event, folk: "", far: n,
  };
}

// ---- What is saved. stops[8] is the endless one you're at; the ones before it live on
// in "tail" as plain sales, and their stamps in "extra".
const freshStop = (u, m) => ({ u, m, lv: [0, 0], t: 0, boss: -1 });
const freshRoad = () => ({ open: 0, at: 0, cash: 0, all: 0, stops: [], tail: 0, extra: 0, bus: 0, paint: 0, book: {}, time: 0, ended: 0, events: 0, letter: 0 });
const roadMost = 1e300;
function mendRoad(old) {
  const r_ = freshRoad();
  if (!old || typeof old !== "object") return r_;
  const whole = (v, most = 1e9) => Math.min(most, Math.max(0, Math.floor(+v) || 0)),
    real = (v) => Math.min(roadMost, Math.max(0, +v || 0));
  for (const k of ["cash", "all", "tail", "time"]) r_[k] = real(old[k]);
  for (const k of ["extra", "ended", "events", "letter"]) r_[k] = whole(old[k]);
  r_.open = whole(old.open, 1e4);
  r_.bus = whole(old.bus, busParts.length);
  r_.paint = whole(old.paint, busColors.length - 1);
  for (const [id] of stampBook) if (old.book?.[id] > 0) r_.book[id] = whole(old.book[id], id === "long" ? 999 : 1);
  for (let i = 0; i < Math.min(9, r_.open); i++) {
    const s = old.stops?.[i] || {},
      stop = freshStop(real(s.u) || 1, real(s.m) || 1);
    stop.lv = [whole(s.lv?.[0]), whole(s.lv?.[1])];
    stop.t = whole(s.t, 5);
    // One person can't be in two places.
    if (Number.isInteger(s.boss) && regulars[s.boss] && !r_.stops.some((o) => o.boss === s.boss)) stop.boss = s.boss;
    r_.stops.push(stop);
  }
  r_.at = whole(old.at, Math.max(0, r_.stops.length - 1));
  return r_;
}

// ---- Sums
const roadOpen = () => unlocked("road");
const book = (id) => save.road.book[id] || 0;
// Which number a stop has on the road, counting the endless ones
const stopNumber = (i) => (i < 8 ? i : save.road.open - 1);
let farCache = null;
function stopOf(i = save.road.at) {
  if (i < 8) return roadStops[i];
  const n = stopNumber(i);
  return farCache?.far === n ? farCache : (farCache = farStop(n));
}
const twistOf = (i, what) => stopOf(i).twist?.[2][what] || 1;
const stopArts = (i) => stopOf(i).arts || [i * 2, i * 2 + 1];
const roadMult = () => (book("trunk") ? 1.35 : busTimes) ** save.road.bus * (book("engine") ? 1.5 : 1) * (book("open") ? 2 : 1) * 1.25 ** book("long") * (book("all") ? 1 + 0.1 * save.road.stops.filter((s) => s.boss >= 0).length : 1) * (save.road.ended ? 2 : 1);
// Whoever's in charge: better the fonder they are of you, better still in the right place
const rightPlace = (i, id) => id >= 0 && knackFor(id) === stopOf(i).likes;
function bossTimes(i, id = save.road.stops[i].boss) {
  if (id < 0) return 1;
  return (1.5 + heartsOf(id) * 0.1) * (book("tags") ? 1.5 : 1) * (rightPlace(i, id) ? (book("jackets") ? 3 : 2) : 1) * twistOf(i, "boss");
}
const touchWorth = () => (book("globe") ? 1.8 : touchTimes);
const roadStep = (lv) => 2 ** milestoneCount(lv);
// One machine, before what counts for the whole road
function roadBase(i, k, lv = save.road.stops[i].lv[k]) {
  const s = save.road.stops[i];
  return ((lv * roadGain[k] * roadStep(lv) * s.u) / s.m) * twistOf(i, k ? "b" : "a");
}
const stopShare = (i) => touchWorth() ** save.road.stops[i].t * bossTimes(i);
const stopBase = (i) => (roadBase(i, 0) + roadBase(i, 1)) * stopShare(i);
const stopRate = (i) => stopBase(i) * roadMult();
function roadRate() {
  let sum = save.road.tail;
  for (let i = 0; i < save.road.stops.length; i++) sum += stopBase(i);
  return Math.min(roadMost, sum * roadMult());
}
const roadBoost = (now = Date.now()) => (save.boosts.road?.until > now ? save.boosts.road.mult : 1);
const roadLevels = () => save.road.stops.reduce((n, s) => n + s.lv[0] + s.lv[1], 0);
const roadTap = () => Math.min(roadMost, (1 + roadLevels() * tapLevel + roadRate() * tapShare) * (book("thumbs") ? 2 : 1) * (save.road.stops.length ? twistOf(save.road.at, "taps") : 1) * roadBoost());
function gainRoad(n) {
  const r_ = save.road;
  n = Math.min(roadMost, Math.max(0, n) || 0);
  r_.cash = Math.min(roadMost, r_.cash + n);
  r_.all = Math.min(roadMost, r_.all + n);
}
// By the clock, like the bakery. Longer breaks count for half, as they do in town.
const roadAway = () => (0.5 + (book("night") ? 0.125 : 0));
function roadAlong(now = Date.now()) {
  const r_ = save.road,
    seconds = Math.max(0, now - (r_.time || now)) / 1000;
  r_.time = now;
  if (!seconds || !r_.stops.length) return 0;
  const n = roadRate() * seconds * (seconds > 90 ? roadAway() : roadBoost(now));
  gainRoad(n);
  return n;
}
// What the road does for whatever town you're in
const roadHelps = () => 1 + Math.min(8, save.road.open) * 0.1 + Math.max(0, save.road.open - 8) * 0.03 + (book("cards") ? 0.25 : 0) + (book("both") ? 0.5 : 0);

// ---- Prices
const roadPrice = (i, k, lv = save.road.stops[i].lv[k]) => Math.min(roadMost, Math.ceil(roadCost[k] * save.road.stops[i].u * roadGrowth[k] ** lv * (book("short") ? 0.85 : 1) * twistOf(i, "cheap")));
const machineSeen = (i, k) => !k || save.road.stops[i].lv[0] >= 10 || save.road.stops[i].lv[1] > 0;
const touchPrice = (i) => Math.min(roadMost, touchCosts[save.road.stops[i].t] * save.road.stops[i].u);
const busPrice = (n = save.road.bus) => Math.min(roadMost, busParts[n][3] * (save.road.stops[busParts[n][2]]?.u || Infinity));
const busReady = () => !!busParts[save.road.bus] && busParts[save.road.bus][2] < save.road.open;
const nextStopPrice = () => (save.road.open ? Math.min(roadMost * 0.5, stopCost * save.road.stops.at(-1).u) : 0);
// The road goes on once Origin Street has been celebrated.
const nextStopThere = () => save.road.open !== 8 || save.road.ended > 0;
const streetDone = () => save.road.open >= 8 && save.road.stops[7].t >= 5 && save.road.stops[7].lv.every((lv) => lv >= 50);
function openStop() {
  const r_ = save.road,
    cost = nextStopPrice();
  if (!nextStopThere() || r_.cash < cost) return false;
  const u = Math.max(1, roadRate() || 1);
  r_.cash -= cost;
  // An endless one makes room for the next, and keeps on selling.
  if (r_.open > 8) {
    r_.tail = Math.min(roadMost, r_.tail + stopBase(8));
    r_.extra += stampsAt(8);
    r_.stops.pop();
  }
  r_.open++;
  farCache = null;
  r_.stops.push(freshStop(u, roadMult()));
  r_.at = r_.stops.length - 1;
  if (r_.open === 1) r_.time = Date.now();
  return true;
}
function buyRoad(i, k) {
  const cost = roadPrice(i, k);
  if (!machineSeen(i, k) || save.road.cash < cost) return false;
  save.road.cash -= cost;
  save.road.stops[i].lv[k]++;
  return true;
}
function buyTouch(i) {
  if (save.road.stops[i].t >= 5 || save.road.cash < touchPrice(i)) return false;
  save.road.cash -= touchPrice(i);
  save.road.stops[i].t++;
  return true;
}
function buyPart() {
  if (!busReady() || save.road.cash < busPrice()) return false;
  save.road.cash -= busPrice();
  save.road.bus++;
  return true;
}
function putInCharge(i, id) {
  for (const s of save.road.stops) if (s.boss === id) s.boss = -1;
  save.road.stops[i].boss = id;
}

// ---- Stamps: one for getting there, one for everything put up, one for each big level
const marksOf = (lv) => roadMarks.filter((n) => lv >= n).length;
const stampsAt = (i) => {
  const s = save.road.stops[i];
  return 1 + s.t + marksOf(s.lv[0]) + marksOf(s.lv[1]) + (stopOf(i).twist?.[2].stamps || 0);
};
const stampPrice = (id) => {
  const b = stampBook.find((s) => s[0] === id);
  return b[3] + (id === "long" ? book("long") * 2 : 0);
};
const stampsMade = () => save.road.extra + save.road.stops.reduce((n, _, i) => n + stampsAt(i), 0);
const stampsSpent = () => stampBook.reduce((n, [id, , , cost]) => n + (id === "long" ? book(id) * cost + book(id) * (book(id) - 1) : book(id) * cost), 0);
const stampsLeft = () => Math.max(0, stampsMade() - stampsSpent());
// The last page needs only one of the three ways to be full.
const stampOpen = (id) => {
  const need = stampBook.find((s) => s[0] === id)[4];
  return !need.length || (id === "long" ? need.some((n) => book(n)) : need.every((n) => book(n)));
};
function buyStamp(id) {
  if (!stampOpen(id) || (id !== "long" && book(id)) || stampsLeft() < stampPrice(id)) return false;
  save.road.book[id] = book(id) + 1;
  return true;
}

// ---- The next thing worth buying at the stop in front of you:
// { kind: "machine" | "touch" | "bus" | "stop", k, cost }
function nextRoad(i = save.road.at) {
  const list = [],
    s = save.road.stops[i];
  if (!s) return { kind: "stop", cost: nextStopPrice() };
  const now = roadRate(),
    income = now + roadTap() * 3,
    m = roadMult(),
    here = stopBase(i) * m,
    push = (kind, cost, gain, k = 0) => list.push({ kind, k, cost, worth: cost / income + cost / Math.max(1e-9, gain) });
  for (const k of [0, 1]) {
    if (!machineSeen(i, k)) continue;
    // A level that doubles is worth walking towards.
    const lv = s.lv[k],
      up = nextMilestone(lv) || lv + 1,
      far = up - lv <= 12 ? up : lv + 1,
      gain = ((roadBase(i, k, far) - roadBase(i, k)) * stopShare(i) * m) / (far - lv);
    push("machine", roadPrice(i, k), gain, k);
  }
  if (s.t < 5 && s.lv[0]) push("touch", touchPrice(i), here * (touchWorth() - 1));
  if (busReady() && s.lv[0]) push("bus", busPrice(), now * (book("trunk") ? 0.35 : 0.3));
  list.sort((a, b) => a.worth - b.worth);
  const last = i === save.road.stops.length - 1;
  if (last && nextStopThere() && save.road.cash >= nextStopPrice()) return { kind: "stop", k: 0, cost: nextStopPrice() };
  return list[0];
}
