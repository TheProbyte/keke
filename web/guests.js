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
// Some people only ever order one thing.
const theirDrink = (id, drink, person) => (person?.special ? person.special : id === 1 ? "Espresso" : id === 32 ? "Beer" : drink);
// New faces turn up slowly as you serve. The plaza has its own crowd, and each town
// after it brings a few more, who keep coming along from then on.
// Her dad comes early on, and Ben with the first friends.
const turnUp = (id) => ({ 27: 3.5, 44: 3.6, 43: 6.5, 28: 8.5 })[id] ?? id;
function guestPool(everyone = false) {
  const visits = Object.values(save.visits).reduce((n, v) => n + v, 0),
    here = stat("served" + save.place),
    // Whoever is singing today isn’t in line as well.
    plazaFolk = regulars.map((_, i) => i).filter((i) => regulars[i][8] === 0 && !(i === 0 && today() === "music")).sort((a, b) => turnUp(a) - turnUp(b)),
    along = regulars.map((_, i) => i).filter((i) => regulars[i][8] > 0 && regulars[i][8] < save.place && save.visits[i]),
    locals = regulars.map((_, i) => i).filter((i) => save.place && regulars[i][8] === save.place);
  if (everyone) return [...plazaFolk, ...along, ...locals];
  return [
    ...plazaFolk.slice(0, 3 + Math.floor(Math.sqrt(visits / 1.6))),
    ...along,
    ...locals.filter((id, i) => i < 1 + Math.floor(Math.sqrt(here / 40)) || save.visits[id]),
  ];
}
function nextGuest() {
  const special = specialGuest();
  if (special !== null) return special;
  // Couples come together.
  const other = couples[lastGuest];
  if (other !== undefined && lastGuest === waiting.at(-1)?.id && ![...waiting, ...leaving].some((p) => p.id === other)) return (lastGuest = other);
  const pool = guestPool(),
    busy = [...waiting, ...leaving].map((p) => p.id).concat(onShift() ? 3 : [], driving(), browser(), atRoad() || slide?.to ? roadFolk() : []),
    away = (id) => id !== lastGuest && !busy.includes(id) && (id !== 42 || (cindyDue() && Math.random() < 0.2)) && (id !== 45 || steveDue()),
    free = pool.filter(away),
    unmet = free.filter((id) => !save.visits[id]);
  // Nobody is ever on screen twice. If all the usual faces are here already, the
  // next new one comes early; if truly everyone is, the line waits a moment.
  const locals = free.filter((id) => save.place && regulars[id][8] === save.place),
    from = unmet.length && Math.random() < 0.5 ? unmet : locals.length && Math.random() < 0.35 ? locals : free.length ? free : guestPool(true).filter(away).slice(0, 1);
  if (!from.length) return null;
  const id = from[Math.floor(Math.random() * from.length)];
  if (id === 45) steveNext = Date.now() + 12 * 60e3;
  // Nana always gets there first, so Papa stands on her right.
  return (lastGuest = id === 43 && !busy.includes(6) ? 6 : id);
}
// Something from the kitchen with it, for two guests out of three
const treatFor = (id) => id === "santa" ? "cookie" : (!save.decor || !save.open || id === "critic" || (id + save.stats.cups) % 3 === 0 ? "" : save.decor > 1 && (id + Math.floor(save.stats.cups / 3)) % 2 ? "burrito" : "cookie");
// Little ones take up space too, and people leave Morgan some extra.
const roomFor = (i) => (kidsOf(waiting[i - 1].id).length ? 8 : waiting[i - 1].id === 36 && waiting[i].id !== 35 ? 7 : 0);
const hushLines = ["Everybody stand up straight.", "It got quiet all of a sudden.", "Act busy. Act busy.", "Nobody mention the foam."];
function lineGoesQuiet(person, t) {
  const behind = waiting.find((p) => p !== person && p.id !== 35 && typeof p.id === "number" && !p.walking);
  if (!behind || inRush() || someoneTalks(t)) return;
  const text = hushLines[Math.floor(Math.random() * hushLines.length)];
  behind.saying = { text, until: t + readingTime(text) };
}
const inRush = () => save.boosts.rush?.until > Date.now();
// One guest at a time to begin with; a real line only once there's a menu.
const withPartner = () => waiting.length > 0 && couples[waiting.at(-1).id] !== undefined && !waiting.some((p) => p.id === couples[waiting.at(-1).id]) && ![...leaving].some((p) => p.id === couples[waiting.at(-1).id]);
const lineSize = () => {
  const kinds = save.lv.filter(Boolean).length;
  return (withPartner() ? 1 : 0) + (kinds >= 6 ? 3 : kinds >= 3 ? 2 : 1) + (today() === "sunday" ? 1 : 0);
};
// Umbrellas go up when the rain starts and come down when it stops.
const brollyStage = (person) => Math.ceil(person.brolly * 3);
const walkSpeed = () => (brisk() ? 52 : inRush() ? 36 : 26);
// Room for one person, elbows included.
const elbow = 28;
const stepLength = 20;
function updateGuests(t, dt) {
  const go = walkSpeed() * dt;
  guestClock += dt;
  const door = Math.min(125, W / 2 + 16);
  // Nobody comes in on top of whoever is still walking up.
  if (t >= nextArrival && waiting.length < lineSize() && !(waiting.at(-1)?.x > door - elbow)) {
    const id = nextGuest();
    if (id !== null) {
      waiting.push({ id, x: door, stride: 0, readyAt: 0, special: wantsSpecial(id) ? special()[0] : "", brolly: raining() ? 1 : 0, flowers: id === 3 && flowersDue() ? 1 + Math.floor(Math.random() * bunches.length) : 0 });
      guestAhead(id);
      if (!home && !menu) sfx.bell();
    }
    nextArrival = t + (withPartner() ? 900 : inRush() || brisk() ? 2200 : 4200);
  }
  for (const person of [...waiting, ...leaving])
    person.brolly = Math.max(0, Math.min(1, (person.brolly || 0) + (raining() ? dt : -dt) * 4));
  const cafe = inside();
  // The one just served steps away before the next one steps up.
  const last = leaving.at(-1),
    clear = last && last.x > -40 ? last.x + elbow : -1e3;
  waiting.forEach((person, i) => {
    let stop = i ? Math.max(16, waiting[i - 1].stop ?? 16) + 33 + roomFor(i) : 16;
    person.stop = stop;
    if (cafe) {
      if (person.orderUntil && t >= person.orderUntil) person.ordered = true;
      const base = person.ordered ? pickup : register;
      stop = Math.min(person.x, i ? Math.max(base, waiting[i - 1].x + 34 + roomFor(i)) : base);
    }
    if (person.id === 36 && (person.orderUntil || person.readyAt) && !person.hushed) person.hushed = true, lineGoesQuiet(person, t);
    // Everyone has their own pace, but nobody walks through the one in front.
    const next = cheering(person) ? person.x : Math.min(person.x, Math.max(stop, person.x - go * paceOf(person.id), i ? waiting[i - 1].x + elbow : clear));
    // Steps follow the ground covered, so feet never slide.
    person.stride += (person.x - next) / stepLength;
    person.still = person.x - next > dt * 2 ? 0 : (person.still ?? 1) + dt;
    person.x = next;
    person.walking = person.x > stop;
    if (cafe && !person.ordered) {
      if (person.x === register && !person.orderUntil) {
        person.orderUntil = t + (hasNote(person.id) ? 6000 : papasHello(person) ? 3500 : person.flowers ? 2400 : inRush() || brisk() ? 300 : 1200);
        if (hasNote(person.id) || person.flowers || papasHello(person) || chatty(t, person.id)) speakUp(person, t, 0);
      }
    } else if (!i && !person.walking && !person.readyAt) {
      const note = hasNote(person.id),
        hello = papasHello(person),
        spoke = (note || person.flowers || hello || chatty(t, person.id)) && speakUp(person, t, 0);
      person.readyAt = t + (note ? 6000 : hello ? 3500 : person.flowers ? 2400 : inRush() || brisk() ? 300 : spoke ? 1100 : 550);
    }
  });
  const first = waiting[0];
  if (first?.readyAt && t >= first.readyAt) {
    const payment = serveOne();
    if (payment) {
      waiting.shift();
      const served = { ...first, flowers: 0, treat: treatFor(first.id), drink: theirDrink(first.id, payment.drink, first), time: t, from: first.x };
      leaving.push(served);
      if (cardOf?.person === first) cardOf.person = served;
      guestAhead(first.id, { holding: served.drink, treat: treatFor(first.id) });
      if (first.id === 26) takePhoto(waiting.map((p) => p.id));
      if (first.id === 0 && crewAt("bar")?.id === "hunter" && !onShift()) hearts((first.x + 15) / 2, 190, 2);
      // Keke lights up when it's Papa.
      if (first.id === 43 && !home && !menu) hearts(inside() ? 0 : kekeX(), barTop - 44, 4);
      welcomeGuest(first.id);
      friendHelps(first.id);
      if (first.special) {
        // A bit extra for the drink of the month
        const more = payment.paid * 0.25;
        gainCash(more);
        payment.paid += more;
        count("specials");
      }
      if (first.id === "santa") santaGift(first.x);
      if (first.id === 42) bigTip(first.x);
      if (first.id === "critic") takeGift(first.x, 200, "Five stars!");
      sale(payment, first.x);
      if (first.flowers) giveFlowers(first);
    }
  }
  leaving.forEach((person, i) => {
    const age = t - person.time;
    if (age < 700) return;
    if (age > 1500 && !person.sipped) {
      person.sipped = true;
      if (!home && !menu && !panel) sfx.sip();
    }
    // Nobody overtakes on the way out either.
    const ahead = i ? leaving[i - 1].x + elbow : -1e3,
      pace = cheering(person) ? 0 : Math.max(0, Math.min(go * paceOf(person.id), person.x - ahead));
    person.still = pace > dt * 2 ? 0 : (person.still ?? 1) + dt;
    person.x -= pace;
    person.stride += pace / stepLength;
  });
  for (const person of [...waiting, ...leaving]) kidsAlong(person, dt);
  moveCard();
  while (leaving.length && leaving[0].x < -W / 2 - (leaving[0].kids ? 42 : 24)) leaving.shift();
}
function welcomeGuest(id) {
  count("served" + save.place);
  if (unlocked("rush")) save.meter = Math.min(1, save.meter + 0.008 * rushPace());
  if (regulars[id]) befriend(id);
}
function befriend(id) {
  const before = heartsOf(id),
    isNew = !save.visits[id];
  save.visits[id] = (save.visits[id] || 0) + 1;
  const after = heartsOf(id);
  if (after === before) return;
  // Only the moments worth stopping for: a new face, or a true friend.
  if (inRush()) return;
  if (isNew) notice("New guest: " + nameOf(id), portrait(id));
  else if (after > 2) notice(nameOf(id) + " " + "♥".repeat(after), portrait(id));
  else return;
  if (!home && !panel && !someoneTalks(performance.now())) hearts(16, 205, 3);
}
function sale({ paid }, x) {
  lastSale = performance.now();
  if (home || menu || (panel && panel !== "Upgrade")) return;
  // The amount shows under the total; over their head there would be words.
  if (!someoneTalks(performance.now())) tossCoin(x, guestY() - 40);
  if (panel || inRush()) return;
}
const cheering = (person) => performance.now() - person.cheer < 690;
const guestY = () => (atRoad() ? 272 : inside() ? 256 : 252);
// Those on their way out walk a little nearer to us.
const farOf = (person) => (person.time === undefined ? 0 : Math.min(12, (person.from - person.x) * 0.2));
function queue(t) {
  const y = guestY(),
    all = kidSprites(t);
  for (const person of leaving) {
    const age = t - person.time,
      cheers = age > 700 && cheering(person),
      mode = age < 700 || cheers ? "happy" : person.still > 0.12 ? "idle" : "walk",
      with_ = { seconds: guestClock, holding: person.drink, treat: person.treat, brolly: brollyStage(person) };
    all.push([y + farOf(person), () => guest(person.id, person.x, y + farOf(person), mode, cheers ? Math.max(0, t - person.cheer) / 700 : mode === "happy" ? age / 700 : mode === "walk" ? person.stride : guestClock, with_)]);
  }
  [...waiting].reverse().forEach((person) => {
    const near = person === waiting[0],
      // Whoever moves takes steps, and whoever is held up stands still.
      steps = person.still < 0.12,
      cheers = !steps && cheering(person),
      mode = steps ? "walk" : near ? (person.orderUntil && !person.ordered ? "order" : "idle") : "look";
    all.push([y + (near ? 0 : 3), () => guest(person.id, person.x, y + (near ? 0 : 3), patting(person) && !steps ? "pat" : cheers ? "happy" : mode, steps ? person.stride : cheers ? Math.max(0, t - person.cheer) / 700 : guestClock, { seconds: guestClock, flowers: person.flowers, brolly: brollyStage(person) })]);
  });
  all.sort((a, b) => a[0] - b[0]);
  for (floorPass of ["mirror", "body"]) for (const [, draw] of all) draw();
  floorPass = "";
  // What the next guest would like.
  const first = waiting[0];
  if (first && !inRush() && !first.walking && !patting(first) && !someoneTalks(t) && (!inside() || !first.ordered))
    speech(Math.min(W / 2 - 20, first.x + (first.brolly ? 27 : 17)), y - 54, theirDrink(first.id, Object.keys(save.stock)[0] || "Black Coffee", first));
  for (const person of [...leaving, ...waiting])
    if (person.saying?.until > t) {
      noteSeen(person, 1 / 60);
      talkBubble(person.x, y - (person.brolly ? 78 : 62), person.saying.text);
    }
}
// A name tag at their feet: that it worked, and how close the next heart is.
let cardTimer = 0;
let cardOf = null;
function moveCard() {
  const el = cardOf && document.querySelector("#hi");
  if (!el || slide) return el?.remove(), void (cardOf = null);
  const half = cardOf.half;
  el.style.left = Math.max(half, Math.min(innerWidth - half, toClient(cardOf.person.x, 0)[0])).toFixed(1) + "px";
}
function helloCard(person, more) {
  document.querySelector("#hi")?.remove();
  clearTimeout(cardTimer);
  const { id } = person,
    known = regulars[id],
    el = node("");
  el.id = "hi";
  el.innerHTML = "<b></b>";
  el.firstChild.textContent = !known ? (id === "santa" ? "Hi, Santa!" : "Hi, critic!") : more ? "Hi, " + nameOf(id) + "!" : nameOf(id);
  if (known) {
    const n = save.visits[id],
      have = heartsOf(id),
      from = heartVisits[have - 1] || 0,
      share = (v) => Math.max(0, Math.min(100, ((v - from) / (heartVisits[have] - from)) * 100)),
      bar = node(heartVisits.map((_, i) => '<i class="' + (i < have ? "full" : i === have ? "part" : "") + '">♥</i>').join(""), "line"),
      part = bar.querySelector(".part"),
      left = heartVisits[have] - n;
    el.append(bar, node(more ? "<u>✓</u> +" + more + (more > 1 ? " visits" : " visit") + (left > 0 ? " · next ♥ in " + left : "") : "Already said hi" + (left > 0 ? " · next ♥ in " + left : ""), "small"));
    if (part) {
      part.style.setProperty("--full", share(n) + "%");
      if (more && !calm) part.animate([{ "--full": share(n - more) + "%", scale: 1 }, { scale: 1.5, offset: 0.6 }, { "--full": share(n) + "%", scale: 1 }], { duration: 600, delay: 200, easing: "ease-out", fill: "backwards" });
    }
  }
  document.body.append(el);
  const y = toClient(0, guestY() + 7)[1];
  // It goes along with them.
  cardOf = { person, half: el.offsetWidth / 2 + 8 };
  moveCard();
  // On a short screen it stops short of the buttons.
  el.style.top = Math.min(y, document.querySelector("footer").getBoundingClientRect().top - el.offsetHeight + 24) + "px";
  cardTimer = setTimeout(() => el.remove(), 2300);
}
// Tap anyone in sight to say hello: waiting, walking up or on the way out. Once per visit, it counts as an extra one.
const personAt = (x, y) => (y < guestY() - 60 || y > guestY() + 14 ? undefined : [...waiting, ...leaving].filter((p) => Math.abs(p.x - x) < 17).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]);
function greet(x, y) {
  const person = personAt(x, y);
  return person && sayHello(person);
}
// A ring and a few hearts to both sides: whoever was tapped has noticed.
function noticed(x, y, n = 5) {
  ring(x, y, "#ffffff", 24);
  if (!calm) for (let i = 0; i < n; i++) add("heart", x + (i % 2 ? 9 : -9), y - 4, { vx: (i % 2 ? 1 : -1) * (16 + Math.random() * 16), vy: -16 - Math.random() * 16, life: 1 + Math.random() * 0.3, wait: Math.random() * 0.12 });
}
function sayHello(person, talks = true) {
  const now = performance.now(),
    here = !home;
  // They stop for it, then go on their way.
  person.still = 1;
  // They light up every time, so you know it was them you tapped.
  person.cheer = now;
  noticed(person.x, guestY() - 26, person.greeted ? 0 : 5);
  if (person.greeted) {
    // They always have something else to say.
    if (here && talks && !(person.saying?.until > now + 400)) speakUp(person, now);
    sfx.pop();
    helloCard(person, 0);
    return true;
  }
  person.greeted = true;
  lastHello = now;
  if (here && talks) speakUp(person, now);
  sfx.pop();
  buzz(12);
  count("hellos");
  if (here && giftOpen("date")) takeGift(person.x, guestY() - 40, todayPlan().title);
  const more = today() === "sunday" ? 2 : 1;
  if (regulars[person.id]) for (let i = more; i > 0; i--) befriend(person.id);
  helloCard(person, more);
  return true;
}
