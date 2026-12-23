// Save data and every formula. No drawing and no DOM in here, so
// tests/balance.js can run it headless.
const key = "origin.v2",
  oldKey = "origin.v1";
function fresh() {
  return {
    v: 2,
    cash: 0,
    run: 0,
    life: 0,
    dp: 0,
    beans: 0,
    allBeans: 0,
    lv: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    timers: Array(10).fill(0),
    recipes: [],
    shop: 0,
    staff: 0,
    rank: 0,
    collector: 0,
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
    order: { n: 0, goal: 8, got: 0 },
    visits: {},
    items: [],
    wear: [0],
    apron: 0,
    coats: [0],
    coat: 0,
    claimed: [],
    stats: {},
    nextGift: 25,
    daily: { day: "", n: 0 },
    seen: 0,
    sky: "auto",
    sound: true,
    music: true,
    buzz: true,
  };
}
const stat = (name) => save.stats[name] || 0;
const count = (name, n = 1) => (save.stats[name] = stat(name) + n);

// v1 carts keep their machines, renovations, room and money.
function migrate(old) {
  const s = fresh();
  s.cash = s.run = s.life = old.cash || 0;
  s.dp = old.dp || 0;
  for (const i of [0, 1, 3, 5, 6]) if (i <= old.main) s.lv[i] = 10;
  for (const i of old.side || []) s.lv[i] = 10;
  s.shop = old.shop ?? 10;
  s.staff = old.staff || 0;
  s.rank = old.rank || 0;
  s.cafe = old.cafe || 0;
  if ((old.mods || []).includes("Milk")) s.recipes.push(6);
  if ((old.mods || []).includes("Ice")) s.recipes.push(4);
  s.open = old.cafe || (s.shop >= 12 && s.rank >= 5 && s.staff >= 4) ? 1 : 0;
  s.items = [...(old.items || [])];
  s.sound = old.sound !== false;
  s.stats = { cups: old.count || 0, orders: old.orders || 0, opened: s.open };
  s.order.n = old.orders || 0;
  s.nextGift = s.stats.cups + 25;
  s.jar = Object.values({ ...old.tray, a: 0 }).reduce((n, x) => n + (x.cents || 0), 0) / 100 +
    Object.values(old.receipts || {}).reduce((n, x) => n + (x.cents || 0), 0) / 100;
  s.time = old.time || Date.now();
  return s;
}
// Never let a damaged or hand-edited save break the game.
function revive(text) {
  const data = JSON.parse(text);
  if (!data || data.v !== 2 || !Array.isArray(data.lv)) throw Error("Not a save");
  const base = fresh(),
    s = Object.assign(fresh(), data);
  for (const k of Object.keys(base)) {
    const want = base[k];
    if (typeof want === "number" && !Number.isFinite(s[k])) s[k] = want;
    if (Array.isArray(want) !== Array.isArray(s[k]) || typeof want !== typeof s[k]) s[k] = want;
  }
  s.lv = base.lv.map((n, i) => Math.max(n, Math.floor(+s.lv[i]) || 0));
  s.timers = base.timers.map((n, i) => +s.timers[i] || 0);
  s.place = Math.min(places.length - 1, Math.max(0, Math.floor(s.place)));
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
  for (const [k, list] of [["items", furniture], ["wear", aprons], ["coats", cats], ["towns", places], ["claimed", goals], ["recipes", recipes]])
    s[k] = [...new Set(s[k])].filter((i) => list[i]);
  for (const k of ["apron", "coat"]) if (!s[k === "coat" ? "coats" : "wear"].includes(s[k])) s[k] = 0;
  for (const k of ["n", "goal", "got"]) if (!Number.isFinite(s.order[k])) s.order = base.order;
  if (!["auto", "day", "dusk", "night"].includes(s.sky)) s.sky = "auto";
  return s;
}
function load() {
  try {
    const now = localStorage.getItem(key);
    if (now) return revive(now);
  } catch (e) {
    localStorage.setItem(key + ".broken", localStorage.getItem(key));
  }
  try {
    const old = JSON.parse(localStorage.getItem(oldKey));
    if (old) return migrate(old);
  } catch (e) {}
  return fresh();
}
let save = load();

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
    1.15 ** save.shop * (1 + save.staff) * (1 + save.rank * 0.5) *
    (save.open ? 3 : 1) * 1.5 ** save.cafe
  );
}
function lifeMult() {
  return (
    1.5 ** perk("blend") * (1 + save.allBeans * 0.1) * places[save.place][2] *
    (1 + allHearts() * 0.02) * (1 + save.items.length * 0.05) *
    (1 + save.claimed.length * 0.02)
  );
}
const mult = () => shopMult() * lifeMult();
function cupPrice(i) {
  return (
    stations[i][3] * (perk("mile") ? 2.2 : 2) ** milestoneCount(save.lv[i]) *
    (save.recipes.includes(i) ? 3 : 1) * mult()
  );
}
const stationRate = (i) => (save.lv[i] * cupPrice(i)) / stations[i][2];
const perSecond = () => stations.reduce((n, _, i) => n + (owned(i) ? stationRate(i) : 0), 0);
const cupsPerSecond = () => stations.reduce((n, s, i) => n + save.lv[i] / s[2], 0);

