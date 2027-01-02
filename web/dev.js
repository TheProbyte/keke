// Behind the scenes: go anywhere, set anything, mend a save that got stuck, and take back
// whatever went wrong. Every change keeps a copy of the save from right before it.

// ---- Taking it back. The copies outlive closing the game.
const devKey = "keke-undo", devMost = 12;
function devPast() {
  try { return JSON.parse(localStorage.getItem(devKey)) || []; } catch { return []; }
}
function devKeep(what) {
  const past = [...devPast(), { what, at: Date.now(), save: JSON.stringify(save) }].slice(-devMost);
  // A full phone keeps fewer of them.
  while (past.length) try { return localStorage.setItem(devKey, JSON.stringify(past)); } catch { past.shift(); }
}
function devUndo() {
  const past = devPast(), last = past.pop();
  if (!last) return sfx.no();
  restore(revive(last.save));
  localStorage.setItem(devKey, JSON.stringify(past));
  openPanel("Dev settings");
  notice("Undone: " + last.what);
}
const ago = (at) => { const m = Math.round((Date.now() - at) / 60e3); return m < 1 ? "just now" : m < 90 ? m + " min ago" : m < 2880 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " days ago"; };

// ---- "1.5M", "20 Qa" or a plain number
function readNumber(text) {
  const [, digits, unit] = String(text).replace(/[$,\s]/g, "").match(/^(\d*\.?\d+(?:e\+?\d+)?)([a-z]*)$/i) || [];
  if (!digits) return NaN;
  const at = unit ? [units.indexOf(unit), units.findIndex((u) => u.toLowerCase() === unit.toLowerCase())].find((i) => i > 0) : 0;
  return at === undefined ? NaN : Math.min(1e300, +digits * 1000 ** at);
}

// ---- Going places
// Another town without selling the shop: machines, money and prices come along. The
// know-how of every town left this way waits there.
function devTown(i, clean) {
  (save.kept ??= {})[save.place] = save.local;
  save.place = i;
  if (!save.towns.includes(i)) save.towns.push(i);
  save.local = clean ? {} : save.kept[i] || {};
  delete save.kept[i];
  if (!clean) return;
  // Like after a normal move, only without the beans
  const base = fresh();
  for (const k of ["cash", "run", "timers", "recipes", "staff", "rank", "open", "cafe", "decor", "roof", "stock", "jar", "boosts", "meter", "kettle", "brew", "shop", "lv"]) save[k] = base[k];
  save.climb = 1, save.climb = climbFor(), save.owed = 0;
}
// The road up to and including this stop. What's skipped is filled in the way somebody
// playing would have left it, so prices further on still fit.
function devStop(n) {
  if (!unlocked("road")) unlockFeature("road");
  const r_ = save.road, till = r_.cash;
  while (r_.open <= n) {
    const s = r_.stops.at(-1);
    if (s) s.lv = [Math.max(s.lv[0], 53), Math.max(s.lv[1], r_.open === 8 ? 50 : 39)], s.t = 5;
    while (busReady() && busParts[r_.bus][2] < r_.open - 1) r_.bus++;
    if (r_.open === 8) r_.ended = 1;
    r_.cash = 1e300;
    if (!openStop()) break;
  }
  r_.cash = till;
  r_.at = Math.min(r_.stops.length - 1, n < r_.open - 1 && n < 8 ? n : r_.stops.length - 1);
  farCache = null, roadNow = null;
}
// Straight there, whatever page or place you were on
function devArrive(where) {
  closePanel();
  if (slide) endSlide();
  menu = false;
  golden = null, bits = [];
  if (where === "road") settleIn();
  else (home = false), openShop(), page();
  paintLayers(false);
  shownCash = save.cash;
  persist(), hudNow();
}

