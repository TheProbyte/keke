// Save data and every formula. No drawing and no DOM in here, so
// tests/balance.js can run it headless.
const key = "origin.v3",
  oldKeys = ["origin.v2", "origin.v1"];
// Raise this when an update is big enough to tell everybody about it once.
const newsNow = 3;
function fresh() {
  return {
    v: 3,
    cash: 0,
    run: 0,
    life: 0,
    dp: 0,
    beans: 0,
    allBeans: 0,
    lv: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    kettle: 0,
    // How fast holding brews. See holdSteps.
    grip: 0,
    brew: 0,
    timers: Array(10).fill(0),
    recipes: [],
    shop: 0,
    staff: 0,
    rank: 0,
    open: 0,
    cafe: 0,
    // How many of the shop's comforts are in
    decor: 0,
    // Pieces of the terrace; open is 2 once there is one
    roof: 0,
    place: 0,
    towns: [0],
    trips: 0,
    // How much dearer this town is than the first; 0 for towns from before that
    climb: 0,
    // Beans such a town had already promised when that changed
    owed: 0,
    // Local know-how in this town, and the medals won in every town. See locals.js.
    local: {},
    medals: {},
    // The van: which trip, who drives and when it's back. What it brought, and which
    // of it stands on the shelf. See trips.js.
    trip: { kind: -1, until: 0, who: 0 },
    finds: {},
    shown: [],
    secrets: [],
    // Next door: treats in hand and ever made, levels, tools, and when it last counted
    bakery: { n: 0, all: 0, lv: bakes.map(() => 0), tools: 0, at: 0 },
    // The bus and every stop on its way. See road.js.
    road: freshRoad(),
    perks: {},
    stock: {},
    jar: 0,
    time: Date.now(),
    meter: 0,
    boosts: {},
    streak: 0,
    // When a spilt cup is clean again.
    spilt: 0,
    order: { n: 0, goal: 25, got: 0 },
    visits: {},
    items: [],
    // The apartment: moved in or not, and what is in it. See flat.js.
    moved: 0,
    flat: [],
    // Mini games: when the next cookies can go in, and the day of the last fetch prize
    oven: 0,
    fetched: 0,
    // How often the finished apartment was made a little homier still
    homey: 0,
    // When the tip jar in Who ordered what counts again, and the day Lulu last dug up a Dream Point
    tray: 0,
    dug: 0,
    tipped: 0,
    santa: 0,
    wear: [0],
    apron: 0,
    coats: [0],
    coat: 0,
    claimed: [],
    stats: {},
    daily: { day: "", n: 0 },
    // Which day was last announced, and whether its one gift was taken.
    today: { day: "", done: 0 },
    // The last bunch of flowers: which day it came and which kind. See cosy.js.
    flowers: { day: 0, kind: 0 },
    // The party being got ready: which, how big, and its three jobs as [kind, from, how many, drink].
    // And how many of each were held. See parties.js.
    party: { id: -1, jobs: [] },
    held: {},
    // Cups ever sold of each drink
    drinks: stations.map(() => 0),
    // The last big update somebody was told about
    news: newsNow,
    // Eric’s snapshots. See talk.js.
    photos: [],
    // Which of them hangs at home; 0 goes through them all
    frame: 0,
    intros: [],
    sky: "auto",
    sound: true,
    music: true,
    // How strong a tap feels: 0 off to 3 strong
    buzz: 2,
    tapSound: 1,
    // Use the fastest the screen can do, at the cost of the battery
    smooth: false,
    // Which set of tap sounds that number belongs to
    tapSet: 2,
    outdoors: true,
    song: 0,
  };
}
const stat = (name) => save.stats[name] || 0;
const count = (name, n = 1) => (save.stats[name] = stat(name) + n);

