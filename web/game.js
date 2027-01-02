// Screens, the heads-up display, input and the main loop.
const $ = (q) => document.querySelector(q);
let menu = true,
  home = false,
  away = { money: 0, cups: 0, time: "" },
  shownCash = save.cash,
  lastSave = 0;

function persist() {
  lastSave = performance.now();
  localStorage.setItem(key, JSON.stringify(save));
}

// ---- Painting
function resize() {
  H = Math.min(410, Math.max(390, Math.floor((182 * innerHeight) / innerWidth)));
  W = Math.ceil((innerWidth * H) / innerHeight);
  const wide = Math.round(innerWidth * devicePixelRatio),
    tall = Math.round(innerHeight * devicePixelRatio),
    zoom = Math.round(tall / H),
    whole = zoom > 0 && wide / zoom >= 168 && tall / zoom >= 384 && tall / zoom <= 415;
  if (whole) {
    W = Math.ceil(wide / zoom);
    H = Math.ceil(tall / zoom);
  }
  outputWidth = whole ? W * zoom : wide;
  outputHeight = whole ? H * zoom : tall;
  unit = outputWidth / W / devicePixelRatio;
  // The art keeps its big pixels, but things that move may stop between them.
  fine = coarse ? 1 : zoom > 4 && zoom % 2 === 0 ? zoom / 2 : Math.max(1, Math.min(7, zoom));
  // Every pixel is a whole number of the phone's own, so its graphics chip can do the
  // enlarging while it puts the page together. Otherwise it's done here, at full size.
  const light = whole && zoom % fine === 0;
  for (const canvas of [scene, fx]) {
    canvas.width = light ? W * fine : wide;
    canvas.height = light ? H * fine : tall;
    // By a transform: a width in CSS pixels gets rounded, and a row of pixels with it.
    canvas.style.width = light ? canvas.width + "px" : "";
    canvas.style.height = light ? canvas.height + "px" : "";
    canvas.style.transform = light ? "scale(" + zoom / fine / devicePixelRatio + ")" : "";
    canvas.getContext("2d", canvas === scene ? { alpha: false } : undefined).imageSmoothingEnabled = false;
  }
  dense = devicePixelRatio;
  if (light) {
    dense *= (W * fine) / outputWidth;
    outputWidth = W * fine;
    outputHeight = H * fine;
  }
  for (const canvas of [frame, fxFrame]) {
    canvas.width = W * fine;
    canvas.height = H * fine;
    const g = canvas.getContext("2d");
    g.scale(fine, fine);
    g.translate(Math.floor(W / 2), 0);
    g.imageSmoothingEnabled = false;
  }
  logo();
  measureFloor();
  for (const there of [false, true, "bakery", "road"]) if (there !== home) pages[there].seen = "";
  paintLayers(false);
}
const layerKey = () => [home, phase(), save.place, menu, save.open, save.roof, dressKey(), racked().join("+"), inside() && [1, 3, 7].filter(owned).join("+"), home === true && roomKey(), atBakery() && bakeKey(), atRoad() && roadKey()].join();
function paintLayers(fade) {
  layers.oldBack = fade ? layers.back : null;
  layers.oldFront = fade ? layers.front : null;
  layers.near = null;
  layers.fade = fade ? 0 : 1;
  layers.seen = layerKey();
  const roof = onRoof() && !home && !menu;
  for (const name of roof ? ["back", "front", "near"] : ["back", "front"]) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    layers[name] = canvas;
    c = canvas.getContext("2d");
    c.translate(Math.floor(W / 2), 0);
    if (home) {
      if (name === "back") atRoad() ? roadRoom(canvas) : atBakery() ? bakeryRoom() : room();
    } else if (roof) {
      if (name === "back") roofBack();
      else name === "front" ? roofFront(canvas) : roofNear(canvas);
    } else if (inside() && !menu) {
      if (name === "back") interior();
      else shopFront(canvas);
    } else if (name === "back") {
        heaven.on = true;
        paintTown();
        heaven.on = false;
        paintRainbow();
        standBack();
      }
    else (paintStand(), standOut(canvas));
  }
  c = ctx;
}
// By day everything is bright at once, so the town steps back behind a light haze
// and the shade under the tent gets deeper. At night the lamps do this by themselves.
function standBack() {
  if (menu || phase() === "night") return;
  const haze = phase() === "day" ? "#e3edf2" : "#f6c9b4";
  for (let y = 56; y < 206; y += 2) r(-W, y, W * 2, 2, haze + Math.round(116 * Math.min(1, (y - 56) / 40, (206 - y) / 26)).toString(16).padStart(2, "0"));
}
// A thin dark line and a soft shadow all around the stand, against what's behind it.
function standOut(canvas) {
  const shape = document.createElement("canvas");
  shape.width = W;
  shape.height = H;
  const g = shape.getContext("2d");
  g.drawImage(canvas, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#2f1c33";
  g.fillRect(0, 0, W, H);
  const left = -Math.floor(W / 2);
  c.save();
  c.beginPath();
  c.rect(-W, 0, W * 2, 200);
  c.clip();
  c.globalCompositeOperation = "destination-over";
  for (const [x, y, alpha] of [[-1, 0, 0.5], [1, 0, 0.5], [0, -1, 0.5], [0, 1, 0.5], [2, 2, 0.26], [3, 3, 0.18], [4, 4, 0.12]]) {
    c.globalAlpha = alpha;
    c.drawImage(shape, left + x, y);
  }
  c.restore();
}
// top: nothing is painted above this line, so don't spend time on it.
function stampLayer(name, old, top = 0) {
  const left = -Math.floor(W / 2),
    lay = (img) => c.drawImage(img, 0, top, W, H - top, left, top, W, H - top);
  if (layers[old]) lay(layers[old]);
  c.globalAlpha = layers.fade;
  lay(layers[name]);
  c.globalAlpha = 1;
}
const lightNow = () => (atRoad() ? ({ dusk: "dusk", night: "lantern" }[phase()] || "") : atBakery() ? (phase() === "night" ? "inside" : "") : home ? "" : underRoof() && !menu ? (phase() === "night" ? "inside" : "") : save.place !== 4 && !farTown()?.dark && phase() !== "day" ? (farTown()?.bright ? "dusk" : phase()) : "");
function paint(t, dt) {
  const s = t / 1000,
    inShop = inside() && !menu && !home,
    roof = inShop && onRoof();
  if (layers.seen !== layerKey()) paintLayers(true);
  if (layers.fade < 1) {
    layers.fade = Math.min(1, layers.fade + dt * (layers.oldBack ? 1.4 : 9));
    if (layers.fade === 1) layers.oldBack = layers.oldFront = null;
  }
  c = ctx;
  if (fun) return paintFun(s, dt);
  shadeNow = "";
  airTime = calm ? 0 : s;
  wetNow = home || inShop ? 0 : wetness();
  stampLayer("back", "oldBack");
  if (atBakery() || atRoad()) {
    shadeNow = lightNow();
    if (atRoad()) paintRoad(s, dt);
    else paintBakery(s, dt);
    shadeNow = "";
    showTalk();
    return;
  }
  if (home) {
    paintRoom(s, dt);
    shadeNow = "";
    motes(s);
    showTalk();
    return;
  }
  // The Moon is lit the same all day.
  shadeNow = lightNow();
  if (roof) {
    driftClouds(s, layers.fade);
    blow("back");
    // The town carries on down there, behind the railing
    c.save(), c.beginPath(), c.rect(-W, 0, W * 2, 186), c.clip();
    townLife(s), paintWhale(s);
    c.restore();
    stampLayer("front", "oldFront");
    roofLive(s);
    originFrame(s, t);
  } else if (inShop) (originFrame(s, t), motes(s));
  else {
    driftClouds(s, layers.fade);
    blow("back");
    townLife(s);
    stampLayer("front", "oldFront");
    blow("front");
    bunting();
    water(s);
    paintCart(s);
    if (!menu) paintWhale(s);
  }
  moveDog(dt, s);
  bedBack(bedSpot());
  if (!lulu.inBed) bedFront(bedSpot());
  if (!digging()) dog(lulu.x, lulu.y, s, lulu.face, lulu.mood, lulu.stride);
  if (lulu.inBed) bedFront(bedSpot());
  if (hiding()) chalkboard();
  if (!menu) {
    paintDay(s, false);
    floorHand(s);
    // The board on the pavement is nearer than whoever passes behind it.
    if (!inShop && save.staff > 1) chalkboard();
    queue(t);
    if (digging()) paintDig(true), dog(lulu.x, lulu.y, s, lulu.face, lulu.mood, lulu.stride), paintDig(false);
    paintDay(s, true);
    if (!inShop) paintVan(s);
    // The shop's furniture along the front stands nearest to us.
    if (roof) layers.near && (c.globalAlpha = layers.fade, c.drawImage(layers.near, 0, 220, W, H - 220, -Math.floor(W / 2), 220, W, H - 220), c.globalAlpha = 1, roofFire(s));
    else if (inShop && save.decor >= 4) stampLayer("front", "oldFront", layers.oldFront ? 0 : 220);
    paintStaffTalk(t);
  }
  shadeNow = "";
  if (!inShop || roof) {
    daylight();
    weather(s);
    if (phase() === "night" && save.place !== 3 && save.place !== 7 && !farTown()?.bright) fireflies(s);
  }
  if (!menu) paintParty(s);
  if (inRush() && !menu) paintRush();
  if (!menu) paintGolden(performance.now());
  paintFlash();
  showTalk();
}
// A rush warms the light a little. Nothing flashes.
function paintRush() {
  r(-W, 0, W * 2, H, "#ffb02e18");
  if (Math.random() < 0.05) add("spark", spread(W / 2), 150 + spread(60), { vy: -14, life: 0.9, color: "#ffe9a0" });
}
// ---- Updates. The Android shell looks for one and calls updateReady; the player
// decides when to download it.
let newVersion = "",
  lastPeek = -1e9;
function peekForUpdate() {
  if (performance.now() - lastPeek < 6 * 3600e3) return;
  lastPeek = performance.now();
  window.KekeUpdates?.peek?.();
}
function updateReady(version) {
  newVersion = version;
  showUpdate();
  if (panel === "Settings") reopen();
}
function getUpdate() {
  persist();
  window.KekeUpdates.check();
}
function showUpdate() {
  $("#gear").classList.toggle("news", !!newVersion && !home);
  if (!newVersion || !menu || $("#update")) return;
  const b = button(icon("Upgrade") + "<span>Update ready</span>", getUpdate);
  b.id = "update";
  $("footer").append(b);
}

// ---- Screens
// Where the buttons begin, in game pixels. Asking the browser is slow, so not each frame.
let floorLine = 330;
function measureFloor() {
  const f = $("footer");
  floorLine = (f.offsetTop || innerHeight) / unit;
}
// quick: only the page changes, nothing on it, so what is painted already still holds.
function page(quick) {
  layers = pages[home];
  waveAt = arrivedAt = performance.now();
  closePanel();
  endFun();
  document.body.className = menu ? "menu" : atRoad() ? "play road" : atBakery() ? "play bakery" : home ? "home" : "play";
  showVisit();
  const f = $("footer");
  f.replaceChildren();
  $("#brand").hidden = !menu;
  const gear = $("#gear");
  gear.innerHTML = home ? icon(home !== true ? "cup" : "Home") + "<span>Back</span>" : icon("gear");
  gear.setAttribute("aria-label", home ? "Back to work" : "Settings");
  gear.onclick = () => {
    if (home) goHome(false);
    else openPanel("Settings");
  };
  if (menu) {
    const play = button(wordmark(stat("cups") ? "Open up!" : "Play", 3, true), () => {
      openShop();
      menu = false;
      nextGolden = Math.max(nextGolden, performance.now() + 60000);
      lastIntro = performance.now() - 40000;
      page();
      if (away.money > 0) openPanel("Welcome back");
      else if (treatReady()) openPanel("Daily treat");
    }, "action play");
    play.setAttribute("aria-label", "Play");
    f.append(play);
  } else if (atRoad()) roadDock(f);
  else if (atBakery()) bakeryDock(f);
  else if (home) {
    f.append(node("", "pair"));
    f.firstChild.append(
      button(icon("star") + "Furnish", () => openPanel("Furnish"), "action"),
      button(icon("heart") + "Wardrobe", () => openPanel("Wardrobe"), "action rose"),
      button(icon("ball") + "Play", () => openPanel("Play"), "action mint"),
    );
  } else dock();
  showUpdate();
  if (!quick) resize();
  else if (layers.seen !== layerKey()) paintLayers(false);
  hudNow();
}
// The bottom bar holds only what you've met so far.
const dockKey = () => save.intros.join();
let dockSeen = "",
  arrivedAt = 0;
function dock() {
  const f = $("footer"),
    arrived = dockSeen && save.intros[save.intros.length - 1];
  dockSeen = dockKey() || "none";
  f.replaceChildren();
  if (unlocked("rush")) {
    const rush = button("<i></i><span></span>", startRush, "rush");
    rush.id = "rush";
    rush.setAttribute("aria-label", "Coffee Rush");
    f.append(rush);
  }
  const next = greenButton("next");
  const row = node("", "actions" + (unlocked("pour") ? " two" : ""));
  row.append(next);
  if (unlocked("pour")) row.append(pourControl());
  f.append(row);
  const nav = document.createElement("nav");
  for (const [name, id] of [["Upgrade", "upgrade"], ["Guests", "guests"], ["Goals", "goals"], ["Home", "home"], ["Travel", "travel"]]) {
    if (!unlocked(id) && !(id === "travel" && unlocked("trips"))) continue;
    const b = button(icon(name) + "<span>" + name + "</span><i hidden></i>", () => {
      if (name === "Home") {
        goHome(true);
        if (!stat("swipes") && homecomings < 3 && !calm) notice("You can swipe sideways to go home and back");
      } else if (panel === name) closePanel();
      else openPanel(name);
    }, id === arrived ? "fresh" : "");
    b.id = "nav-" + id;
    b.dataset.panel = name === "Home" ? "" : name;
    b.setAttribute("aria-label", name);
    nav.append(b);
  }
  if (nav.children.length) f.append(nav);
  nextShown = "";
  document.documentElement.style.setProperty("--dock", f.offsetHeight + "px");
}
// ---- The big button: always the smartest thing to buy
let nextUp = null,
  nextAt = 0,
  nextShown = "";
function chooseNext() {
  // Stay on one suggestion while you save for it, but don't be stubborn.
  if (nextUp && (save.cash >= nextUp.cost || performance.now() - nextAt < 8000)) return;
  nextAt = performance.now();
  nextUp = bestBuy();
}
function buyNext() {
  chooseNext();
  if (!nextUp) return;
  if (nextUp.station !== undefined) buyStation(nextUp.station, $("#next"), 1);
  else {
    const item = cartUpgrades().find((u) => u.id === nextUp.id);
    if (item) buyUpgrade(item);
    else nextUp = null;
  }
  chooseNext();
}
function showNext() {
  chooseNext();
  const el = $("#next");
  if (!el || !nextUp) return;
  const i = nextUp.station,
    item = i === undefined && cartUpgrades().find((u) => u.id === nextUp.id);
  if (i === undefined && !item) return (nextUp = null);
  nextUp.cost = item ? item.cost : costOf(i);
  const id = nextUp.id + (item ? item.name : owned(i));
  if (id !== nextShown) {
    nextShown = id;
    rollNext(el, item ? upgradePicture(item.id) : machinePicture(i) + (owned(i) ? "<em></em>" : ""));
  }
  const name = item ? item.name : stations[i][0],
    lv = save.lv[i];
  setText(el.querySelector("b"), name);
  // Its next level sits on the picture, as it does in the Upgrade list.
  const tag = el.querySelector(".tile em");
  if (tag) setText(tag, "lv " + (lv + 1));
  setText(el.querySelector("span em"), item ? item.desc.split(" · ").pop().replace(/^.* pays/, "Drink pays").replace(/all sales/i, "Sales").replace(/×\S+ → /, "") : !lv ? "Brews on its own" : nextMilestone(lv) === lv + 1 ? "Pays double" : "+" + cash(levelGain(i) * 60) + "/min");
  setText(el.querySelector("strong"), cash(nextUp.cost));
  el.setAttribute("aria-label", "Next up: " + name);
  el.disabled = nextUp.cost > save.cash && buying?.id !== "next";
  fill(el, save.cash, nextUp.cost);
}

// ---- HUD, refreshed ten times a second
function badge(id, n) {
  const el = $(id + " > i");
  if (!el) return;
  el.hidden = !n;
  setText(el, String(n));
}
// Small enough for the counters up top: 950, 1.2K, 18K, 4.5M
function brief(n) {
  if (n < 1000) return String(n);
  const e = Math.min(units.length - 1, Math.floor(Math.log10(n) / 3)),
    m = n / 1000 ** e;
  return (m < 10 ? Math.floor(m * 10) / 10 : Math.floor(m)) + units[e];
}
function hudNow() {
  measureFloor();
  setText($("#dream span"), brief(save.dp));
  $("#beans").hidden = !save.allBeans;
  setText($("#beans span"), brief(save.beans));
  $("header").className = save.allBeans ? "tight" : "";
  $("#dream").hidden = !home && !unlocked("goals") && !save.dp;
  bakeryTab.hidden = menu || !!home || !bakeryOpen();
  roadTab_.hidden = menu || !!home || !roadOpen();
  if (atBakery()) bakeryHud();
  if (atRoad()) roadHud();
  if (menu || home) return coach();
  bakeryTab.lastChild.hidden = !bakeryCalls();
  roadTab_.lastChild.hidden = !roadOpen() || !roadTabCalls();
  if (dockKey() !== (dockSeen === "none" ? "" : dockSeen) && !pouring) dock();
  introduce();
  showNext();
  coach();
  const now = Date.now(),
    lift = boostNow(now),
    left = Math.max(...boostKinds.map((k) => (k !== "kade" && k !== "record" && save.boosts[k]?.until) || 0)) - now,
    // Taps have boosts of their own, and a friend may be helping with something else.
    rainbow = (save.boosts.rainbow?.until || 0) - now,
    label = "Sales ×" + short(lift),
    help = powerKinds[helper.kind] && helper.until - performance.now(),
    chip = rainbow > 0 ? ["Taps ×5", rainbow] : left > 0 && lift > 1.21 ? [label, left] : help > 0 ? [nameOf(helper.id) + ": " + powerKinds[helper.kind][0].toLowerCase(), help] : left > 0 ? [label, left] : null;
  // What the machines make on their own, and under it what one tap is worth,
  // or what quick tapping or holding makes every second.
  setText($("#cash small"), owned(0) ? cash(perSecond() * 60 * lift) + "/min" : "");
  setText($("#cash i"), earningLabel());
  $("#cash").classList.toggle("tapping", !!steady || performance.now() - comboAt < 900);
  $("#cash").classList.toggle("hot", lift > 1);
  // One chip says what is boosted and for how long.
  // During a rush the bar at the bottom already says it.
  // Kade needs no chip: you can see him.
  $("#boost").hidden = !chip || (inRush() && rainbow <= 0);
  if (chip) setText($("#boost span"), chip[0] + " · " + Math.ceil(chip[1] / 1000) + "s");
  // The rest of the time the same spot says what kind of day it is.
  $("#today").hidden = !!chip || !todayPlan();
  if (todayPlan()) {
    setText($("#today span"), todayPlan().title);
    // It says the name for a while, then keeps only the picture.
    $("#today").classList.toggle("small", performance.now() - arrivedAt > 9000);
  }
  const rush = $("#rush");
  if (rush) {
    const hot = inRush(),
      ready = save.meter >= 1 && !hot;
    rush.classList.toggle("ready", ready);
    rush.classList.toggle("hot", hot);
    rush.disabled = !ready;
    rush.firstChild.style.width = (hot ? (save.boosts.rush.until - now) / 1000 / save.boosts.rush.span : save.meter) * 100 + "%";
    setText(rush.lastChild, hot ? "Rush! Sales ×" + short(lift) + " · " + Math.ceil((save.boosts.rush.until - now) / 1000) + "s" : ready ? "Start Coffee Rush: sales ×3" : "Coffee Rush " + Math.floor(save.meter * 100) + "%");
  }
  showPour();
  // The order card: who wants it, how far along, and what it pays.
  const order = $("#order"),
    { goal, got, n } = save.order;
  order.hidden = !unlocked("order");
  if (!order.hidden) {
    const prize = orderReward(),
      done = got >= goal,
      who = nameOf(prize.who);
    if (order.dataset.n !== n + "/" + prize.who) {
      order.dataset.n = n + "/" + prize.who;
      order.firstElementChild.innerHTML = portrait(prize.who);
    }
    order.classList.toggle("done", done);
    order.classList.toggle("small", !done && performance.now() > orderOpen);
    setText(order.querySelector("b"), done ? "Order ready!" : who + "’s order");
    setText(order.querySelector("small"), (done ? "Tap to get " : "Pays ") + cash(prize.cash) + (prize.dp ? " + ★" : ""));
    order.querySelector(".bar i").style.width = Math.min(100, (got / goal) * 100) + "%";
    setText(order.querySelector(".bar span"), short(Math.floor(got)) + " / " + short(goal) + " cups");
  }
  badge("#nav-guests", partyReady() ? "!" : 0);
  badge("#nav-goals", claimable() + (treatReady() ? 1 : 0));
  badge("#nav-travel", pendingBeans() >= Math.max(4, save.allBeans * 0.25) || perks.some(perkReady) || vanBack() ? "!" : 0);
  badge("#nav-home", (save.moved ? flatPieces.some(([, cost], i) => !save.flat.includes(i) && cost <= save.dp) : oldRoomDone() || furniture.some(([, cost], i) => !has(i) && cost <= save.dp)) ? "!" : 0);
}
let cashShownAt = 0;
function rollCash(dt) {
  const gap = save.cash - shownCash;
  shownCash = Math.abs(gap) < Math.max(0.01, save.cash * 0.0005) ? save.cash : shownCash + gap * Math.min(1, dt * 9);
  // Twenty times a second is as fast as anyone reads.
  const now = performance.now();
  if (now - cashShownAt < 48) return;
  cashShownAt = now;
  setText($("#cash b"), cash(Math.floor(shownCash)));
}

// ---- Input
scene.onpointermove = (e) => {
  if (fun) return funMove(...toScene(e.clientX, e.clientY));
  if (slide?.held) return slide.finger === e.pointerId && dragSlide(e.clientX);
  if (!fingerMove(e) || slide || panel || menu || pouring || latte || !unlocked("home")) return;
  // From here on the page is under the finger.
  fingers.clear();
  beginSlide();
  catchSlide(e.clientX, e.pointerId);
};
scene.onpointerup = (e) => {
  const f = fingerUp(e);
  if (fun) return funUp();
  if (slide?.held) {
    if (slide.finger !== e.pointerId) return;
    dragSlide(e.clientX);
    release();
  } else if (f?.home && home === true && !panel && !slide) tapRoom(...toScene(f.fromX, f.fromY));
};
scene.onpointercancel = (e) => {
  fingerUp(e);
  if (fun) fun.pull = null;
  if (slide?.held && slide.finger === e.pointerId) release();
};
scene.onpointerdown = (e) => {
  if (menu || (panel && panel !== "Upgrade")) return;
  startAudio();
  if (e.pointerId !== undefined) scene.setPointerCapture?.(e.pointerId);
  if (fun) return funDown(...toScene(e.clientX, e.clientY));
  if (slide && !tapsDuringSlide()) return slide.held || catchSlide(e.clientX, e.pointerId);
  fingerDown(e);
  // At home a tap waits for the finger to lift, in case it turns into a swipe.
  if (home === true) return;
  if (home) return (atRoad() ? tapRoad : tapBakery)(...toScene(e.clientX, e.clientY));
  const [x, y] = toScene(e.clientX, e.clientY);
  if (tapBean(x, y)) return;
  // Hellos, pets and playing with things never cost you a tap.
  const mashing = mashingAt(x, y);
  let answered = helpDig(x, y);
  if (!answered && !mashing) {
    if (Math.abs(x - lulu.x) < (personAt(x, y) ? 8 : 14) && Math.abs(y - lulu.y + 12) < 16) {
      answered = petDog() || true;
      // Whoever she sits in front of was meant too, maybe.
      const behind = personAt(x, y);
      if (behind && !behind.greeted) sayHello(behind);
    }
    else answered = tapVisitor(x, y) || greetKid(x, y) || greet(x, y) || tapShift(x, y) || tapStaff(x, y) || (!tappingFast() && touchWorld(x, y));
  }
  tapCart(x, y, answered);
};
$("#close").onclick = closePanel;
$("#shade").onclick = (e) => {
  if (e.target === $("#shade")) closePanel();
};
$("#order").onclick = finishOrder;
$("#today").onclick = () => !menu && openPanel("Today");
$("#dream").onclick = () => !menu && openPanel(home ? "Furnish" : "Goals");
$("#beans").onclick = () => !menu && openPanel("Golden Beans");
document.addEventListener("dragstart", (e) => e.preventDefault());
sheetGrip($("#handle"));
sheetGrip($("h2"));
document.addEventListener("click", (e) => {
  startAudio();
  // Buttons only. The page itself is called "play" while playing, so never match on that.
  if (e.target.closest("nav button, #gear, article > button")) sfx.click();
}, true);
// Ignore the on-screen keyboard; it only appears over the save code box.
window.onresize = () => {
  if (document.activeElement?.tagName !== "TEXTAREA") resize();
};
window.onkeydown = (e) => {
  if (e.key === "Escape") closePanel();
};
// Android's back button. Returns false when the app should close.
function goBack() {
  if (fun) endFun();
  else if (panel) closePanel();
  else if (home) goHome(false);
  else if (!menu) {
    menu = true;
    page();
  } else return false;
  return true;
}
// The Android shell reports how much of the screen its cutout covers.
function setInsets(top, bottom) {
  document.documentElement.style.setProperty("--top", top + "px");
  document.documentElement.style.setProperty("--bottom", bottom + "px");
}

// ---- Coming and going
function sleep() {
  letGo();
  cancelPour();
  earn();
  persist();
  stopAudio();
}
function duration(seconds) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60);
  return h >= 48 ? Math.floor(h / 24) + " days" : h ? h + "h " + m + "m" : Math.max(1, m) + " min";
}
function wake() {
  const seconds = (Date.now() - save.time) / 1000,
    cups = stat("cups");
  if (seconds < 20) return;
  const money = earn(true),
    road = roadAlong();
  if (seconds > 90 && money > 0) {
    away = { road: (away.road || 0) + road, money: away.money + money, cups: away.cups + stat("cups") - cups, time: duration(seconds) };
    if (!menu && !home) openPanel("Welcome back");
  }
  persist();
}
document.onvisibilitychange = () => {
  if (document.hidden) sleep();
  else rouse();
};
// Called by the Android shell as well, in case visibility events go missing.
function rouse() {
  wakeUp();
  yielded = false;
  if (audio) startAudio();
  wake();
  peekForUpdate();
}
window.onpagehide = sleep;
window.onpageshow = wake;