// ---- Making it whole again
function devMend() {
  const before = JSON.parse(JSON.stringify(save)), now = Date.now();
  let s = revive(JSON.stringify(save));
  for (const k of ["cash", "run", "life", "beans", "allBeans", "dp"]) s[k] = Math.max(0, Math.min(1e300, +s[k] || 0));
  s.allBeans = Math.max(s.allBeans, s.beans);
  // Clocks that point too far ahead, as after changing the phone's date
  for (const k of ["oven", "tray", "spilt"]) if (s[k] > now + 864e5) s[k] = 0;
  if (s.time > now) s.time = now;
  if (s.bakery.at > now) s.bakery.at = now;
  if (s.road.time > now) s.road.time = now;
  if (s.trip.until > now + 2 * 864e5) s.trip.until = now;
  for (const k in s.boosts) if (!(s.boosts[k]?.until < now + 864e5) || !(s.boosts[k].mult > 0)) delete s.boosts[k];
  s.timers = s.timers.map((t) => (t >= 0 && t < 1e4 ? t : 0));
  s.meter = Math.max(0, Math.min(1, s.meter));
  if (!s.towns.includes(s.place)) s.towns.push(s.place);
  if (s.road.open && s.road.stops.length !== Math.min(9, s.road.open)) s.road.open = Math.max(1, s.road.stops.length);
  const keep = save;
  save = s;
  if (save.order.goal > 0 === false || save.order.goal > orderSize(save.order.n) * 50) save.order = { n: save.order.n, got: 0, goal: orderSize(save.order.n) };
  // A stop priced for sales that aren't there any more is priced again.
  save.road.stops.forEach((stop, i) => { if (i && !(stop.u > 0 && stop.u < 1e300)) stop.u = Math.max(1, roadRate()); });
  save = keep;
  return [s, Object.keys(s).filter((k) => JSON.stringify(s[k]) !== JSON.stringify(before[k]))];
}