// Version 3 rebalanced everything, so older carts start again from the first
// cup. What they had collected for the room and the wardrobe comes along.
function carryOver(old) {
  const s = fresh();
  s.dp = Math.max(0, +old.dp || 0);
  for (const k of ["items", "wear", "coats"]) if (Array.isArray(old[k])) s[k] = [...old[k]];
  for (const k of ["apron", "coat"]) s[k] = +old[k] || 0;
  for (const k of ["sound", "music"]) s[k] = old[k] !== false;
  if (old.buzz === false) s.buzz = 0;
  return revive(JSON.stringify(s));
}
// A real shop comes with a real uniform: the cream apron, put on once. Any other
// apron can go back on in the wardrobe.
function dressForWork(s) {
  const cream = aprons.findIndex((a) => a[0] === "Origin cream");
  if (!s.open || s.stats.uniform) return;
  s.stats.uniform = 1;
  if (!s.wear.includes(cream)) s.wear.push(cream);
  s.apron = cream;
}
// Never let a damaged or hand-edited save break the game.
function revive(text) {
  const data = JSON.parse(text);
  if (!data || data.v !== 3 || !Array.isArray(data.lv)) throw Error("Not a save");
  const base = fresh(),
    s = Object.assign(fresh(), data);
  // Everyone hears the new soft drop once; whoever had taps silent keeps them silent.
  if (data.tapSound === false) s.tapSound = 0;
  else if (data.tapSet !== base.tapSet) s.tapSound = data.tapSound ? 1 : 0;
  s.tapSet = base.tapSet;
  if (typeof data.buzz === "boolean") s.buzz = data.buzz ? 2 : 0;
  for (const k of Object.keys(base)) {
    const want = base[k];
    if (typeof want === "number" && !Number.isFinite(s[k])) s[k] = want;
    if (Array.isArray(want) !== Array.isArray(s[k]) || typeof want !== typeof s[k]) s[k] = want;
  }
  s.lv = base.lv.map((n, i) => Math.max(n, Math.floor(+s.lv[i]) || 0));
  s.timers = base.timers.map((n, i) => +s.timers[i] || 0);
  s.place = Math.min(places.length - 1, Math.max(0, Math.floor(s.place)));
  const oven = s.bakery;
  s.bakery = {
    n: Math.max(0, +oven.n || 0), all: Math.max(0, +oven.all || 0),
    lv: base.bakery.lv.map((_, i) => Math.min(bakeMost, Math.max(0, Math.floor(+oven.lv?.[i]) || 0))),
    tools: Math.min(bakeTools.length, Math.max(0, Math.floor(+oven.tools) || 0)), at: +oven.at || 0,
  };
  s.road = mendRoad(data.road);
  s.buzz = Math.min(3, Math.max(0, Math.floor(s.buzz)));
  s.smooth = s.smooth === true;
  s.tapSound = Math.min(5, Math.max(0, Math.floor(s.tapSound)));
  s.kettle = Math.min(kettleNames.length - 1, Math.max(0, Math.floor(s.kettle)));
  s.grip = Math.min(holdSteps.length - 1, Math.max(0, Math.floor(s.grip)));
  s.brew = Math.max(0, Math.min(tapsPerCup - 1, Math.floor(s.brew)));
  s.intros = s.intros.filter((id) => features.some((f) => f[0] === id));
  s.shop = Math.min(improvements.length, s.shop);
  s.rank = Math.min(5, s.rank);
  s.staff = Math.min(staffCosts.length, s.staff);
  s.cafe = Math.min(fittings.length, s.cafe);
  s.decor = Math.min(comforts.length, Math.max(0, Math.floor(s.decor)));
  s.open = Math.min(2, Math.max(0, Math.floor(s.open)));
  s.roof = s.open === 2 ? Math.min(roofing.length, Math.max(0, Math.floor(s.roof) || 0)) : 0;
  const numbers = (map, ok = () => true) =>
    Object.fromEntries(Object.entries(map).filter(([k, n]) => Number.isFinite(n) && n >= 0 && ok(k)));
  s.stats = numbers(s.stats);
  s.perks = numbers(s.perks);
  for (const [id, , , most] of perks) if (s.perks[id] > most) s.perks[id] = most;
  s.visits = numbers(s.visits, (id) => regulars[id]);
  s.stock = Object.fromEntries(Object.entries(s.stock).filter(([k, x]) => stations.some((m) => m[1] === k) && x?.n > 0 && x.v >= 0));
  for (const [k, list] of [["items", furniture], ["wear", aprons], ["coats", sweaters], ["towns", places], ["claimed", goals], ["recipes", recipes]])
    s[k] = [...new Set(s[k])].filter((i) => list[i]);
  s.flat = [...new Set(s.flat)].filter((i) => Number.isInteger(i) && i >= 0 && i < flatCount);
  for (const k of ["apron", "coat"]) if (!s[k === "coat" ? "coats" : "wear"].includes(s[k])) s[k] = 0;
  s.local = numbers(s.local, (i) => locals[s.place][i]);
  for (const i in s.local) s.local[i] = Math.min(10, Math.floor(s.local[i]));
  s.medals = numbers(s.medals, (i) => places[i]);
  s.finds = numbers(s.finds, (i) => finds[i]);
  s.shown = [...new Set(s.shown)].filter((i) => s.finds[i]).slice(0, shelfRoom.length);
  s.secrets = [...new Set(s.secrets)].filter((i) => typeof i === "string").slice(0, 99);
  if (!vanTrips[s.trip.kind] || !(s.trip.until > 0) || !regulars[s.trip.who]) s.trip = { kind: -1, until: 0, who: 0 };
  s.held = numbers(s.held, (i) => parties[i]);
  for (const i in s.held) s.held[i] = Math.min(partyMost, Math.floor(s.held[i]));
  const plan = s.party;
  s.party = parties[plan.id] && Array.isArray(plan.jobs) && plan.jobs.length === 3 && plan.jobs.every((j) => Array.isArray(j) && partyJobs[j[0]] && j[1] >= 0 && j[2] > 0 && (j[0] !== "drink" || stations[j[3]])) ? { id: plan.id, jobs: plan.jobs } : base.party;
  // From before drinks were counted one by one: what was sold so far, shared out
  const poured = Array.isArray(data.drinks) ? s.drinks : s.lv.map((n, i) => (n || (s.trips && i < 8) ? (s.stats.cups || 0) / 12 : 0));
  s.drinks = base.drinks.map((_, i) => Math.max(0, +poured[i] || 0));
  s.news = +data.news || 0;
  dressForWork(s);
  for (const k of ["n", "goal", "got"]) if (!Number.isFinite(s.order[k])) s.order = base.order;
  // Left over from older versions
  delete s.people;
  delete s.dates;
  s.flowers = { day: Math.max(0, Math.floor(+s.flowers?.day) || 0), kind: Math.abs(Math.floor(+s.flowers?.kind) || 0) % 4 };
  s.photos = s.photos.filter((p) => p && p.at > 0 && Array.isArray(p.who) && places[p.place]).slice(-60)
    .map((p) => ({ at: +p.at, who: p.who.filter((id) => regulars[id]).slice(0, 2), place: +p.place, open: Math.min(2, Math.max(0, Math.floor(p.open) || 0)), sky: ["day", "dusk", "night"].includes(p.sky) ? p.sky : "day", text: Math.abs(Math.floor(p.text)) % 8 || 0, ...(p.lulu ? { lulu: 1 } : {}) }));
  if (!["auto", "day", "dusk", "night"].includes(s.sky)) s.sky = "auto";
  return s;
}
const tapsPerCup = 5;
function load() {
  try {
    const now = localStorage.getItem(key);
    if (now) return revive(now);
  } catch (e) {
    localStorage.setItem(key + ".broken", localStorage.getItem(key));
  }
  for (const k of oldKeys)
    try {
      const old = JSON.parse(localStorage.getItem(k));
      if (old) return carryOver(old);
    } catch (e) {}
  return fresh();
}
let save = load();

