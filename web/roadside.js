// Running the road: tapping, what happens at a stop, driving on, and its own sheet with
// the stop, the map, the bus and the stamp book.

// ---- Your own two hands
function roadOnce(x, y) {
  const now = performance.now(), n = roadTap();
  count("taps");
  tapRate(1);
  gainRoad(n);
  roadPulse.at = lastPress = now;
  if (now - (roadPulse.pop || 0) > 110 && bits.length < 60) (roadPulse.pop = now), pop("+" + cash(n), x, y - 14);
  tapSplash(x, y, true);
}
function roadSay(who, text) {
  Object.assign(roadSays, { who, text, until: performance.now() + readingTime(text) });
}
const lastSaid = {};
function pickLine(id, list) {
  const open = list.filter((t) => t !== lastSaid[id]);
  return (lastSaid[id] = open[Math.floor(Math.random() * open.length)]);
}
const bossLines = {
  calm: ["All good here. Take your time.", "Nice and quiet. Just how I like it."], quick: ["Line’s moving! Go, go!", "Done. Next. Done. Next."], funny: ["I told them it’s decaf. It isn’t.", "We’re out of napkins. I’m the napkins now."],
  warm: ["Everybody got a hug today.", "I saved you the good cookie."], strong: ["Carried the whole order in one go.", "Fixed the wheel. And the other wheel."],
};
function tapRoad(x, y) {
  const now = performance.now(), again = lastTaps.some((p) => now - p[2] < 700 && Math.hypot(p[0] - x, p[1] - y) < 26);
  comboAt = now;
  if (tapDrifter(x, y)) return;
  lastTaps = [...lastTaps.filter((p) => now - p[2] < 700), [x, y, now]];
  if (!again) {
    const [dx, dy] = roadDog(), v = roadVisits.find((p) => p.id >= 0 && Math.abs(p.x - x) < 15 && y > p.y - 58 && y < p.y + 8), boss = roadStop().boss, at = roadLook();
    if (Math.abs(x - dx) < 13 && Math.abs(y - dy + 12) < 15) petDog();
    else if (v) sayHello(v);
    else if (Math.abs(x - localSpot[0]) < 15 && y > localSpot[1] - 58 && y < localSpot[1] + 6) {
      const id = roadLocal();
      (roadSays.cheer ??= {})[id] = now;
      noticed(localSpot[0], localSpot[1] - 28, 3), sfx.pop(), roadSay("local", pickLine(id, locals3[id].says)), count("folk_" + id);
    } else if (boss >= 0 && Math.abs(x - bossSpot[0]) < 15 && y > bossSpot[1] - 58 && y < bossSpot[1] + 6) {
      roadSays.boss = now;
      noticed(bossSpot[0], bossSpot[1] - 28, 3), sfx.pop(), roadSay("boss", pickLine("boss", bossLines[knackFor(boss)]));
    } else if (at === 6 && Math.hypot(x - 22, y - 74) < 24) count("moons"), sfx.pop(), pop("Zzz...", 40, 50, "#fff6d8");
    else if (at === 3 && roadStop().t > 1 && Math.abs(x + W / 2 - 18) < 12 && y > 238 && y < 274) count("luckycats"), hearts(-W / 2 + 18, 240, 3), sfx.pop();
    for (const [k, mx] of [[0, -40], [1, 31]]) if (roadStop().lv[k] && Math.abs(x - mx) < 15 && y > 156 && y < 202) roadPulse["up" + k] = now;
  }
  roadOnce(x, y);
  if (now - (roadPulse.said || 0) > 160) (roadPulse.said = now), sfx.tap(++roadPulse.combo);
  buzz(tapBuzz);
}