const boostKinds = ["pour", "rush", "gold"];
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

const discount = () => 0.92 ** perk("barter") * machineScale();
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
const recipeCost = (i) => stations[i][4] * 90 * machineScale();
const perkCost = (p) => Math.ceil(p[4] * p[5] ** perk(p[0]));

function gainCash(n) {
  save.cash += n;
  save.run += n;
  save.life += n;
}
function sellCups(n) {
  count("cups", n);
  save.order.got = Math.min(save.order.goal, save.order.got + n);
}
// Finished brews become stock for the queue. Away sales are paid straight in.
function earn(offline = false) {
  const now = Date.now(),
    from = Math.min(save.time, now),
    seconds = (now - from) / 1000;
  save.time = now;
  if (!seconds) return 0;
  const extra = boostOver(from, now) * (offline ? 1 + perk("night") * 0.5 : 1);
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
  const drink = Object.keys(save.stock)[0];
  if (!drink) return null;
  const { n, v } = save.stock[drink];
  delete save.stock[drink];
  sellCups(n);
  save.jar += v;
  return { drink, n, paid: v };
}
function collect() {
  const n = save.jar;
  save.jar = 0;
  gainCash(n);
  return n;
}
const tapValue = () => (1 + perSecond() * 0.12) * 2 ** perk("fingers") * boostNow();

function orderReward() {
  const n = save.order.n;
  return {
    name: orderNames[n % orderNames.length],
    cash: Math.max(15 + n * 10, perSecond() * 75) * 2 ** perk("word"),
    dp: n % 5 === 4 ? 1 : 0,
  };
}
function claimOrder() {
  if (save.order.got < save.order.goal) return null;
  const prize = orderReward();
  gainCash(prize.cash);
  save.dp += prize.dp;
  count("orders");
  const n = save.order.n + 1;
  // Sized to take about a minute and a half at the current pace.
  save.order = { n, got: 0, goal: Math.ceil(Math.max(8 + n * 3, cupsPerSecond() * (60 + (n % 5) * 15))) };
  return prize;
}

// Every move is to a busier town: shop prices and bean targets scale up with it.
let townStep = 18,
  machineStep = 2.5;
// The climb eases after the fifth town so there is always a next one.
const easing = () => Math.min(4, save.trips) + Math.max(0, save.trips - 4) * 0.6;
const townScale = () => townStep ** easing();
const machineScale = () => machineStep ** easing();
const shopPrice = (n) => n * townScale();
const beanUnit = () => 400e9 * townScale();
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
  for (const k of ["cash", "run", "timers", "recipes", "staff", "rank", "open", "cafe", "stock", "jar", "boosts", "meter"])
    save[k] = base[k];
  save.collector = perk("tips");
  save.shop = Math.min(12, perk("blue") * 3);
  save.lv = base.lv.map((n, i) => (i <= perk("seed") * 1.5 && perk("seed") ? 5 * perk("seed") + 5 : n));
  save.order = { n: save.order.n, got: 0, goal: 10 };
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

const units = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
function short(n) {
  if (n < 1000) return n < 100 && n % 1 > 0.004 ? n.toFixed(2) : String(Math.floor(n + 0.0001));
  let e = Math.min(units.length - 1, Math.floor(Math.log10(n) / 3)),
    m = n / 1000 ** e;
  if (m >= 1000 && e < units.length - 1) (m /= 1000), e++;
  if (m >= 1e6) return n.toExponential(2).replace("+", "");
  // Round down: never show a price as affordable when it isn't.
  const d = m >= 100 ? 0 : m >= 10 ? 1 : 2;
  return (Math.floor(m * 10 ** d + 1e-7) / 10 ** d).toFixed(d) + units[e];
}
const cash = (n) => "$" + short(n);