// What kind of day it is. days.js fills this in; headless tests see none.
let today = () => "";
const inside = () => !!save.open;
// Up on the terrace: the same bar, but under the open sky
const onRoof = () => save.open === 2;
const underRoof = () => save.open === 1;
// The bus is parked outside, whatever the shop in town looks like.
const indoors = () => inside() && home !== "road";
const perk = (id) => save.perks[id] || 0;
const owned = (i) => save.lv[i] > 0;
const milestoneCount = (lv) => milestones.filter((n) => lv >= n).length;
const nextMilestone = (lv) => milestones.find((n) => n > lv);
// These run many times for every tap, so they are plain loops.
function heartsOf(id) {
  const seen = save.visits[id] || 0;
  let n = 0;
  while (n < heartVisits.length && seen >= heartVisits[n]) n++;
  return n;
}
function allHearts() {
  let n = 0;
  for (const id in save.visits) n += heartsOf(id);
  return n;
}
const met = () => Object.keys(save.visits).filter((id) => !retired(id)).length;

// ---- What local know-how and the finds on the shelf add up to, by what they do
const eventMult = () => 1.3 + localSum("event") + findSum("event");
const localLevels = () => Object.values(save.local).reduce((n, lv) => n + lv, 0);
const localCost = (i) => {
  const [, , , tier] = locals[save.place][i],
    nth = locals[save.place].filter((u, k) => k < i && u[3] === tier).length;
  return shopPrice(localCosts[tier][nth] * localGrowth[tier] ** (save.local[i] || 0));
};
const findLevel = (i) => Math.min(5, Math.floor((Math.sqrt(8 * (save.finds[i] || 0) + 1) - 1) / 2));
const findSum = (kind) => save.shown.reduce((n, i) => n + (finds[i][1] === kind ? finds[i][2] * findLevel(i) : 0), 0);
const localSum = (kind) => locals[save.place].reduce((n, u, i) => n + (u[1] === kind ? u[2] * (save.local[i] || 0) : 0), 0);
const added = (kind) => (1 + localSum(kind)) * (1 + findSum(kind));
// Which town a find comes from; the ones from the road sit in between and answer -1.
const roadFinds = 30, roadFindMany = 8;
const findTown = (i) => (i < roadFinds ? Math.floor(i / 5) : i < roadFinds + roadFindMany ? -1 : 6 + Math.floor((i - roadFinds - roadFindMany) / 5));
// Finding all five of a town's things, medals and secrets count wherever you are.
function findSets() {
  const f = save.finds;
  let n = 0;
  for (let i = 0; i < finds.length; i += 5) {
    if (i === roadFinds) i += roadFindMany;
    if (f[i] && f[i + 1] && f[i + 2] && f[i + 3] && f[i + 4]) n++;
  }
  for (let i = roadFinds; i < roadFinds + roadFindMany; i++) if (!f[i]) return n;
  return n + 1;
}
function medalCount() {
  let n = 0;
  for (const t in save.medals) for (let bits = save.medals[t]; bits; bits >>= 1) n += bits & 1;
  return n;
}
const keepsakes = () => (1 + findSum("all")) * (1 + findSets() * 0.1) * (1 + medalCount() * 0.03) * (1 + save.secrets.length * 0.01);
function shopMult(have = save.perks) {
  return (
    (1 + localSum("all")) *
    (1.1 + (have.hunter || 0) * 0.01) ** save.shop * (1 + save.staff * 0.5) * (1 + save.rank * 0.25) *
    (save.open ? 2 : 1) * 1.4 ** save.cafe * 1.15 ** save.decor * (onRoof() ? 1.5 : 1) * 1.25 ** save.roof
  );
}
const heartShare = (have = save.perks) => 0.02 + (have.friends || 0) * 0.005,
  homeShare = (have = save.perks) => 0.05 + (have.cozy || 0) * 0.01,
  goalShare = (have = save.perks) => 0.02 + (have.proud || 0) * 0.005;
function lifeMult(have = save.perks) {
  return (
    1.5 ** (have.blend || 0) * (have.tips ? 1.25 : 1) * 1.25 ** (have.fame || 0) * (1 + save.allBeans * 0.1) * townBonus(save.place) *
    (1 + allHearts() * heartShare(have)) * (1 + (save.items.length + save.flat.length) * homeShare(have)) *
    (1 + save.claimed.length * goalShare(have)) * (1 + save.homey * 0.05) * keepsakes() * bakeryMult() * partyMult() * roadHelps()
  );
}