// ---- Something of its own happens at every stop now and then
let nextRoadEvent = performance.now() + 50e3, roadShown = 0;
const roadPartyOn = () => save.boosts.road?.until > Date.now();
function startRoadEvent() {
  const [name, shout] = stopOf().event, long = book("stay") ? 40 : 25;
  boost("road", 2, long);
  save.road.events++;
  count("event_" + roadLook());
  pop(name + "!", 0, 96, "#ffe45e", name.length < 12 ? 2 : 1);
  roadSay("local", shout);
  sfx.shiny();
  if (!calm) confetti(0, 130, 12);
}
// Something small drifts by under a balloon.
let drifter = null, nextDrifter = performance.now() + 80e3;
function runRoad(now) {
  if (!atRoad() || menu || slide) return void (roadShown = 0);
  roadShown ||= now;
  if (panel || document.hidden) return;
  if (now > nextRoadEvent && now - roadShown > 9000 && !roadPartyOn()) {
    startRoadEvent();
    nextRoadEvent = now + ((190 + Math.random() * 90) * 1000) / (book("radio") ? 2 : 1) / twistOf(save.road.at, "often");
  }
  if (!drifter && now > nextDrifter) drifter = { from: now, way: Math.random() < 0.5 ? 1 : -1, y: 74 + Math.random() * 34 };
}
const drifterAt = (now) => { const k = (now - drifter.from) / 14000; return [drifter.way * (k * (W + 40) - W / 2 - 20), drifter.y + Math.sin(k * 14) * 6, k]; };
function paintDrifter(now) {
  if (!drifter) return;
  const [x, y, k] = drifterAt(now);
  if (k > 1) return void ((drifter = null), (nextDrifter = now + 120e3));
  glow(Math.round(x), Math.round(y), 20, "#fff0a870");
  stamp("drifter", x, y, [-12, -22, 25, 40], (m) => m.ball(0, -12, 7, 8, "#ff7a8a", { gloss: 1 }).limb(0, -4, 0.6, 0, 5, 0.6, "#fff4e4").next().slab(-7, 5, 15, 11, "#c98f58", { corner: 1, gloss: 1 }).dot(-1, 5, 2, 11, solid("#ffd76a")).dot(-7, 9, 15, 2, solid("#ffd76a")));
}
function tapDrifter(x, y) {
  if (!drifter) return false;
  const now = performance.now(), [dx, dy] = drifterAt(now);
  if (Math.abs(x - dx) > 18 || Math.abs(y - dy) > 24) return false;
  drifter = null;
  nextDrifter = now + 150e3 + Math.random() * 60e3;
  const prize = Math.max(20, roadRate() * 60 * (book("found") ? 2 : 1));
  gainRoad(prize);
  count("parcels");
  pop("+" + cash(prize), dx, dy, "#ffe45e", 2);
  sparks(dx, dy, 12), coinStream([dx, dy], "#till", 9), sfx.shiny(), buzz(15);
  return true;
}

// ---- Driving
const plainName = (s) => s.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function driveTo(i, first) {
  if (!$("#wipe").hidden || slide) return;
  if (!first && i === save.road.at) return void goHome("road");
  sfx.travel();
  const where = first ? (save.road.open < 8 ? roadStops[save.road.open] : farStop(save.road.open)) : stopOf(i);
  veil(plainName(where.name), where.line, () => {
    if (first) openStop();
    else save.road.at = i;
    settleIn();
    roadNow = null;
    persist();
  }, () => {
    if (!first) return;
    confetti(0, 130, 26, 120);
    sfx.fanfare();
    if (save.road.open === 1) notice("Everything you put up here stays, forever");
    else if (stopOf().twist) notice(stopOf().twist[1], icon("bus"));
  });
}
// The page as it is on arrival, wherever you came from
function settleIn() {
  for (const v of roadVisits) Object.assign(v, { id: -1, wait: 1 + Math.random() * 5 });
  bits = [], drifter = null, roadSays.until = 0;
  nextRoadEvent = performance.now() + 45e3 + Math.random() * 40e3;
  home = "road";
  menu = false;
  page();
}
function goRoad() {
  if (!roadOpen()) return;
  if (!save.road.open) return driveTo(0, true);
  goHome("road");
}