// ---- The sheet
let devPage = "go";
const devPages = [["go", "Go to"], ["set", "Money"], ["town", "Shop"], ["road", "Road"], ["fix", "Fix"]];
// Three numbers first. It stays open while in use and for five minutes after.
const devPin = "135";
let devOpenUntil = 0;
function pinPage(list) {
  let typed = "";
  const dots = node("<i></i>".repeat(devPin.length), "pindots"), pad = node("", "pinpad");
  const show = () => dots.childNodes.forEach((dot, i) => dot.classList.toggle("on", i < typed.length));
  for (const n of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"]) {
    if (!n) { pad.append(node("")); continue; }
    const b = button(n, () => {
      typed = n === "⌫" ? typed.slice(0, -1) : typed + n;
      show();
      if (typed.length < devPin.length) return sfx.click();
      if (typed === devPin) return (devOpenUntil = Date.now() + 3e5), sfx.shiny(), openPanel("Dev settings");
      typed = "";
      sfx.no();
      setTimeout(show, 200);
    });
    b.setAttribute("aria-label", n === "⌫" ? "Delete" : n);
    pad.append(b);
  }
  list.append(node("Enter the code", "empty"), dots, pad);
}
sheets["Dev settings"] = (list) => {
  if (Date.now() > devOpenUntil) return pinPage(list);
  devOpenUntil = Math.max(devOpenUntil, Date.now() + 3e5);
  const tabs = node("", "tabs");
  for (const [id, label] of devPages) tabs.append(button(label, () => ((devPage = id), sfx.click(), ($("article").scrollTop = 0), openPanel("Dev settings")), devPage === id ? "on" : ""));
  $("#tools").append(tabs);
  const last = devPast().at(-1);
  if (last) {
    const row = node("<div><b>Undo</b><small></small></div>", "row");
    row.querySelector("small").textContent = last.what + ", " + ago(last.at) + ". Goes back to exactly how it was then.";
    row.append(button("Undo", devUndo, "buy")), list.append(row);
  } else list.append(node("These change the real save. Every change can be undone here, the last " + devMost + " of them.", "empty"));
  const tool = {
    title: (text) => list.append(node(text, "title")),
    // Change something and stay on the page
    act: (label, act, note) => {
      const row = node("<div><b>" + label + "</b>" + (note ? "<small>" + note + "</small>" : "") + "</div>", "row"), b = button("Do it", () => { devKeep(label); const said = act(); persist(); hudNow(); sfx.buy(4); if (panel === "Dev settings") reopen(); if (said !== false) notice(said || label + ": done"); }, "buy");
      b.setAttribute("aria-label", label);
      row.append(b), list.append(row);
    },
    go: (label, note, here, act) => {
      const row = node("<div><b>" + label + "</b><small>" + note + "</small></div>", "row" + (here ? " have" : "")), b = button(here ? "Here" : "Go", () => { devKeep("went to " + label); devArrive(act()); notice(label); }, "buy");
      b.setAttribute("aria-label", "Go to " + label);
      row.append(b), list.append(row);
      return row;
    },
    // A number to type in
    field: (label, get, set, { most = 1e300, money = false, whole = true, least = 0 } = {}) => {
      const row = node("<div><b>" + label + "</b><small></small></div>", "row dev"), box = document.createElement("input"), small = row.querySelector("small");
      small.textContent = "Now " + (money ? cash(get()) : short(get())) + (most < 1000 ? " of " + most : "");
      box.setAttribute("aria-label", label);
      box.placeholder = money ? "1.5M" : "0";
      box.autocomplete = "off";
      box.enterKeyHint = "done";
      const put = () => {
        let v = readNumber(box.value);
        if (!Number.isFinite(v)) return sfx.no(), notice("Type a number, like 250 or 1.5M");
        v = Math.max(least, Math.min(most, whole ? Math.floor(v) : v));
        devKeep(label + " to " + (money ? cash(v) : short(v)));
        set(v), persist(), hudNow(), sfx.buy(4), box.blur(), reopen(), notice(label + ": " + (money ? cash(v) : short(v)));
      };
      box.onkeydown = (e) => e.key === "Enter" && put();
      const b = button("Set", put, "buy");
      b.setAttribute("aria-label", "Set " + label);
      row.append(box, b), list.append(row);
    },
  };
  devSheets[devPage](tool, list);
};
const devSheets = {
  go({ title, go }, list) {
    title("Towns");
    list.append(node("The shop comes along as it is: machines, money, beans. “Fresh” starts that town from the first cup, like a normal move.", "empty"));
    places.forEach(([name, line], i) => {
      const here = !home && !menu && save.place === i, row = go(name, save.place === i ? "You’re in this town" : save.towns.includes(i) ? "Been there" : "Not seen yet", here, () => { if (save.place !== i) devTown(i); return false; }), b = button("Fresh", () => { devKeep("fresh start in " + name); devTown(i, true); devArrive(false); notice(name + ", from the first cup"); }, "buy quiet");
      b.setAttribute("aria-label", "Fresh start in " + name);
      row.insertBefore(b, row.lastChild);
    });
    title("On the road");
    list.append(node("Stops on the way there are filled in as if they’d been played.", "empty"));
    roadStops.forEach(({ name }, i) => go(name, i < save.road.open ? "Open" : "Not reached yet", atRoad() && save.road.at === i, () => (devStop(i), "road")));
    const far = Math.max(8, save.road.open - 1);
    if (save.road.open > 8) go(farStop(far).name, "Stop " + (far + 1) + ", the furthest so far", atRoad() && save.road.at === 8, () => (devStop(far), "road"));
    const next = save.road.open > 8 ? far + 1 : 8;
    go(farStop(next).name, "Stop " + (next + 1) + ", beyond Origin Street", false, () => (devStop(next), "road"));
  },
  set({ title, field, act }) {
    title("In town");
    field("Cash", () => save.cash, (v) => (save.cash = v), { money: true });
    act("An hour of sales", () => (gainCash(Math.max(1000, perSecond() * 3600)), "Added"), "On top of what’s there");
    field("Golden Beans", () => save.beans, (v) => { save.allBeans = Math.max(save.allBeans + Math.max(0, v - save.beans), v); save.beans = v; });
    field("Beans ever earned", () => save.allBeans, (v) => (save.allBeans = Math.max(v, save.beans)));
    field("Dream Points", () => save.dp, (v) => (save.dp = v), { most: 1e9 });
    field("Treats next door", () => save.bakery.n, (v) => (save.bakery.n = v));
    title("On the road");
    field("The bus’s till", () => save.road.cash, (v) => (save.road.cash = v), { money: true });
    field("Stamps to spend", stampsLeft, (v) => (save.road.extra = Math.max(0, save.road.extra + v - (stampsMade() - stampsSpent()))), { most: 9999, least: Math.max(0, stampsMade() - save.road.extra - stampsSpent()) });
  },
  town({ title, field, act }) {
    title(places[save.place][0]);
    act("Finish this town", () => {
      save.shop = improvements.length, save.open = 2, save.roof = roofing.length, save.cafe = fittings.length, save.decor = comforts.length, save.staff = Math.max(2, save.staff), save.stats.opened = Math.max(1, stat("opened")), save.kettle = Math.max(save.kettle, 3);
      save.lv = save.lv.map((lv) => Math.max(lv, 25));
      for (let i = 0; localLevels() < 30 && i < 99; i++) { const k = i % locals[save.place].length; save.local[k] = Math.min(10, (save.local[k] || 0) + 1); }
      openShop(), paintLayers(false);
    }, "Shop open and fitted, every machine at 25 or more, ready to move on");
    act("Every machine to 100", () => void (save.lv = save.lv.map((lv) => Math.max(lv, 100))));
    stations.forEach(([name], i) => field(name, () => save.lv[i], (v) => (save.lv[i] = v), { most: 5000, least: i ? 0 : 1 }));
    title("Everything that stays");
    act("Everybody’s a good friend", () => void regulars.forEach((_, id) => { if (!retired(id)) save.visits[id] = Math.max(save.visits[id] || 0, heartVisits[4]); }), "Five hearts with every regular");
    act("Every outfit, coat and piece of furniture", () => { save.wear = aprons.map((_, i) => i), save.coats = sweaters.map((_, i) => i), save.items = furniture.map((_, i) => i); if (save.moved) save.flat = flatPieces.map((_, i) => i); });
    act("One of every van find", () => void finds.forEach((_, i) => (save.finds[i] = Math.max(1, save.finds[i] || 0))));
    title("Bean upgrades");
    perks.forEach(([id, name, , most]) => field(name, () => perk(id), (v) => (save.perks[id] = v), { most: Math.min(most, 9999) }));
  },
  road({ title, field, act }, list) {
    if (!save.road.open) return void list.append(node("The bus hasn’t left yet. Go to a stop first, under “Go to”.", "empty")), act("Send the letter and the keys", () => void (unlocked("road") || unlockFeature("road")));
    const s = roadStop();
    title(stopOf().name);
    stopOf().machines.forEach(([name], k) => field(name, () => s.lv[k], (v) => (s.lv[k] = v), { most: 5000 }));
    field("Things put up here", () => s.t, (v) => (s.t = v), { most: 5 });
    act("Nobody in charge here", () => void (s.boss = -1));
    act("Start this stop over", () => { Object.assign(s, { lv: [0, 0], t: 0, boss: -1 }); roadNow = null; }, "Only this one, for the same prices");
    act("Work out its prices again", () => { const lv = s.lv, t = s.t; s.lv = [0, 0]; s.u = Math.max(1, roadRate()), s.m = roadMult(), s.lv = lv, s.t = t; }, "From what every other stop earns now. For when it’s far too dear or too cheap");
    title("The bus");
    field("Things on the bus", () => save.road.bus, (v) => (save.road.bus = v), { most: busParts.length });
    act("Give all stamps back", () => void (save.road.book = {}), "To spend them differently");
    act(save.road.ended ? "Have the big get-together again" : "Skip the big get-together", () => void (save.road.ended = save.road.ended ? 0 : 1), save.road.ended ? "It comes back once Origin Street is finished" : "Opens the endless road");
  },
  fix({ title, act }, list) {
    title("Something’s wrong");
    act("Check and mend the save", () => { const [s, changed] = devMend(); restore(s); openPanel("Dev settings"); return changed.length ? "Mended: " + changed.join(", ") : "Nothing wrong with it"; }, "Puts right what can’t be: broken numbers, clocks in the future, things that don’t exist");
    act("Clear everything that’s running", () => { save.boosts = {}, save.meter = 0, save.jar = 0, save.stock = {}, save.spilt = save.oven = save.tray = 0, save.timers = save.timers.map(() => 0), save.trip = { kind: -1, until: 0, who: 0 }, save.party = { id: -1, jobs: [] }, save.order = { n: save.order.n, got: 0, goal: orderSize(save.order.n) }; golden = drifter = null; openShop(); }, "Boosts, rush, van, party, big order. Nothing earned is lost");
    act("Unlock every feature", () => void features.forEach(([id]) => unlocked(id) || unlockFeature(id)));
    act("Explain everything again", () => { const known = [...save.intros]; save.intros = known.filter((id) => ["upgrade", "home", "travel", "bakery", "road"].includes(id)); return "Each one comes back when its time comes"; }, "The short notes about new things");
    act("Finish the big order", () => void (save.order.got = Math.max(save.order.got, save.order.goal - 1)), "One cup to go");
    list.append(button("Save code: copy it out or load one", () => openPanel("Back up save"), "action rose"));
    list.append(node("To fix her game from your phone: copy her code here on hers, load it on yours, mend it, and send the new code back. Loading a code can be undone too.", "empty"));
    list.append(button("Close and open the game again", () => (persist(), location.reload()), "action rose"));
    title("Make it happen now");
    const soon = (label, act_) => list.append(button(label, () => { act_(); persist(); hudNow(); }, "action rose"));
    const golden_ = () => unlocked("golden") || unlockFeature("golden");
    soon("A full rush bar", () => ((save.meter = 1), closePanel()));
    soon("A golden bean", () => (golden_(), (nextGolden = 0), closePanel()));
    soon("A special bean", () => (golden_(), sendBean(performance.now(), ["rainbow", "shower", "shy"][stat("cheat") % 3]), count("cheat"), closePanel()));
    soon("The van comes back", () => ((save.trip.until = 1), (vanSeen = false), closePanel()));
    soon("The town’s moment", () => (closePanel(), startMoment()));
    soon("Lulu digs something up", () => (golden_(), (nextDig = 0), closePanel()));
    if (atRoad()) soon("Something happens at this stop", () => (closePanel(), startRoadEvent())), soon("Something drifts by", () => (closePanel(), (nextDrifter = 0)));
  },
};