// ---- The bakery: goes by the clock, day and night, whatever else is going on
const toolMult = (kind) => bakeTools.reduce((m, t, i) => (i < save.bakery.tools && t[2] === kind ? m * t[3] : m), 1);
const bakeSpeed = (i, lv = save.bakery.lv[i]) => lv * bakes[i][1] * 2 ** bakeSteps.filter((n) => lv >= n).length * toolMult("all");
const bakeRate = () => bakes.reduce((n, _, i) => n + bakeSpeed(i), 0);
const bakeCost = (i) => Math.ceil(bakes[i][2] * bakeGrowth ** save.bakery.lv[i]);
const bakeTap = () => toolMult("tap") * (1 + bakeRate() * 0.04);
// What each bake adds to all sales: 5% for knowing it, and 5% more with every ten levels
const bakeBonus = (i, lv = save.bakery.lv[i]) => (lv ? 0.05 + 0.05 * Math.floor(lv / 10) : 0);
function bakeryMult() {
  let sum = 1;
  for (let i = 0; i < bakes.length; i++) sum += bakeBonus(i);
  return sum;
}
const bakeSeen = (i) => !i || save.bakery.lv[i - 1] > 0;
function gainTreats(n) {
  save.bakery.n += n;
  save.bakery.all += n;
}
function bakeAlong(now = Date.now()) {
  const b = save.bakery,
    seconds = Math.max(0, now - (b.at || now)) / 1000;
  b.at = now;
  if (seconds) gainTreats(bakeRate() * seconds);
}
function buyBake(i) {
  const cost = bakeCost(i);
  if (!bakeSeen(i) || save.bakery.lv[i] >= bakeMost || save.bakery.n < cost) return false;
  save.bakery.n -= cost;
  // A new one to learn is worth celebrating.
  if (++save.bakery.lv[i] === 1) save.dp += 2;
  return true;
}
function buyTool() {
  const tool = bakeTools[save.bakery.tools];
  if (!tool || save.bakery.n < tool[1]) return false;
  save.bakery.n -= tool[1];
  save.bakery.tools++;
  return true;
}
// The next thing worth buying there: a bake by its number, or "tool"
function nextBake() {
  const rate = bakeRate() + bakeTap() * 1.5,
    worth = (cost, gain) => cost / rate + cost / Math.max(1e-9, gain),
    tool = bakeTools[save.bakery.tools];
  let best = null, least = Infinity;
  for (let i = 0; i < bakes.length; i++) {
    const lv = save.bakery.lv[i];
    if (!bakeSeen(i) || lv >= bakeMost) continue;
    const w = worth(bakeCost(i), bakeSpeed(i, lv + 1) - bakeSpeed(i, lv) || bakes[i][1]);
    if (w < least) (least = w), (best = i);
  }
  if (tool) {
    const w = worth(tool[1], tool[2] === "all" ? bakeRate() * (tool[3] - 1) : bakeTap() * (tool[3] - 1));
    if (w < least) best = "tool";
  }
  return best;
}
// ---- Parties
const partyCount = () => {
  let n = 0;
  for (const i in save.held) n += save.held[i];
  return n;
};
const partyMult = () => 1 + partyCount() * 0.03;
const partyOn = () => save.party.id >= 0;
// Three to choose from: friends you've met, whoever has had the fewest first
function partyOffers() {
  const done = partyCount();
  return parties.map((_, i) => i).filter((i) => save.visits[parties[i][0]] && (save.held[i] || 0) < partyMost)
    .sort((a, b) => (save.held[a] || 0) - (save.held[b] || 0) || ((a * 5 + done * 7) % 12) - ((b * 5 + done * 7) % 12)).slice(0, 3);
}
const partyTally = (kind, drink) => (kind === "drink" ? save.drinks[drink] : kind === "treats" ? save.bakery.all : stat(kind));
const neat = (n) => {
  const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return Math.ceil(n / k) * k;
};
// The jobs for the next round, by how fast things go right now. What isn't there yet
// is left out for something that is.
function partyPlan(i) {
  const round = save.held[i] || 0,
    seconds = partySeconds[round],
    used = new Set(parties[i][4].map(([kind]) => kind)),
    open = { perfect: "pour", orders: "order", rushes: "rush", goldens: "golden", treats: "bakery" };
  return parties[i][4].map(([kind, drink]) => {
    if (open[kind] && !unlocked(open[kind])) used.add((kind = ["taps", "pets", "cups"].find((k) => !used.has(k))));
    if (kind === "drink" && !owned(drink)) drink = Math.max(0, save.lv.findLastIndex((n) => n > 0));
    const need =
      kind === "cups" ? Math.max(60, cupsPerSecond() * seconds) : kind === "drink" ? Math.max(20, (save.lv[drink] / stations[drink][2]) * seconds)
      : kind === "treats" ? Math.max(40, bakeRate() * seconds) : partyJobs[kind][1][round];
    return [kind, partyTally(kind, drink), neat(need), ...(kind === "drink" ? [drink] : [])];
  });
}
const partyDone = ([kind, from, need, drink]) => Math.max(0, Math.min(need, partyTally(kind, drink) - from));
const partyReady = () => partyOn() && save.party.jobs.every((j) => partyDone(j) >= j[2]);
function planParty(i) {
  if (partyOn() || !partyOffers().includes(i)) return false;
  save.party = { id: i, jobs: partyPlan(i) };
  return true;
}
function holdParty() {
  if (!partyReady()) return null;
  const i = save.party.id,
    round = save.held[i] || 0;
  save.held[i] = round + 1;
  save.party = { id: -1, jobs: [] };
  save.dp += partyStars[round];
  boost("party", 2, 60);
  return { i, round, dp: partyStars[round] };
}

// ---- Signature drinks
const drinkCups = (lv) => drinkUnit * lv ** 3;
const drinkLevel = (i) => Math.min(drinkMost, Math.floor(Math.cbrt(save.drinks[i] / drinkUnit) + 1e-9));
const drinkFame = (i) => (unlocked("drinks") ? 1 + drinkLevel(i) * 0.04 : 1);
const medalsFor = (lv) => drinkMedals.filter(([n]) => lv >= n).length;
const drinkMedalCount = () => stations.reduce((n, _, i) => n + medalsFor(drinkLevel(i)), 0);
const homeyCost = () => 8 + save.homey * 4;
const drinkBonus = (i, have = save.perks) => (1 + (have["drink" + i] || 0) * 0.5) * drinkFame(i);
// What a machine gains here: the town's favorite, know-how about it, and a find
const localDrink = (i) => (!oldTown() && townDrink[save.place] === i ? 3 : 1) * added("d" + i);
const mult = () => shopMult() * lifeMult();
function cupPrice(i, all = mult()) {
  return (
    stations[i][3] * (perk("mile") ? 2.2 : 2) ** milestoneCount(save.lv[i]) *
    (save.recipes.includes(i) ? 2 : 1) * drinkBonus(i) * localDrink(i) * all
  );
}
const stationRate = (i, all) => (save.lv[i] * cupPrice(i, all)) / stations[i][2];
function perSecond() {
  const all = mult();
  return stations.reduce((n, _, i) => n + (owned(i) ? stationRate(i, all) : 0), 0);
}
const cupsPerSecond = () => stations.reduce((n, s, i) => n + save.lv[i] / s[2], 0);

const boostKinds = ["pour", "party", "rush", "kade", "cookies", "record", "friend", "local"];
function boostNow(now = Date.now()) {
  return boostKinds.reduce(
    (m, k) => (save.boosts[k]?.until > now ? m * save.boosts[k].mult : m), 1);
}
// Exact average over any span, so a boost never leaks into offline time.
function boostOver(from, to) {
  if (to <= from) return boostNow(to);
  const cuts = [from, to];
  for (const k of boostKinds) {
    const until = save.boosts[k]?.until;
    if (until > from && until < to) cuts.push(until);
  }
  cuts.sort((a, b) => a - b);
  let sum = 0;
  for (let i = 1; i < cuts.length; i++)
    sum += boostNow((cuts[i - 1] + cuts[i]) / 2) * (cuts[i] - cuts[i - 1]);
  return sum / (to - from);
}
function boost(kind, by, seconds, cap = seconds) {
  const now = Date.now(),
    left = Math.max(0, (save.boosts[kind]?.until || 0) - now) / 1000;
  const total = Math.min(cap, left + seconds);
  save.boosts[kind] = { until: now + total * 1000, mult: by, span: total };
}