// ---- The bar at the top and the buttons
const tillBox = node("<b></b><small></small><i></i>", "counter");
tillBox.id = "till";
document.querySelector("header").prepend(tillBox);
iconModels.bus = (m) => { m.slab(-8, -6, 17, 6, "#fff4e2", { corner: 2, gloss: 1 }).next().slab(-8, 0, 17, 5, "#f2b53c", { corner: 1, gloss: 1 }); for (const x of [-6, -1, 4]) m.dot(x, -4, 3, 3, solid("#6fa8c0")); for (const x of [-4, 5]) m.next().ball(x, 5, 2.4, 2.4, "#3a3244").dot(x, 5, 1, 1, solid("#e8edf2")); };
iconModels.stamp = (m) => { m.slab(-6, -7, 13, 15, "#fff6e6", { corner: 0 }).next().slab(-4, -5, 9, 11, "#e4705c", { corner: 1 }); for (let i = -6; i < 8; i += 3) m.dot(i, -8, 1, 1, solid("#d8c4a8")).dot(i, 8, 1, 1, solid("#d8c4a8")); m.dot(-2, -2, 2, 2, solid("#fff6e6")).dot(1, -2, 2, 2, solid("#fff6e6")).dot(-2, 0, 5, 1, solid("#fff6e6")).dot(-1, 1, 3, 1, solid("#fff6e6")).dot(0, 2, 1, 1, solid("#fff6e6")); };
tillBox.insertAdjacentHTML("afterbegin", icon("coin"));
const roadTab_ = button(icon("bus") + "<i hidden></i>", goRoad, "");
roadTab_.id = "open-road";
roadTab_.hidden = true;
roadTab_.setAttribute("aria-label", "The bus");
document.querySelector("#side").append(roadTab_);
let roadNow = null, roadNowAt = 0, roadShownKey = "";
const costOfRoad = (n = roadNow) => (n.cost = n.kind === "machine" ? roadPrice(save.road.at, n.k) : n.kind === "touch" ? touchPrice(save.road.at) : n.kind === "bus" ? busPrice() : nextStopPrice());
const roadStale = (n) => !n || (n.kind === "touch" && roadStop().t >= 5) || (n.kind === "bus" && !busReady()) || (n.kind === "stop" && !nextStopThere()) || (n.kind === "machine" && !machineSeen(save.road.at, n.k));
function chooseRoad() {
  if (!roadStale(roadNow) && (save.road.cash >= costOfRoad() || performance.now() - roadNowAt < 6000)) return;
  roadNowAt = performance.now();
  roadNow = nextRoad();
  if (roadNow) costOfRoad();
}
const roadName = (n) => (n.kind === "machine" ? stopOf().machines[n.k][0] : n.kind === "touch" ? stopOf().touches[roadStop().t] : n.kind === "bus" ? busParts[save.road.bus][0] : save.road.open < 8 ? "Drive on" : "Keep driving");
const roadGives = (n) => {
  if (n.kind === "machine") { const lv = roadStop().lv[n.k]; return !lv ? "Makes " + stopOf().machines[n.k][1].toLowerCase() : milestoneCount(lv + 1) > milestoneCount(lv) ? "Pays double" : "+" + cash((roadBase(save.road.at, n.k, lv + 1) - roadBase(save.road.at, n.k)) * stopShare(save.road.at) * roadMult() * 60) + "/min"; }
  if (n.kind === "touch") return "This stop ×" + touchWorth();
  if (n.kind === "bus") return "Every stop ×" + (book("trunk") ? 1.35 : busTimes);
  return "A new place";
};
const roadArtOf = (n) => (n.kind === "machine" ? roadPicture(stopArts(save.road.at)[n.k], roadStop().lv[n.k]) : n.kind === "touch" ? touchPicture(save.road.at, roadStop().t) : n.kind === "bus" ? partPicture(save.road.bus) : icon("bus"));
// True as long as it can go on.
function buyOnRoad(n = roadNow, quiet = false) {
  if (!n) return false;
  const i = save.road.at, held = isBuying(), name = roadName(n), newOne = n.kind === "machine" && !roadStop().lv[n.k];
  if (n.kind === "stop") return save.road.cash < nextStopPrice() ? (sfx.no(), false) : (driveTo(0, true), false);
  const was = n.kind === "machine" ? marksOf(roadStop().lv[n.k]) : 0;
  if (!(n.kind === "machine" ? buyRoad(i, n.k) : n.kind === "touch" ? buyTouch(i) : buyPart())) return sfx.no(), false;
  if (!held) sfx.buy(n.kind === "machine" ? n.k * 4 + 2 : 7), buzz(8);
  const [x, y] = n.kind === "machine" ? [n.k ? 31 : -40, 180] : n.kind === "bus" ? [0, 150] : [0, 250];
  if (n.kind === "machine") roadPulse["up" + n.k] = performance.now();
  if (atRoad()) for (let k = 0; k < (held ? 2 : 6); k++) add("spark", x + spread(n.kind === "machine" ? 14 : 60), y + spread(10), { vy: -26, life: 0.6, color: "#ffe9a0" });
  if (n.kind !== "machine" || newOne) celebrate(name + "!");
  else if (marksOf(roadStop().lv[n.k]) > was) pop("+1 stamp", x, 130, "#ffb0a0", 1);
  roadNow = null;
  if (!held) hudNow();
  if (!quiet) persist();
  return n.kind === "machine" && !newOne;
}
greenButtons["road-next"] = {
  tap() { chooseRoad(); buyOnRoad(); },
  look(now) {
    if (now > stickyUntil || roadStale(roadNow) || costOfRoad() > save.road.cash) {
      const was = roadNow && roadNow.kind + roadNow.k;
      roadNow = null;
      chooseRoad();
      if (roadNow && roadNow.kind + roadNow.k !== was) stickyUntil = now + 170;
    }
    return roadNow && { id: roadNow.kind + roadNow.k };
  },
  ready: () => costOfRoad() <= save.road.cash,
  // Driving off is worth a press of its own.
  ask: () => roadNow.kind === "stop",
  special: () => roadNow.kind !== "machine" || !roadStop().lv[roadNow.k],
  buy() { const n = roadNow; buyOnRoad(n, true); if (n.kind === "machine" && machineSeen(save.road.at, n.k)) roadNow = n; },
  show: () => roadHud(),
  spot: () => atRoad() && roadNow?.kind === "machine" && [roadNow.k ? 31 : -40, 184],
  cheer() {},
};
function roadDock(f) {
  const row = node("", "actions two"), more = button(icon("bus") + "<span>The road</span><i hidden></i>", () => ((roadPage = "stop"), openPanel("The road")), "action rose");
  more.id = "road-more";
  more.setAttribute("aria-label", "The road");
  row.append(greenButton("road-next"), more);
  f.append(row);
  roadShownKey = "";
  document.documentElement.style.setProperty("--dock", f.offsetHeight + "px");
}
function roadHud() {
  setText($("#till b"), cash(Math.floor(save.road.cash)));
  const left = ((save.boosts.road?.until || 0) - Date.now()) / 1000;
  setText($("#till small"), left > 0 ? "Sales ×2 · " + Math.ceil(left) + "s" : roadRate() ? cash(roadRate() * 60) + "/min" : "Tap to brew");
  setText($("#till i"), "+" + cash(roadTap()) + " a tap");
  tillBox.classList.toggle("hot", left > 0);
  const el = $("#road-next");
  if (!el) return;
  $("#road-more > i").hidden = !roadCalls();
  chooseRoad();
  el.hidden = !roadNow;
  if (!roadNow) return;
  const cost = costOfRoad(), lv = roadNow.kind === "machine" ? roadStop().lv[roadNow.k] : 0,
    id = [roadNow.kind, roadNow.k, save.road.at, roadNow.kind === "touch" ? roadStop().t : roadNow.kind === "bus" ? save.road.bus : lv].join("/");
  if (id !== roadShownKey) {
    const same = roadShownKey.split("/").slice(0, 3).join() === id.split("/").slice(0, 3).join() && lv > 1 && roadTier(lv) === roadTier(lv - 1);
    roadShownKey = id;
    if (same) setText(el.querySelector(".tile em"), "lv " + (lv + 1));
    else rollNext(el, roadArtOf(roadNow) + (lv ? "<em>lv " + (lv + 1) + "</em>" : ""));
    setText(el.querySelector("b"), roadName(roadNow));
    el.setAttribute("aria-label", "Next up: " + roadName(roadNow));
  }
  setText(el.querySelector("span em"), roadGives(roadNow));
  setText(el.querySelector("strong"), cash(cost));
  el.disabled = save.road.cash < cost && buying?.id !== "road-next";
  fill(el, save.road.cash, cost);
}
// Whether there's something to look at: a stamp to spend, nobody in charge, everyone waiting
const canStamp = () => stampBook.some(([id]) => stampOpen(id) && (id === "long" || !book(id)) && stampsLeft() >= stampPrice(id));
const roadCalls = () => canStamp() || (save.road.open > 0 && roadStop().boss < 0 && roadStop().lv[0] > 4) || (streetDone() && !save.road.ended);
// The dot on the tab in town: there's enough for the next stop or a stamp.
const roadTabCalls = () => !save.road.open || canStamp() || (nextStopThere() && save.road.cash >= nextStopPrice()) || (streetDone() && !save.road.ended);

