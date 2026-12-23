// The queue. Guests arrive on their own, take everything that's ready and pay.
const waiting = [],
  leaving = [];
let nextArrival = 0,
  guestClock = 0,
  lastGuest = -1;
function openShop() {
  waiting.length = leaving.length = 0;
  nextArrival = 0;
  lastSale = -1e4;
}
// New faces turn up as you serve. Each town brings three of its own.
function guestPool() {
  const visits = Object.values(save.visits).reduce((n, v) => n + v, 0),
    here = stat("served" + save.place),
    plazaFolk = regulars.map((_, i) => i).filter((i) => regulars[i][8] === 0),
    locals = regulars.map((_, i) => i).filter((i) => save.place && regulars[i][8] === save.place);
  return [
    ...plazaFolk.slice(0, 4 + Math.floor(Math.sqrt(visits / 5))),
    ...locals.slice(0, here ? 1 + Math.floor(Math.sqrt(here / 25)) : 1),
  ];
}
function nextGuest() {
  const pool = guestPool(),
    busy = [...waiting, ...leaving].map((p) => p.id),
    free = pool.filter((id) => id !== lastGuest && !busy.includes(id)),
    unmet = free.filter((id) => !save.visits[id]);
  const from = unmet.length && Math.random() < 0.5 ? unmet : free.length ? free : pool;
  return (lastGuest = from[Math.floor(Math.random() * from.length)]);
}
const inRush = () => save.boosts.rush?.until > Date.now();
function updateGuests(t, dt) {
  const hot = inRush(),
    pace = dt * 1000 * (hot ? 0.17 : 0.075),
    lanes = hot ? 4 : Math.min(3, 1 + save.lv.filter(Boolean).length),
    ready = Object.keys(save.stock).length;
  guestClock += dt * (hot ? 1.8 : 1);
  if (t >= nextArrival && waiting.length < lanes) {
    waiting.push({ id: nextGuest(), n: Math.random() * 6, x: Math.min(125, W / 2 + 14), readyAt: 0 });
    nextArrival = t + (hot ? 260 : ready > 1 ? 950 : 1500);
  }
  const cafe = inside();
  waiting.forEach((person, i) => {
    let stop = 6 + 31 * i;
    if (cafe) {
      if (person.orderUntil && t >= person.orderUntil) person.ordered = true;
      const base = person.ordered ? pickup : register;
      stop = Math.min(person.x, i ? Math.max(base, waiting[i - 1].x + 32) : base);
    }
    person.x = Math.max(stop, person.x - pace);
    person.walking = person.x > stop;
    if (cafe && !person.ordered) {
      if (person.x === register && !person.orderUntil) person.orderUntil = t + (hot ? 120 : 480);
    } else if (!i && !person.walking && !person.readyAt) person.readyAt = t + (hot ? 60 : 320);
  });
  const first = waiting[0];
  if (first?.readyAt && t >= first.readyAt) {
    const payment = serveOne();
    if (payment) {
      waiting.shift();
      leaving.push({ ...first, drink: payment.drink, time: t });
      welcomeGuest(first.id);
      sale(payment, first.x);
      nextArrival = Math.min(nextArrival, t + 200);
    }
  }
  while (leaving.length && t - leaving[0].time > 3000) leaving.shift();
}
function welcomeGuest(id) {
  const before = heartsOf(id),
    isNew = !save.visits[id];
  save.visits[id] = (save.visits[id] || 0) + 1;
  count("served" + save.place);
  save.meter = Math.min(1, save.meter + 0.008);
  const after = heartsOf(id);
  if (after === before) return;
  if (isNew) notice(regulars[id][0] + " is now a regular!", portrait(id));
  else notice(regulars[id][0] + " · " + "♥".repeat(after), portrait(id));
  if (!home && !panel) hearts(6, 205, 7);
  sfx.shiny();
}
function sale({ paid, n }, x) {
  lastSale = performance.now();
  if (home || menu) return;
  if (panel && panel !== "Upgrade") return;
  const at = [inside() ? pickup : x + 2, 178];
  pop("+" + cash(paid), at[0], at[1] - 4, "#fff3a6");
  if (panel) return;
  coinStream(at, "#collect", Math.min(4, 1 + Math.floor(Math.log10(n + 1) * 2)));
  sfx.sale();
}
function queue(t) {
  const y = inside() ? 252 : 235;
  for (const person of leaving) {
    const age = t - person.time,
      distance = Math.max(0, age - 380) * (inRush() ? 0.13 : 0.08);
    guest(person.id, person.x - distance, y + Math.min(16, distance * 0.3), distance > 0, guestClock,
      inside() && age < 380 ? null : person.drink, person.n);
  }
  for (const person of waiting)
    guest(person.id, person.x, inside() ? y : y + Math.min(20, person.x * 0.29), person.walking, guestClock, null, person.n);
  const drink = Object.keys(save.stock)[0];
  if (!drink) return;
  const n = save.stock[drink].n;
  if (inside()) {
    if (waiting.some((p) => p.orderUntil && !p.ordered)) speech(Math.min(70, W / 2 - 17), 205, drink, n);
  } else if (waiting[0]?.readyAt) speech(34, 184 + Math.sin(t / 440), drink, n);
}
// Tap someone in line to say hello. It nudges the rush meter once per visit.
function greet(x, y) {
  const top = inside() ? 210 : 195;
  if (y < top || y > top + 65) return false;
  const person = waiting.find((p) => Math.abs(p.x - x) < 13);
  if (!person || person.greeted) return false;
  person.greeted = true;
  save.meter = Math.min(1, save.meter + 0.04);
  hearts(person.x, top + 4, 4);
  sfx.perfect(person.id % 5);
  buzz(12);
  return true;
}
const portraits = {};
function portrait(id, known = true) {
  const slot = id + (known ? "" : "?");
  if (portraits[slot]) return portraits[slot];
  const img = document.createElement("canvas"),
    before = c;
  img.width = 30;
  img.height = 32;
  c = img.getContext("2d");
  c.translate(15, 43);
  guestLook(id);
  if (!known) {
    c.globalCompositeOperation = "source-atop";
    r(-20, -50, 50, 60, "#b98f74");
  }
  c = before;
  return (portraits[slot] = '<img alt="" class="portrait" src="' + img.toDataURL() + '">');
}