const discount = () => 0.92 ** perk("barter") * (today() === "market" ? 0.8 : 1) * (1 - Math.min(0.5, localSum("cheap") + findSum("cheap"))) * machineScale();
function costOf(i, n = 1) {
  const [, , , , first, growth] = stations[i];
  return Math.ceil((first * discount() * growth ** save.lv[i] * (growth ** n - 1)) / (growth - 1));
}
function affordable(i, cash = save.cash) {
  const [, , , , first, growth] = stations[i];
  const n = Math.floor(Math.log((cash * (growth - 1)) / (first * discount() * growth ** save.lv[i]) + 1) / Math.log(growth));
  return Math.max(0, n && costOf(i, n) > cash ? n - 1 : n);
}
const visibleStation = (i) => i < 8 || save.open;
const recipeCost = (i) => stations[i][4] * 40 * machineScale();
const perkLevels = () => Object.values(save.perks).reduce((n, lv) => n + lv, 0);
const shelfOpen = (i) => perkLevels() >= shelves[i][1];
const perkCost = (p) => Math.ceil(p[4] * p[5] ** perk(p[0]));

function gainCash(n) {
  save.cash += n;
  save.run += n;
  save.life += n;
}
function sellCups(n) {
  count("cups", n);
  if (unlocked("order")) save.order.got = Math.min(save.order.goal, save.order.got + n);
}
// Away from the cart, the machines run at half speed.
const awayShare = () => (0.5 + perk("night") * 0.25) * added("away");
// Finished brews become stock for the queue. Away sales are paid straight in.
function earn(offline = false) {
  const now = Date.now(),
    from = Math.min(save.time, now),
    seconds = (now - from) / 1000;
  save.time = now;
  if (!seconds) return 0;
  const extra = boostOver(from, now) * (offline ? awayShare() : 1);
  let total = 0;
  stations.forEach(([, drink, period], i) => {
    if (!owned(i)) return;
    const time = save.timers[i] + seconds,
      n = Math.floor(time / period);
    save.timers[i] = time % period;
    if (!n) return;
    const cups = n * save.lv[i],
      value = cups * cupPrice(i) * extra;
    save.drinks[i] += cups;
    total += value;
    if (offline) sellCups(cups);
    else {
      const item = (save.stock[drink] ??= { n: 0, v: 0 });
      item.n += cups;
      item.v += value;
    }
  });
  if (offline) save.jar += total;
  return total;
}
function serveOne() {
  // With a long menu each guest settles for a third of what's ready, so money
  // never waits on the counter just because the line is short.
  const ready = Object.keys(save.stock),
    drink = ready[0];
  if (!drink) return null;
  let n = 0,
    paid = 0;
  for (const kind of ready.slice(0, Math.ceil(ready.length / 3))) {
    n += save.stock[kind].n;
    paid += save.stock[kind].v * (today() === "music" ? 1.25 : 1);
    delete save.stock[kind];
  }
  sellCups(n);
  gainCash(paid);
  return { drink, n, paid };
}
// Only earnings from time away wait in the jar.
function collect() {
  const n = save.jar;
  save.jar = 0;
  gainCash(n);
  return n;
}
// A tap pays at once. Every fifth one finishes a cup, which a guest buys.
const holdRate = () => holdSteps[save.grip][2];
const holdHands = () => holdSteps[save.grip][3] || 1;
const tapValue = () => (2 ** save.kettle * lifeMult() + perSecond() * 0.03) * (oldTown() ? 2 ** perk("fingers") : 1 + perk("fingers") * 0.6) * (1 + perk("touch") * 0.1) * added("taps") * boostNow();
// Boosts for taps and holding only: a rainbow bean, or a friend cheering. The advice on
// what to buy leaves them out, since they are over in seconds.
const tapLift = (now = Date.now()) => ["rainbow", "cheer"].reduce((m, k) => (save.boosts[k]?.until > now ? m * save.boosts[k].mult : m), 1);
function tapBrew(times = 1) {
  const paid = tapValue() * tapLift() * times;
  gainCash(paid);
  save.brew++;
  if (save.brew < tapsPerCup) return { paid, cup: false };
  save.brew = 0;
  save.drinks[0]++;
  const item = (save.stock["Black Coffee"] ??= { n: 0, v: 0 });
  item.n++;
  item.v += paid * 3;
  return { paid, cup: true };
}

// The regular behind each order, always someone you've met.
function guestFor(n) {
  const known = Object.keys(save.visits).filter((id) => !retired(id) && regulars[id][8] <= save.place);
  return known.length ? +known[(n * 7) % known.length] : 0;
}
function orderReward() {
  const n = save.order.n;
  return {
    cash: Math.max(100, perSecond() * 60) * 2 ** perk("word") * (today() === "fair" ? 2 : 1) * added("orders"),
    who: guestFor(n),
    dp: n % 5 === 4 ? 1 : 0,
  };
}
const orderSize = (n) => Math.ceil((Math.max(25, cupsPerSecond() * (210 + (n % 4) * 30)) * (1 - perk("destiny") * 0.06)) / 5) * 5;
function claimOrder() {
  if (save.order.got < save.order.goal) return null;
  const prize = orderReward();
  gainCash(prize.cash);
  save.dp += prize.dp;
  count("orders");
  const n = save.order.n + 1;
  // Sized to take about four minutes at the current pace.
  save.order = { n, got: 0, goal: orderSize(n) };
  return prize;
}

// Every town is priced for the strength you arrive with, so none of them is over in
// minutes and none is out of reach. More beans still make a town quicker: prices
// follow a little behind. It's worked out once, on the way there (save.climb).
let climbShare = 0.948,
  headStart = 1.05;