// ---- Little pictures of what's for sale, cut from the real scene: painted with and
// without the thing, and wherever they differ is where it is.
const roadThumbs = new Map();
const roadToDraw = new Map();
const noPicture = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
// Drawn one at a time while nothing else is going on, and put in place when ready
function thumb(id, make) {
  if (!roadThumbs.has(id) && !roadToDraw.has(id)) {
    if (!roadToDraw.size) setTimeout(drawThumb, 40);
    roadToDraw.set(id, make);
  }
  return '<img class="pic" alt="" data-thumb="' + id + '" src="' + (roadThumbs.get(id) || noPicture) + '">';
}
function drawThumb() {
  const [id, make] = roadToDraw.entries().next().value || [];
  if (!id) return;
  if (slide || buying || !$("#wipe").hidden) return void setTimeout(drawThumb, 200);
  let url = noPicture;
  try { url = make(); } catch {}
  roadToDraw.delete(id);
  roadThumbs.set(id, url);
  for (const img of document.querySelectorAll("[data-thumb]")) if (img.dataset.thumb === id) img.src = url;
  if (roadToDraw.size) setTimeout(drawThumb, 40);
}
function paintStop(i, t, extra) {
  const keep = [c, home, shadeNow, lights, panes, save.road.at, save.road.stops[i].t, seed, layers], canvas = document.createElement("canvas");
  canvas.width = W, canvas.height = H;
  c = canvas.getContext("2d"), c.translate(Math.floor(W / 2), 0);
  home = "road", save.road.at = i, save.road.stops[i].t = t, shadeNow = "", farCache = null;
  try { extra(canvas, roadScenes[roadLook(i)], t); } finally { [c, home, shadeNow, lights, panes, save.road.at, , seed, layers] = keep; save.road.stops[i].t = keep[6]; farCache = null; }
  return canvas;
}
// The box in which two pictures differ, cut out of the second and shrunk to fit
function difference(a, b, most = 52) {
  const A = new Uint32Array(a.getContext("2d").getImageData(0, 0, W, H).data.buffer), B = new Uint32Array(b.getContext("2d").getImageData(0, 0, W, H).data.buffer), cols = new Uint16Array(W), rows = new Uint16Array(H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A[y * W + x] !== B[y * W + x]) cols[x]++, rows[y]++;
  // One of a pair is enough: keep the widest run of columns.
  let best = [0, 0], from = -1, gap = 0;
  for (let x = 0; x <= W; x++) { if (x < W && cols[x] > 1) { if (from < 0) from = x; gap = 0; } else if (from >= 0 && (++gap > 5 || x === W)) { if (x - gap - from > best[1] - best[0]) best = [from, x - gap + 1]; from = -1; } }
  const [x0, x1] = best, tall = [];
  for (let y = 0; y < H; y++) { let n = 0; for (let x = x0; x < x1; x++) if (A[y * W + x] !== B[y * W + x]) n++; if (n > 1) tall.push(y); }
  const y0 = tall[0] || 0, y1 = tall.at(-1) || 1, w = x1 - x0, h = y1 - y0 + 1, k = Math.max(1, Math.ceil(Math.max(w, h) / most)), out = document.createElement("canvas");
  out.width = Math.max(1, Math.ceil(w / k)), out.height = Math.max(1, Math.ceil(h / k));
  const g = out.getContext("2d"), img = g.createImageData(out.width, out.height), px = new Uint32Array(img.data.buffer);
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) { const at = (y0 + y * k) * W + x0 + x * k; if (A[at] !== B[at]) px[y * out.width + x] = B[at]; }
  g.putImageData(img, 0, 0);
  return out.toDataURL();
}
const wholeScene = (canvas, scene_, t) => { lights = []; const night = phase() === "night", dusk = phase() === "dusk"; scene_.back(night, dusk, t), scene_.fore(night, dusk, t), lights.forEach((l) => l()), scene_.live(7, false, t); };
const touchPicture = (i, t) => thumb("touch" + roadLook(i) + "/" + t, () => difference(paintStop(i, t, wholeScene), paintStop(i, t + 1, wholeScene)));
const partPicture = (n) => thumb("part" + n + busTone(), () => {
  const was = save.road.bus, make = (k) => { save.road.bus = k; try { return paintStop(0, 0, () => ((lights = []), paintBus(), lights.forEach((l) => l()))); } finally { save.road.bus = was; } };
  if (n === 0) return difference(paintStop(0, 0, () => {}), make(1));
  return difference(make(n), make(n + 1));
});
const stopPicture = (i) => thumb("stop" + stopNumber(i) + "/" + save.road.stops[i].t, () => {
  const all = paintStop(i, save.road.stops[i].t, (canvas, scene_, t) => { wholeScene(canvas, scene_, t); const stop = stopOf(i); if (stop.hue) { const copy = document.createElement("canvas"); copy.width = W, copy.height = H, copy.getContext("2d").drawImage(canvas, 0, 0); c.save(), c.setTransform(1, 0, 0, 1, 0, 0), (c.filter = "hue-rotate(" + stop.hue + "deg)"), c.drawImage(copy, 0, 0), c.restore(); } }), out = document.createElement("canvas");
  out.width = 110, out.height = 80;
  out.getContext("2d").drawImage(all, Math.floor(W / 2) - 74, 76, 148, 108, 0, 0, 110, 80);
  return out.toDataURL();
});

