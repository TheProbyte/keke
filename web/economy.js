// Save data and every formula. No drawing and no DOM in here, so
// tests/balance.js can run it headless.
const key = "origin.v3",
  oldKeys = ["origin.v2", "origin.v1"];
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
    brew: 0,
    timers: Array(10).fill(0),
    recipes: [],
    shop: 0,
    staff: 0,
    rank: 0,
    open: 0,
    cafe: 0,
    place: 0,
    towns: [0],
    trips: 0,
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
    // Real people, added on this phone. See people.js.
    people: {},
    // Eric’s snapshots. See talk.js.
    photos: [],
    // Which of them hangs at home; 0 goes through them all
    frame: 0,
    dates: [],
    intros: [],
    sky: "auto",
    sound: true,
    music: true,
    buzz: true,
    tapSound: 1,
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
  for (const k of ["sound", "music", "buzz"]) s[k] = old[k] !== false;
  return revive(JSON.stringify(s));
}
// Whatever somebody types or pastes, only plain short text and known looks stay.
const plain = (text, most) => String(text ?? "").replace(/[<>&"`\\]/g, "").replace(/'/g, "’").replace(/\s+/g, " ").trim().slice(0, most);
const goodDay = (day) => /^(1[0-2]|[1-9])-(3[01]|[12]\d|[1-9])$/.test(day);
function cleanPeople(people) {
  const out = {};
  for (const [id, who] of Object.entries(people || {})) {
    if (!(regulars[id] || id === "helper") || !who || typeof who !== "object") continue;
    const p = {};
    for (const [k, most] of [["name", 14], ["usual", 44]]) if (plain(who[k], most)) p[k] = plain(who[k], most);
    for (const [k, most] of [["says", 42], ["notes", 110]]) {
      const lines = (Array.isArray(who[k]) ? who[k] : []).map((x) => plain(x, most)).filter(Boolean).slice(0, 5);
      if (lines.length) p[k] = lines;
    }
    if (goodDay(who.day)) p.day = who.day;
    for (const k of ["hair", "skin", "top", "trim"]) if (/^#[0-9a-f]{6}$/i.test(who[k])) p[k] = who[k];
    for (const k of ["style", "outfit", "extra"]) if (/^[a-z]{0,10}$/.test(who[k] ?? "?")) p[k] = who[k];
    if (typeof who.glasses === "boolean") p.glasses = who.glasses;
    if (Object.keys(p).length) out[id] = p;
  }
  return out;
}
const cleanDates = (dates) =>
  Object.values(Object.fromEntries(dates.filter((x) => goodDay(x?.day) && plain(x.text, 22)).map((x) => [x.day, { day: x.day, text: plain(x.text, 22) }]))).slice(0, 40);
// Never let a damaged or hand-edited save break the game.
function revive(text) {
  const data = JSON.parse(text);
  if (!data || data.v !== 3 || !Array.isArray(data.lv)) throw Error("Not a save");
  const base = fresh(),
    s = Object.assign(fresh(), data);
  if (data.tapSound === false) s.tapSound = 0;
  for (const k of Object.keys(base)) {
    const want = base[k];
    if (typeof want === "number" && !Number.isFinite(s[k])) s[k] = want;
    if (Array.isArray(want) !== Array.isArray(s[k]) || typeof want !== typeof s[k]) s[k] = want;
  }
  s.lv = base.lv.map((n, i) => Math.max(n, Math.floor(+s.lv[i]) || 0));
  s.timers = base.timers.map((n, i) => +s.timers[i] || 0);
  s.place = Math.min(places.length - 1, Math.max(0, Math.floor(s.place)));
  s.tapSound = Math.min(4, Math.max(0, Math.floor(s.tapSound)));
  s.kettle = Math.min(kettleNames.length - 1, Math.max(0, Math.floor(s.kettle)));
  s.brew = Math.max(0, Math.min(tapsPerCup - 1, Math.floor(s.brew)));
  s.intros = s.intros.filter((id) => features.some((f) => f[0] === id));
  s.shop = Math.min(improvements.length, s.shop);
  s.rank = Math.min(5, s.rank);
  s.staff = Math.min(4, s.staff);
  s.cafe = Math.min(fittings.length, s.cafe);
  const numbers = (map, ok = () => true) =>
    Object.fromEntries(Object.entries(map).filter(([k, n]) => Number.isFinite(n) && n >= 0 && ok(k)));
  s.stats = numbers(s.stats);
  s.perks = numbers(s.perks);
  s.visits = numbers(s.visits, (id) => regulars[id]);
  s.stock = Object.fromEntries(Object.entries(s.stock).filter(([k, x]) => stations.some((m) => m[1] === k) && x?.n > 0 && x.v >= 0));
  for (const [k, list] of [["items", furniture], ["wear", aprons], ["coats", sweaters], ["towns", places], ["claimed", goals], ["recipes", recipes]])
    s[k] = [...new Set(s[k])].filter((i) => list[i]);
  for (const k of ["apron", "coat"]) if (!s[k === "coat" ? "coats" : "wear"].includes(s[k])) s[k] = 0;
  for (const k of ["n", "goal", "got"]) if (!Number.isFinite(s.order[k])) s.order = base.order;
  s.people = cleanPeople(s.people);
  s.dates = cleanDates(s.dates);
  s.flowers = { day: Math.max(0, Math.floor(+s.flowers?.day) || 0), kind: Math.abs(Math.floor(+s.flowers?.kind) || 0) % 4 };
  s.photos = s.photos.filter((p) => p && p.at > 0 && Array.isArray(p.who) && places[p.place]).slice(-60)
    .map((p) => ({ at: +p.at, who: p.who.filter((id) => regulars[id]).slice(0, 2), place: +p.place, open: p.open ? 1 : 0, sky: ["day", "dusk", "night"].includes(p.sky) ? p.sky : "day", text: Math.abs(Math.floor(p.text)) % 8 || 0, ...(p.lulu ? { lulu: 1 } : {}) }));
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
const perk = (id) => save.perks[id] || 0;
const owned = (i) => save.lv[i] > 0;
const milestoneCount = (lv) => milestones.filter((n) => lv >= n).length;
const nextMilestone = (lv) => milestones.find((n) => n > lv);
const heartsOf = (id) => heartVisits.filter((n) => (save.visits[id] || 0) >= n).length;
const allHearts = () => Object.keys(save.visits).reduce((n, id) => n + heartsOf(id), 0);
const met = () => Object.keys(save.visits).length;

function shopMult() {
  return (
    1.1 ** save.shop * (1 + save.staff * 0.5) * (1 + save.rank * 0.25) *
    (save.open ? 2 : 1) * 1.4 ** save.cafe
  );
}
function lifeMult() {
  return (
    1.5 ** perk("blend") * (perk("tips") ? 1.25 : 1) * (1 + save.allBeans * 0.1) * places[save.place][2] *
    (1 + allHearts() * 0.02) * (1 + save.items.length * 0.05) *
    (1 + save.claimed.length * 0.02)
  );
}
const mult = () => shopMult() * lifeMult();
function cupPrice(i) {
  return (
    stations[i][3] * (perk("mile") ? 2.2 : 2) ** milestoneCount(save.lv[i]) *
    (save.recipes.includes(i) ? 2 : 1) * mult()
  );
}
const stationRate = (i) => (save.lv[i] * cupPrice(i)) / stations[i][2];
const perSecond = () => stations.reduce((n, _, i) => n + (owned(i) ? stationRate(i) : 0), 0);
const cupsPerSecond = () => stations.reduce((n, s, i) => n + save.lv[i] / s[2], 0);

const boostKinds = ["pour", "rush", "kade"];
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

const discount = () => 0.92 ** perk("barter") * (today() === "market" ? 0.8 : 1) * machineScale();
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
const awayShare = () => 0.5 + perk("night") * 0.25;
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
const tapValue = () => (2 ** save.kettle * lifeMult() + perSecond() * 0.03) * 2 ** perk("fingers") * boostNow();
function tapBrew() {
  const paid = tapValue();
  gainCash(paid);
  save.brew++;
  if (save.brew < tapsPerCup) return { paid, cup: false };
  save.brew = 0;
  const item = (save.stock["Black Coffee"] ??= { n: 0, v: 0 });
  item.n++;
  item.v += paid * 3;
  return { paid, cup: true };
}

// The regular behind each order, always someone you've met.
function guestFor(n) {
  const known = Object.keys(save.visits);
  return known.length ? +known[(n * 7) % known.length] : 0;
}
function orderReward() {
  const n = save.order.n;
  return {
    cash: Math.max(100, perSecond() * 60) * 2 ** perk("word") * (today() === "fair" ? 2 : 1),
    who: guestFor(n),
    dp: n % 5 === 4 ? 1 : 0,
  };
}
const orderSize = (n) => Math.ceil(Math.max(25, cupsPerSecond() * (210 + (n % 4) * 30)) / 5) * 5;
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

// Every move is to a busier town: shop prices and bean targets scale up with it.
let townStep = 18,
  machineStep = 6;
// The climb eases after the fifth town so there is always a next one.
const easing = () => Math.min(4, save.trips) + Math.max(0, save.trips - 4) * 0.6;
const townScale = () => townStep ** easing();
const machineScale = () => machineStep ** easing();
const shopPrice = (n) => n * townScale();
const beanUnit = () => 1.5e12 * townScale();
const beanYield = () => 4 + save.trips * 3;
const beansFor = (run) => Math.floor((run / beanUnit()) ** 0.36 * beanYield());
const pendingBeans = () => (save.open ? beansFor(save.run) : 0);
const beanTarget = (n) => beanUnit() * (n / beanYield()) ** (1 / 0.36);
const townUnlocked = (i) => save.towns.includes(i) || i <= save.trips + 1;
function travel(place) {
  const won = pendingBeans();
  if (!won || !townUnlocked(place)) return 0;
  save.beans += won;
  save.allBeans += won;
  save.trips++;
  count("trips");
  save.place = place;
  if (!save.towns.includes(place)) save.towns.push(place);
  const base = fresh();
  for (const k of ["cash", "run", "timers", "recipes", "staff", "rank", "open", "cafe", "stock", "jar", "boosts", "meter", "kettle", "brew"])
    save[k] = base[k];
  save.shop = Math.min(12, perk("blue") * 3);
  save.lv = base.lv.map((n, i) => (i <= perk("seed") * 1.5 && perk("seed") ? 5 * perk("seed") + 5 : i ? 0 : 1));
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
    default: return stat(name);
  }
}
const goalDone = (i) => measure(goals[i][2]) >= goals[i][3];
const claimable = () => goals.filter((_, i) => !save.claimed.includes(i) && goalDone(i)).length;

// Everything there is to buy except machine levels, cheapest first.
function cartUpgrades() {
  const list = [],
    put = (id, name, desc, cost, buy, gain) => list.push({ id, name, desc, cost, buy, gain });
  const next = kettleNames[save.kettle + 1];
  if (next && owned(0))
    put("kettle", next[0], "Taps pay ×2", next[1] * machineScale(), () => save.kettle++, () => tapPace() * 2 ** save.kettle * lifeMult());
  if (!owned(0)) return list;
  if (improvements[save.shop] && save.lv[0] >= 5) {
    const [name, cost] = improvements[save.shop];
    put("shop", name, "Renovation " + (save.shop + 1) + " of 12 · all sales +10%", shopPrice(cost), () => {
      save.shop++;
      save.stats.reno = Math.max(stat("reno"), save.shop);
    }, () => perSecond() * 0.1);
  }
  if (staffCosts[save.staff] && owned(1))
    put("staff", ["Hire Hunter", "Hire Destiny"][save.staff] || "Train your team", "All sales ×" + (1 + save.staff * 0.5) + " → ×" + (1.5 + save.staff * 0.5), shopPrice(staffCosts[save.staff]), () => save.staff++, () => (perSecond() * 0.5) / (1 + save.staff * 0.5));
  if (owned(5) && save.rank < 5)
    put("rank", "Canopy star " + (save.rank + 1), "New trim colour · all sales ×" + (1 + save.rank * 0.25) + " → ×" + (1.25 + save.rank * 0.25), shopPrice(rankCosts[save.rank]), () => save.rank++, () => (perSecond() * 0.25) / (1 + save.rank * 0.25));
  recipes.forEach(([name, drink], i) => {
    if (save.lv[i] >= 10 && !save.recipes.includes(i)) put("recipe" + i, name, drink + " pays ×2", recipeCost(i), () => save.recipes.push(i), () => stationRate(i));
  });
  if (!save.open && save.shop >= 12)
    put("open", "Open Origin Coffee", "Move indoors! All sales ×2, two new machines and new towns", shopPrice(openCost), () => {
      save.open = 1;
      save.stats.opened = 1;
    }, () => perSecond());
  if (save.open && fittings[save.cafe])
    put("cafe", fittings[save.cafe][0], "Shop fitting " + (save.cafe + 1) + " of 6 · all sales ×1.4", shopPrice(fittings[save.cafe][1]), () => save.cafe++, () => perSecond() * 0.4);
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

const units = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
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