// A town reached before prices worked like this keeps the ones it had.
const oldTown = () => save.trips > 0 && !save.climb && save.place < 5;
const oldSteps = () => Math.min(4, save.trips) + Math.max(0, save.trips - 4) * 0.6;
const townScale = () => (oldTown() ? 18 ** oldSteps() : save.climb || 1);
const machineScale = () => (oldTown() ? 6 ** oldSteps() : save.climb || 1);
const oldBonus = [1, 2, 4, 8, 16];
const townBonus = (i) => (oldTown() ? oldBonus : places.map((p) => p[2]))[i];
// How strong a cart with these perks is: what they multiply sales by, and a fair
// guess for the ones that work in some other way.
function strengthWith(have) {
  const n = (id) => have[id] || 0,
    drinks = stations.reduce((sum, _, i) => sum + drinkBonus(i, have) * (1 + findSum("d" + i)), 0) / stations.length;
  return (
    lifeMult(have) * drinks * (1 + findSum("taps") * 0.4) * (1 + findSum("orders") * 0.4) * (1.1 + n("hunter") * 0.01) ** 10 / 1.1 ** 10 * (n("mile") ? 1.5 : 1) * 1.08 ** n("barter") *
    ((3 + 2 ** n("word") / (1 - n("destiny") * 0.06)) / 4) * (1 + n("fingers") * 0.15) * (1 + n("touch") * 0.03) *
    (1 + n("seed") * 0.2) * (1 + n("rush") * 0.05 + n("wind") * 0.03) * 1.03 ** (n("shine") + n("luck") + n("gabby") + n("kade") + n("mikayla") + n("lulu"))
  );
}
// The same once the beans in hand are spent, cheapest first. Whoever saves them up,
// or buys something else, pays the same prices.
function strength() {
  const have = { ...save.perks },
    price = (p) => Math.ceil(p[4] * p[5] ** (have[p[0]] || 0));
  let beans = save.beans,
    levels = perkLevels();
  for (; ; levels++) {
    const next = perks.filter((p) => (have[p[0]] || 0) < p[3] && levels >= shelves[p[6]][1]).sort((a, b) => price(a) - price(b))[0];
    if (price(next) > beans) break;
    beans -= price(next);
    have[next[0]] = (have[next[0]] || 0) + 1;
  }
  return strengthWith(have);
}
// A small lag adds up once numbers get this long, so from there prices keep step exactly.
const longWay = 1e19;
const climbOf = (s) => (s < longWay ? s ** climbShare : longWay ** climbShare * (s / longWay));
const climbFor = () => Math.max(1, (climbOf(strength()) / headStart) * 1.1 ** Math.min(save.place > 9 ? 3 : save.place > 5 ? 6 : 12, save.trips));
// The dearest shop pieces climb less steeply after the first town, so the end of one
// isn't a long wait for a single lamp.
const shopPrice = (n) => (save.climb && n > 20e12 ? 20e12 * (n / 20e12) ** 0.61 : n) * townScale();
const beanUnit = () => (oldTown() ? 1.5e12 * townScale() : 25e15 * townScale());
// Later towns pay beans in step with the ones already earned.
const beanYield = () => Math.max(4 + save.trips * 3, oldTown() ? 0 : save.allBeans * beanShare);
let beanShare = 0.27;
// In a town with the old, low prices beans would pile up without end, so beyond
// twice what was ever earned they come slower. What was on offer already stays.
const plainBeans = (run) => (run / beanUnit()) ** 0.36 * beanYield() * (1 + perk("harvest") * 0.05) * (1 + findSum("beans"));
function beansFor(run) {
  const n = plainBeans(run),
    calm = Math.max(60, save.allBeans * 2);
  return Math.floor(oldTown() && n > calm ? Math.max(save.owed, calm * (n / calm) ** 0.3) : n);
}
const pendingBeans = () => (save.open ? beansFor(save.run) : 0);
// What has to be earned here for that many beans
function beanTarget(n) {
  let lo = 0,
    hi = beanUnit();
  while (beansFor(hi) < n) hi *= 4;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (beansFor(mid) < n) lo = mid;
    else hi = mid;
  }
  return hi;
}
// The ones past Cloud Nine open one after the other, however often you've moved.
const townUnlocked = (i) => save.towns.includes(i) || (i > 5 ? save.towns.includes(i - 1) : i <= save.trips + 1);
// Nobody leaves a town before its shop is finished. What is still missing, for the
// list in Travel. Towns from before that rule can be left at any time.
const homework = () => [
  ["Renovations", save.shop, improvements.length],
  ["Machines", save.lv.filter(Boolean).length, stations.length],
  ["Baristas", Math.min(2, save.staff), 2],
  ["Shop fittings", save.cafe, fittings.length],
  ["Shop comforts", save.decor, comforts.length],
  ["Rooftop terrace", onRoof() ? save.roof + 1 : 0, roofing.length + 1],
  ["Local know-how", Math.min(30, localLevels()), 30],
];
const shopReady = () => oldTown() || homework().every(([, got, all]) => got >= all);
// Medals for this town, as they are earned
function earnMedals() {
  const won = (save.open ? 1 : 0) | (save.open && homework().every(([, got, all]) => got >= all) ? 2 : 0) | (localLevels() >= 70 ? 4 : 0) | (Math.max(...save.lv) >= 150 ? 8 : 0),
    had = save.medals[save.place] || 0,
    fresh = won & ~had;
  if (fresh) save.medals[save.place] = had | won;
  return fresh;
}
function travel(place) {
  const won = pendingBeans();
  if (!won || !townUnlocked(place) || !shopReady()) return 0;
  save.beans += won;
  save.allBeans += won;
  save.trips++;
  count("trips");
  save.place = place;
  if (!save.towns.includes(place)) save.towns.push(place);
  save.climb = 1;
  save.climb = climbFor();
  const base = fresh();
  for (const k of ["cash", "run", "timers", "recipes", "staff", "rank", "open", "cafe", "decor", "roof", "stock", "jar", "boosts", "meter", "kettle", "brew", "local"])
    save[k] = base[k];
  save.shop = Math.min(12, perk("blue") * 3);
  save.lv = base.lv.map((n, i) => (i <= perk("seed") * 1.5 && perk("seed") ? 5 * perk("seed") + 5 + perk("brady") * 5 : i ? 0 : 1));
  save.recipes = recipes.map((_, i) => i).slice(0, perk("pages") * 2);
  save.staff = perk("crew");
  save.kettle = perk("spout");
  save.owed = 0;
  save.order = { n: save.order.n, got: 0, goal: orderSize(0) };
  save.time = Date.now();
  return won;
}