// ---- The sheet
let roadPage = "stop", stampShown = "engine", bossFor = 0;
sheets["The road"] = (list) => {
  if (!save.road.open) return void list.append(node("The bus is parked outside, full of gas.", "empty"));
  const tabs = node("", "tabs");
  for (const [id, label] of [["stop", "This stop"], ["map", "Map"], ["bus", "Bus"], ["stamps", "Stamps"]]) {
    const b = button(label, () => ((roadPage = id), sfx.click(), ($("article").scrollTop = 0), openPanel("The road")), roadPage === id ? "on" : "");
    const dot = document.createElement("i");
    dot.textContent = "!";
    b.append(dot);
    checks.push(() => (dot.hidden = !(id === "stamps" ? canStamp() : id === "stop" ? roadStop().boss < 0 && roadStop().lv[0] > 4 : id === "bus" ? busReady() && save.road.cash >= busPrice() : nextStopThere() && save.road.cash >= nextStopPrice())));
    tabs.append(b);
  }
  $("#tools").append(tabs);
  $("h2").textContent = roadPage === "stop" ? stopOf().name : roadPage === "map" ? "The open road" : roadPage === "bus" ? "The bus" : "Stamp book";
  ({ stop: stopPage, map: mapPage, bus: busPage, stamps: stampPage })[roadPage](list);
};
// A row with a price on it, bought from the till
function roadRow(list, art, name, note, price, act, held) {
  const row = node('<div class="tile">' + art + "</div><div><b>" + name + "</b><small></small></div>", "row"), b = held ? repeatable(button("", () => {}, "buy"), act) : button("", act, "buy");
  b.setAttribute("aria-label", "Buy " + name);
  row.append(b), list.append(row);
  checks.push(() => { setText(row.querySelector("small"), note()); const cost = price(); setText(b, cash(cost)); b.disabled = save.road.cash < cost; fill(b, save.road.cash, cost); });
  return row;
}
const roadShape = () => [save.road.at, save.road.open, save.road.bus, roadStop()?.t, ...(roadStop()?.lv || []).map((lv) => [roadTier(lv), lv > 9])].join();
function boughtOnRoad(n, held) {
  const was = roadShape(), on = buyOnRoad(n, held);
  if (panel && roadShape() !== was) reopen();
  return on;
}
function stopPage(list) {
  const i = save.road.at, s = roadStop(), stop = stopOf();
  list.append(node(stop.line + (stop.twist ? "<br><b>" + stop.twist[0] + ":</b> " + stop.twist[1].toLowerCase() : ""), "empty"));
  const who = s.boss, row = node((who >= 0 ? portrait(who) : icon("Guests")) + "<div><b>" + (who >= 0 ? nameOf(who) + " is in charge" : "Nobody’s in charge yet") + "</b><small>" + (who >= 0 ? knacks[knackFor(who)] + " · this stop ×" + short(bossTimes(i)) + (rightPlace(i, who) ? " · just right here" : "") : "Somebody " + knacks[stop.likes].toLowerCase() + " would do well here") + "</small></div>", "row" + (who < 0 ? " ready" : ""));
  row.append(button(who >= 0 ? "Change" : "Pick", () => ((bossFor = i), openPanel("Who’s in charge?")), "buy")), list.append(row);
  stop.machines.forEach(([name, drink], k) => {
    if (!machineSeen(i, k)) return void list.append(node('<div class="tile">' + icon("lock") + "</div><div><b>" + name + "</b><small>When " + stop.machines[0][0] + " reaches level 10</small></div>", "row locked"));
    const el = roadRow(list, roadPicture(stopArts(i)[k], s.lv[k]) + "<em></em>", name, () => { const lv = s.lv[k]; return !lv ? drink : drink + " · " + cash(roadBase(i, k) * stopShare(i) * roadMult() * 60) + "/min"; }, () => roadPrice(i, k), (held) => boughtOnRoad({ kind: "machine", k }, held), true);
    el.querySelector("small").insertAdjacentHTML("afterend", '<div class="bar"><i></i><span></span></div>');
    checks.push(() => { const lv = s.lv[k], next = roadMarks.find((n) => n > lv), from = [...roadMarks].reverse().find((n) => n <= lv) || 0; setText(el.querySelector("em"), String(lv)); el.querySelector(".bar i").style.width = (next ? ((lv - from) / (next - from)) * 100 : 100) + "%"; setText(el.querySelector(".bar span"), next ? "stamp at level " + next : "All stamps, and still going"); });
  });
  if (s.t < 5) roadRow(list, touchPicture(i, s.t), stop.touches[s.t], () => "This stop ×" + touchWorth() + " · +1 stamp", () => touchPrice(i), () => boughtOnRoad({ kind: "touch", k: 0 }));
  if (s.t) list.append(node("<b>Already here:</b> " + stop.touches.slice(0, s.t).join(", ").replace(/, (?=[^,]*$)/, " and "), "story"));
  if (streetDone() && !save.road.ended) list.append(button("Everybody’s waiting outside", () => openPanel("Everybody came"), "action"));
}
function mapPage(list) {
  list.append(node("All stops together: <b>" + cash(roadRate() * 60) + "</b> a minute, wherever you are. The road adds <b>+" + Math.round((roadHelps() - 1) * 100) + "%</b> to sales in every town.", "empty"));
  const way = node("", "roadmap");
  save.road.stops.forEach((s, i) => {
    const stop = stopOf(i), here = i === save.road.at, b = button(stopPicture(i) + "<div><b>" + stop.name + "</b><small>" + cash(stopRate(i) * 60) + "/min · " + stampsAt(i) + " stamps</small></div>" + (s.boss >= 0 ? portrait(s.boss) : '<span class="nobody">?</span>'), () => { if (here && atRoad()) return void ((roadPage = "stop"), reopen()); driveTo(i); }, here ? "on" : "");
    b.setAttribute("aria-label", (here ? "You are at " : "Drive to ") + stop.name);
    way.append(b);
  });
  if (save.road.open > 9) way.lastChild.before(node("… and " + (save.road.open - 9) + " more along the way, all still selling", "past"));
  list.append(way);
  const n = save.road.open;
  if (!nextStopThere()) list.append(node(icon("bus") + "<div><b>The end of the road?</b><small>Put up everything on Origin Street and get both machines to level 50. " + (streetDone() ? "They’re all here!" : "Then look outside.") + "</small></div>", "row" + (streetDone() ? " ready" : ""))), streetDone() && list.append(button("Everybody’s waiting outside", () => openPanel("Everybody came"), "action"));
  else roadRow(list, icon("bus"), n < 8 ? (n < 7 ? "The next stop" : "The last stop") : "Keep driving", () => (n < 8 ? roadStops[n].line : "Somewhere nobody’s been: " + farStop(n).name), nextStopPrice, () => buyOnRoad({ kind: "stop", k: 0 }));
}
function busPage(list) {
  const n = save.road.bus, worth = book("trunk") ? 1.35 : busTimes;
  list.append(node("Every piece makes every stop earn ×" + worth + (n ? " · ×" + short(worth ** n) + " so far" : ""), "empty"));
  if (busReady()) roadRow(list, partPicture(n), busParts[n][0], () => busParts[n][1], () => busPrice(), () => boughtOnRoad({ kind: "bus", k: 0 }));
  else if (busParts[n]) list.append(node(icon("lock") + "<div><b>" + busParts[n][0] + "</b><small>They sell those further down the road</small></div>", "row locked"));
  else list.append(node("There isn’t a spot left on her. She’s perfect.", "empty"));
  if (n) {
    const set = node("", "swatches");
    busColors.forEach(([name, tone], k) => { const b = button("", () => { save.road.paint = k; sfx.pop(); persist(); reopen(); }, k === save.road.paint ? "on" : ""); b.style.background = tone; b.setAttribute("aria-label", "Paint it " + name); set.append(b); });
    list.append(node("Paint", "title"), set);
    const grid = node("", "parts");
    for (let k = 0; k < n; k++) grid.append(node(partPicture(k) + "<small>" + busParts[k][0] + "</small>"));
    list.append(node(n + " of " + busParts.length, "title"), grid);
  }
}
function stampPage(list) {
  list.append(node("Everything you do at a stop earns stamps. You have <b>" + stampsLeft() + "</b> to spend. Pick your way down: the last page opens when any one road is finished.", "empty"));
  const [id, name, does] = stampBook.find((s) => s[0] === stampShown), done = book(id) && id !== "long", el = node("<div><b>" + (stampOpen(id) ? name : "Not there yet") + (id === "long" && book(id) ? " ×" + book(id) : "") + "</b><small>" + (stampOpen(id) ? does : "Finish the one before it first") + "</small></div>", "row stampinfo"),
    b = button(done ? "Yours" : icon("stamp") + stampPrice(id), () => { if (!buyStamp(id)) return sfx.no(); sfx.shiny(); buzz(12); persist(); const next = stampBook.find((s) => s[4].includes(id)); if (next && id !== "long") stampShown = next[0]; reopen(); notice(name + ": " + does.toLowerCase()); }, "buy");
  b.disabled = done || !stampOpen(id) || stampsLeft() < stampPrice(id);
  el.append(b), list.append(el);
  const map = node("", "stampmap");
  for (const name of ["Fast lane", "Good company", "Scenic route"]) map.append(node(name, "way"));
  for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) {
    const it = stampBook.find((s) => s[5] === col && s[6] === row);
    if (!it) continue;
    const [id, name] = it, have = book(id), open = stampOpen(id), b = button(icon(have ? "check" : open ? "stamp" : "lock") + "<b>" + (open || have ? name : "???") + "</b>" + (have && id !== "long" ? "" : "<small>" + stampPrice(id) + "</small>"), () => ((stampShown = id), sfx.click(), reopen()), (have ? "have " : open ? "open " : "") + (stampShown === id ? "on" : "") + (id === "long" ? " last" : ""));
    b.setAttribute("aria-label", name);
    map.append(b);
  }
  list.append(map);
}
sheets["Who’s in charge?"] = (list) => {
  if (!save.road.open) return void list.append(node("The bus is parked outside, full of gas.", "empty"));
  const i = bossFor, stop = stopOf(i), folk = Object.keys(save.visits).map(Number).filter((id) => !retired(id) && save.visits[id] > 0).sort((a, b) => bossTimes(i, b) - bossTimes(i, a) || a - b);
  list.append(node("<b>" + stop.name + "</b> likes somebody " + knacks[stop.likes].toLowerCase() + ". The fonder they are of you, the better it goes.", "empty"));
  if (!folk.length) list.append(node("Say hello to a few regulars in town first.", "empty"));
  folk.forEach((id) => {
    const at = save.road.stops.findIndex((s) => s.boss === id), row = node(portrait(id) + "<div><b>" + nameOf(id) + "</b>" + heartRow(id) + "<small>" + (rightPlace(i, id) ? "<b>" + knacks[knackFor(id)] + "</b>" : knacks[knackFor(id)]) + (at >= 0 && at !== i ? " · now at " + stopOf(at).name : "") + "</small></div>", "row" + (at === i ? " have" : rightPlace(i, id) ? " ready" : "")), b = button(at === i ? "Here" : "×" + short(bossTimes(i, id)), () => { putInCharge(i, id); for (const v of roadVisits) if (v.id === id) Object.assign(v, { id: -1, wait: 3 }); sfx.fanfare(); roadSays.boss = performance.now(); roadPage = "stop"; persist(); openPanel("The road"); }, "buy");
    b.disabled = at === i;
    b.setAttribute("aria-label", "Put " + nameOf(id) + " in charge");
    row.append(b), list.append(row);
  });
};