let last = 0,
  lastTick = 0,
  lastHud = 0;
function loop(t) {
  const fps = document.hidden ? 60 : framesWanted();
  frameAfter(fps);
  if (tooSoon(t, fps) || document.hidden) return;
  const began = performance.now(),
    dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  moveBits(dt);
  if (!menu) {
    keepBrewing(dt);
    keepBuying(dt);
    updateGuests(t, dt);
    updateGolden(performance.now());
    runMoment(performance.now(), dt);
    rollCash(dt);
  }
  const watching = performance.now() - lastTouch;
  if (t - lastHud > (watching > 12000 ? 240 : 100)) {
    lastHud = t;
    // The bobbing buttons hold still too, once nobody has touched anything for a while.
    document.body.classList.toggle("resting", watching > 12000);
    // A frozen app that skipped its sleep call still counts as time away.
    if (Date.now() - save.time > 90000) wake();
    else earn();
    if (bakeryOpen()) bakeAlong();
    roadAlong();
    runRoad(performance.now());
    greetDay();
    runShifts();
    watchVan(performance.now());
    watchParty(performance.now());
    lookForMedals(performance.now());
    lookForSecrets(performance.now());
    familyPhoto();
    hudNow();
    updatePanel();
    if (performance.now() - lastSave > (watching > 12000 ? 15000 : 5000)) persist();
  }
  draw(t, dt);
  workAhead(performance.now() - began);
}
$("#today").insertAdjacentHTML("afterbegin", icon("day"));
$("#cash").insertAdjacentHTML("afterbegin", icon("coin"));
$("#dream").insertAdjacentHTML("afterbegin", icon("star"));
$("#beans").insertAdjacentHTML("afterbegin", icon("bean"));
$("#boost").insertAdjacentHTML("afterbegin", icon("bolt"));
wake();
page();
peekForUpdate();
if (save.smooth) window.KekeScreen?.fast(true);
requestAnimationFrame(loop);