function measure(name) {
  switch (name) {
    case "life": return save.life;
    case "met": return met();
    case "hearts": return allHearts();
    case "best": return Math.max(...save.lv, stat("best"));
    case "kinds": return Math.max(save.lv.filter(Boolean).length, stat("kinds"));
    case "reno": return Math.max(save.shop, stat("reno"));
    case "items": return save.items.length;
    case "towns": return save.towns.length;
    case "beans": return save.allBeans;
    case "perks": return perkLevels();
    case "stops": return save.road.open;
    case "busParts": return save.road.bus;
    case "stamps": return stampsMade();
    case "parties": return partyCount();
    case "drinkMedals": return unlocked("drinks") ? drinkMedalCount() : 0;
    default: return stat(name);
  }
}
const goalDone = (i) => measure(goals[i][2]) >= goals[i][3];
const claimable = () => goals.filter((_, i) => !save.claimed.includes(i) && goalDone(i)).length;

// ---- The van. Somebody you've met takes it; it's out by the clock, so also while the
// game is closed.
const vanOut = () => save.trip.kind >= 0;
const vanBack = () => vanOut() && Date.now() >= save.trip.until;
const tripOpen = (k) => stat("vans") >= vanTrips[k][3];
function sendVan(k, who) {
  if (vanOut() || !vanTrips[k] || !tripOpen(k)) return false;
  save.trip = { kind: k, until: Date.now() + vanTrips[k][1] * 60e3, who };
  return true;
}
// One thing the van found: mostly from this town, sometimes from one you've been to
function pickFind(roll = Math.random) {
  // Now and then it comes back by way of the road.
  if (save.road.open && roll() < 0.2) return roadFinds + Math.floor(roll() * Math.min(8, save.road.open));
  const town = roll() < 0.7 || save.towns.length < 2 ? save.place : save.towns[Math.floor(roll() * save.towns.length)],
    luck = roll() * 100;
  let rare = 0;
  for (let sum = 0; rare < 3 && luck >= (sum += rarities[rare][1]); ) rare++;
  const some = finds.map((_, i) => i).filter((i) => findTown(i) === town && finds[i][3] === rare);
  return some[Math.floor(roll() * some.length)];
}
function unloadVan(roll = Math.random) {
  if (!vanBack()) return null;
  const { kind, who } = save.trip,
    got = [];
  save.trip = { kind: -1, until: 0, who: 0 };
  count("vans");
  for (let n = 0; n < vanTrips[kind][2]; n++) {
    const i = pickFind(roll),
      before = findLevel(i);
    save.finds[i] = (save.finds[i] || 0) + 1;
    got.push({ i, first: save.finds[i] === 1, up: before > 0 && findLevel(i) > before });
    // Anything new goes straight on the shelf while there's room.
    if (save.finds[i] === 1 && save.shown.length < shelfSize()) save.shown.push(i);
  }
  // Longer trips bring a Dream Point or two as well.
  const dp = Math.floor(vanTrips[kind][2] / 2);
  save.dp += dp;
  return { who, got, dp };
}
const shelfSize = () => shelfRoom.filter((n) => Object.keys(save.finds).length >= n).length;
// What a piece of know-how or a find does, in words, and what a level of it is worth
const percent = (n) => (n < 0 ? "−" : "+") + short(Math.abs(n) * 100) + "%";
function kindText(kind, by) {
  if (kind[0] === "d") return stations[kind.slice(1)][1] + " " + percent(by);
  return { all: "All sales ", taps: "Taps and holding ", orders: "Big orders pay ", event: townEvents[save.place][0] + ": sales ", cheap: "Machines cost ", away: "Sales while away ", golden: "Golden beans pay ", beans: "Beans from moving " }[kind] + percent(kind === "cheap" ? -by : by);
}
function localGain(kind, by) {
  const now = perSecond(),
    more = by / (1 + (kind === "cheap" ? 0 : localSum(kind)));
  if (kind[0] === "d") return stationRate(+kind.slice(1)) * more;
  return kind === "all" ? now * more : kind === "taps" ? ((tapPace() * tapValue()) / boostNow()) * more : now * by * 0.3;
}
// Everything there is to buy except machine levels, cheapest first.
function cartUpgrades() {
  const list = [],
    put = (id, name, desc, cost, buy, gain) => list.push({ id, name, desc, cost, buy, gain });
  const next = kettleNames[save.kettle + 1];
  if (next && owned(0))
    put("kettle", next[0], "Taps pay ×2", next[1] * machineScale(), () => save.kettle++, () => tapPace() * 2 ** save.kettle * lifeMult());
  if (!owned(0)) return list;
  const grip = holdSteps[save.grip + 1];
  if (grip && stat("best") >= 10)
    put("grip", grip[0], (grip[3] || 1) > holdHands() ? "Hold with both thumbs! Each brews " + grip[2] + " a second" : (grip[3] ? "Each thumb" : "Holding") + " brews faster: " + holdRate() + " → " + grip[2] + " a second", grip[1] * machineScale(), () => save.grip++, () => ((grip[2] * (grip[3] || 1) - holdRate() * holdHands()) * 0.5 * tapValue()) / boostNow());
  if (improvements[save.shop] && save.lv[0] >= 5) {
    const [name, cost] = improvements[save.shop];
    put("shop", name, "Renovation " + (save.shop + 1) + " of 12 · all sales +" + (10 + perk("hunter")) + "%", shopPrice(cost), () => {
      save.shop++;
      save.stats.reno = Math.max(stat("reno"), save.shop);
    }, () => perSecond() * (0.1 + perk("hunter") * 0.01));
  }
  if (staffCosts[save.staff] && owned(1))
    put("staff", "Hire " + ["Hunter", "Destiny", "Brady", "Mikayla", "Gabby"][save.staff], "All sales ×" + (1 + save.staff * 0.5) + " → ×" + (1.5 + save.staff * 0.5), shopPrice(staffCosts[save.staff]), () => save.staff++, () => (perSecond() * 0.5) / (1 + save.staff * 0.5));
  if (owned(5) && save.rank < 5)
    put("rank", "Canopy star " + (save.rank + 1), "New trim colour · all sales ×" + (1 + save.rank * 0.25) + " → ×" + (1.25 + save.rank * 0.25), shopPrice(rankCosts[save.rank]), () => save.rank++, () => (perSecond() * 0.25) / (1 + save.rank * 0.25));
  recipes.forEach(([name, drink], i) => {
    if (save.lv[i] >= 10 && !save.recipes.includes(i)) put("recipe" + i, name, drink + " pays ×2", recipeCost(i), () => save.recipes.push(i), () => stationRate(i));
  });
  if (unlocked("local")) locals[save.place].forEach(([name, kind, by, tier], i) => {
    if ((save.local[i] || 0) >= 10 || localLevels() < localTiers[tier]) return;
    put("local" + i, name, kindText(kind, by), localCost(i), () => (save.local[i] = (save.local[i] || 0) + 1), () => localGain(kind, by));
  });
  if (!save.open && save.shop >= 12)
    put("open", "Open Origin Coffee", "Move indoors! All sales ×2, two new machines and new towns", shopPrice(openCost), () => {
      save.open = 1;
      dressForWork(save);
      save.stats.opened = 1;
    }, () => perSecond());
  if (save.open && fittings[save.cafe])
    put("cafe", fittings[save.cafe][0], "Shop fitting " + (save.cafe + 1) + " of " + fittings.length + " · all sales ×1.4", shopPrice(fittings[save.cafe][1]), () => save.cafe++, () => perSecond() * 0.4);
  if (save.open && comforts[save.decor])
    put("decor", comforts[save.decor][0], comforts[save.decor][2] + " · all sales +15%", shopPrice(comforts[save.decor][1]), () => save.decor++, () => perSecond() * 0.15);
  if (underRoof() && save.cafe >= fittings.length && save.decor >= comforts.length)
    put("terrace", "Build the rooftop terrace", "Up the ladder, out into the open! All sales ×1.5", shopPrice(roofCost), () => {
      save.open = 2;
      count("roofs");
    }, () => perSecond() * 0.5);
  if (onRoof() && roofing[save.roof])
    put("roof", roofing[save.roof][0], roofing[save.roof][2] + " · all sales +25%", shopPrice(roofing[save.roof][1]), () => {
      if (++save.roof === roofing.length) count("roofsDone");
    }, () => perSecond() * 0.25);
  return list.sort((a, b) => a.cost - b.cost);
}
// How fast people tap once they settle in, for judging what is worth buying.
const tapPace = () => 2;
function levelGain(i, n = 1) {
  const now = stationRate(i);
  save.lv[i] += n;
  const then = stationRate(i);
  save.lv[i] -= n;
  return then - now;
}
// The one purchase that pays off soonest, counting the time to save up for it.
// The big button under the cart always offers this.
function bestBuy() {
  if (!owned(0)) return { id: "station0", station: 0, cost: costOf(0), gain: 1 };
  const income = perSecond() + tapPace() * tapValue() / boostNow(),
    options = cartUpgrades().map((u) => ({ id: u.id, cost: u.cost, gain: u.gain() }));
  stations.forEach((_, i) => {
    if (!visibleStation(i) || (i && !owned(i - 1))) return;
    const lv = save.lv[i],
      cost = costOf(i);
    let gain = levelGain(i);
    // Count a share of the next doubling, so nobody stalls one level short.
    const to = nextMilestone(lv);
    if (lv && to) gain = Math.max(gain, (levelGain(i, to - lv) / costOf(i, to - lv)) * cost);
    options.push({ id: "station" + i, station: i, cost, gain });
  });
  const score = (o) => o.cost / income + o.cost / Math.max(1e-9, o.gain);
  return options.sort((a, b) => score(a) - score(b))[0];
}
// Which features the player has reached. Once in, always in.
const has = (i) => save.items.includes(i);
const unlocked = (id) => save.intros.includes(id);
function unlockFeature(id) {
  save.intros.push(id);
  // Orders start counting from here, sized to the pace you've reached.
  if (id === "order") save.order = { n: 0, got: 0, goal: orderSize(0) };
}