// ---- Everybody on one picture, on the street where it began
function everybody() {
  const folk = regulars.map((_, id) => id).filter((id) => !retired(id) && save.visits[id] > 0), all = [...folk, ...crew.map((w) => w.id)], gap = 27, wide = Math.max(7, Math.ceil(Math.sqrt((all.length + 2) * 1.5)) | 1), rows = Math.ceil((all.length + 2) / wide), canvas = document.createElement("canvas"), keep = [c, home, shadeNow, floorPass, lights, save.sky];
  canvas.width = wide * gap + 30, canvas.height = 89 + rows * 27;
  c = canvas.getContext("2d"), home = "road", shadeNow = "", floorPass = "body", save.sky = "dusk";
  try {
    const scene_ = paintStop(7, 5, wholeScene), w = canvas.width;
    c.imageSmoothingEnabled = false;
    c.drawImage(scene_, 0, 40, W, 176, 0, 0, w, Math.round((176 * w) / W) - 40);
    for (let y = 92; y < canvas.height; y += 7) r(0, y, w, 7, (y / 7) % 2 ? "#d9b89a" : "#e0c2a4");
    let n = 0;
    // The front row is for the four who live together, in the middle.
    const spots = [];
    // Whoever doesn't fill a row stands in the middle of the last one at the back.
    const spare = all.length + 2 - (rows - 1) * wide;
    for (let row = 0; row < rows; row++) for (let k = 0, many = row ? wide : spare; k < many; k++) spots.push([w / 2 + (k - (many - 1) / 2) * gap + (rows > 1 ? (row % 2 ? 5 : -5) : 0), 104 + row * 27]);
    const mid = spots.length - 1 - (wide >> 1);
    spots.forEach(([x, y], at) => {
      if (at === mid) stamp("allkeke" + save.apron, x, y, [-34, -60, 68, 62], (m) => kekeModel(m, "cheer", 2, false));
      else if (at === mid - 1 && all.includes(3)) guest(3, x, y, "happy", 0.45, { seconds: 1.5 });
      else if (at === mid + 1) stamp("alllulu" + save.coat, x, y, [-20, -34, 44, 37], (m) => dogModel(m, "sit", 2, true));
      else { while (all[n] === 3) n++; const id = all[n++]; if (id === undefined) return; if (typeof id === "number") guest(id, x, y, n % 3 ? "happy" : "idle", 0.5, { seconds: 1.5 }); else stamp("allcrew" + id, x, y, [-34, -64, 66, 66], (m) => figure(m, crew.find((w_) => w_.id === id).look, { ...rest, eyes: "happy", mouth: "open", handR: [13, -31] })); }
    });
  } finally { [c, home, shadeNow, floorPass, lights, save.sky] = keep; }
  return canvas.toDataURL();
}
sheets["Everybody came"] = (list) => {
  if (!save.road.open) return void list.append(node("The bus is parked outside, full of gas.", "empty"));
  list.append(node('<img alt="Everyone together on Origin Street" src="' + everybody() + '">', "everybody"));
  list.append(node("One little tent, a whole lot of towns, eight stops, and every single one of them still remembers their first cup.", "story"));
  if (save.road.ended) return void list.append(button("Back", closePanel, "action"));
  list.append(node("From now on everything on the road sells <b>twice</b> as much. And the road goes on, for as long as you like.", "story"));
  list.append(button("Thank you, everybody", () => { save.road.ended = 1; roadNow = null; persist(); closePanel(); confetti(0, 130, 60, 150), hearts(0, 180, 14), sfx.fanfare(); }, "action"));
};