const units = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td", "Qd"];
// After those come pairs of letters: aa, ab, ac…
for (let i = 0; units.length < 103; i++) units.push(String.fromCharCode(97 + Math.floor(i / 26)) + String.fromCharCode(97 + (i % 26)));
function short(n) {
  if (n < 10) return String(Math.floor(n * 10 + 1e-6) / 10);
  if (n < 1e5) return String(Math.floor(n + 0.0001)).replace(/\B(?=(\d{3})+$)/g, ",");
  let e = Math.min(units.length - 1, Math.floor(Math.log10(n) / 3)),
    m = n / 1000 ** e;
  if (m >= 1000 && e < units.length - 1) (m /= 1000), e++;
  if (m >= 1e6) return n.toExponential(2).replace("+", "");
  // Round down: never show a price as affordable when it isn't.
  const d = m >= 100 ? 0 : m >= 10 ? 1 : 2;
  return (Math.floor(m * 10 ** d + 1e-7) / 10 ** d).toFixed(d) + units[e];
}
const cash = (n) => "$" + short(n);
// A town with the old prices keeps every bean it had promised.
function keepPromise() {
  if (oldTown() && !save.owed) save.owed = Math.max(1, save.open ? Math.floor(plainBeans(save.run)) : 0);
}
keepPromise();
