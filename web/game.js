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
const layers = { back: document.createElement("canvas"), front: document.createElement("canvas"), oldBack: null, oldFront: null, fade: 0, seen: "" };
function resize() {
  H = Math.min(410, Math.max(390, Math.floor((182 * innerHeight) / innerWidth)));
  W = Math.ceil((innerWidth * H) / innerHeight);
  // Rasterise at device resolution without the browser's fractional CSS filtering.
  for (const canvas of [scene, fx]) {
    canvas.width = Math.round(innerWidth * devicePixelRatio);
    canvas.height = Math.round(innerHeight * devicePixelRatio);
    canvas.getContext("2d").imageSmoothingEnabled = false;
  }
  const zoom = Math.round(scene.height / H);
  outputWidth = scene.width;
  outputHeight = scene.height;
  if (zoom > 0 && scene.width / zoom >= 168 && scene.height / zoom >= 384 && scene.height / zoom <= 415) {
    W = Math.ceil(scene.width / zoom);
    H = Math.ceil(scene.height / zoom);
    outputWidth = W * zoom;
    outputHeight = H * zoom;
  }
  unit = outputWidth / W / devicePixelRatio;
  for (const canvas of [frame, fxFrame]) {
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d");
    g.translate(Math.floor(W / 2), 0);
    g.imageSmoothingEnabled = false;
  }
  logo();
  paintLayers(false);
}
const layerKey = () => [home, phase(), save.place, menu, save.open].join();
function paintLayers(fade) {
  layers.oldBack = fade ? layers.back : null;
  layers.oldFront = fade ? layers.front : null;
  layers.fade = fade ? 0 : 1;
  layers.seen = layerKey();
  for (const name of ["back", "front"]) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    layers[name] = canvas;
    c = canvas.getContext("2d");
    c.translate(Math.floor(W / 2), 0);
    if (home) {
      if (name === "back") {
        room();
        decorateRoom();
      }
    } else if (inside() && !menu) {
      if (name === "back") interior();
    } else if (name === "back") paintTown();
    else paintStand();
  }
  c = ctx;
}
function stampLayer(name, old) {
  const left = -Math.floor(W / 2);
  if (layers[old]) c.drawImage(layers[old], left, 0);
  c.globalAlpha = layers.fade;
  c.drawImage(layers[name], left, 0);
  c.globalAlpha = 1;
}
function paint(t, dt) {
  const s = t / 1000,
    inShop = inside() && !menu && !home;
  if (layers.seen !== layerKey()) paintLayers(true);
  if (layers.fade < 1) {
    layers.fade = Math.min(1, layers.fade + dt * (layers.oldBack ? 1.4 : 9));
    if (layers.fade === 1) layers.oldBack = layers.oldFront = null;
  }
  c = ctx;
  stampLayer("back", "oldBack");
  if (home) return paintRoom(s, dt);
  if (inShop) originFrame(s, t);
  else {
    townLife(s);
    stampLayer("front", "oldFront");
    paintCart(s);
  }
  moveCat(dt, s);
  mochi.y = inShop ? 219 : 215;
  if (!menu && mochi.y < 230) cat(mochi.x, mochi.y, s, mochi.face, mochi.mood);
  if (!menu) {
    paintGift(s);
    queue(t);
  }
  if (!inShop) {
    weather(s);
    if (phase() === "night" && save.place !== 3) fireflies(s);
  }
  if (inRush() && !menu) paintRush(s);
  if (!menu) paintGolden(performance.now());
}
const mainMachine = () => [6, 5, 3, 1, 0].find(owned);
function paintCart(s) {
  c.save();
  c.beginPath();
  c.rect(-55, 115, 110, 49);
  c.clip();
  c.translate(0, 2);
  barista(0, s);
  c.restore();
  if (save.staff) {
    c.save();
    c.beginPath();
    c.rect(-61, 120, 25, 44);
    c.clip();
    person(-49, 168 + Math.round(Math.sin(s * 2)), "#473442", "#486360", 0);
    box(-58, 136, 18, 4, canopy[save.rank]);
    r(-59, 139, 12, 2, ink);
    for (let j = 0; j < save.staff; j++) r(-56 + j * 4, 137, 2, 2, "#ffa52b");
    c.restore();
  }
  const stand = (x, id) => cached("machine" + id, x, 164, [-22, -36, 44, 40], () => machine(0, 0, id));
  stand(-24, mainMachine());
  for (let j = 0; j < save.rank; j++) r(-13 + j * 6, 165, 4, 2, canopy[save.rank]);
  if (save.shop >= 4) cached("herb", 46, 164, [-7, -12, 15, 14], () => plant(0, 0));
  if (save.shop >= 3) {
    box(50, 154, 8, 10, "#443848");
    r(51, 155, 6, 5, "#99c9d1");
  }
  if (save.shop >= 7)
    for (const [x, i] of [[16, 2], [31, 4]]) {
      c.save();
      c.translate(0, owned(i) ? -10 : 0);
      grinder(x);
      c.restore();
    }
  if (owned(2)) stand(16, 2);
  if (owned(4)) stand(32, 4);
  if (owned(7)) stand(-51, 7);
  if (save.recipes.includes(6)) {
    box(-15, 152, 7, 12, cream);
    r(-14, 155, 5, 4, "#78bdd9");
    r(-14, 151, 4, 2, "#5ea6cc");
  }
  if (save.recipes.includes(4)) {
    box(36, 155, 8, 9, "#5791ac");
    for (let i = 0; i < 3; i++) r(36 + i * 3, 153 - (i % 2), 3, 3, "#c7f7ff");
  }
  for (let i = 0; i < 3; i++)
    r(-33 + i * 4 + Math.sin(s * 4 + i), 140 - ((s * 7 + i * 3) % 9), 1, 3, "#ffffffbb");
  const f = (performance.now() - lastSale) / 480;
  if (f >= 0 && f < 1) {
    const x = 5 + 13 * f,
      y = 155 + 39 * f - 18 * Math.sin(Math.PI * f);
    sprite(cup, Math.round(x - 4), Math.round(y - 6));
    sparkle(x - 6, y - 5, cream, 2);
  }
}
function paintRush(s) {
  const L = W / 2;
  c.globalAlpha = 0.1 + 0.05 * Math.sin(s * 9);
  r(-L - 1, 0, W + 2, H, "#ffb02e");
  c.globalAlpha = 0.75;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + Math.floor(s * 14) * 0.7,
      d = 92 + ((i * 37 + s * 260) % 60),
      x = Math.cos(a) * d * 0.95,
      y = 165 + Math.sin(a) * d * 1.35;
    line(x, y, x * 1.13, 165 + (y - 165) * 1.13, i % 2 ? "#fff3a6" : "#ffffff");
  }
  c.globalAlpha = 1;
  if (Math.random() < 0.3) add("dot", spread(L), -4, { vy: 60, vx: spread(20), g: 40, life: 2.4, color: party[Math.floor(Math.random() * 6)], size: 2 });
}
function draw(t, dt) {
  paint(t, dt);
  const screen = scene.getContext("2d"),
    zoom = outputWidth / W;
  screen.drawImage(frame, 0, 0, outputWidth, outputHeight);
  if (shake > 0.2) {
    const move = () => Math.round((Math.random() - 0.5) * shake) * zoom;
    screen.drawImage(frame, move(), move(), outputWidth, outputHeight);
  }
  paintFx(t);
}

// ---- Screens
function page() {
  targetX = kx = 0;
  targetY = ky = 235;
  closePanel();
  document.body.className = menu ? "menu" : home ? "home" : "play";
  const f = $("footer");
  f.replaceChildren();
  $("#brand").hidden = !menu;
  const gear = $("#gear");
  gear.innerHTML = home ? icon("Home") + "<span>Back</span>" : icon("gear");
  gear.setAttribute("aria-label", home ? "Back to work" : "Settings");
  gear.onclick = () => {
    if (home) {
      home = false;
      page();
    } else openPanel("Settings");
  };
  if (menu) {
    const play = button(wordmark(stat("cups") ? "Open up!" : "Play", 3, true), () => {
      openShop();
      menu = false;
      nextGolden = Math.max(nextGolden, performance.now() + 20000);
      page();
      if (away.money > 0) openPanel("Welcome back");
      else if (treatReady()) openPanel("Daily treat");
    }, "action play");
    play.setAttribute("aria-label", "Play");
    f.append(play);
  } else if (home) {
    f.append(node("", "pair"));
    f.firstChild.append(
      button(icon("star") + "Furnish", () => openPanel("Furnish"), "action"),
      button(icon("heart") + "Wardrobe", () => openPanel("Wardrobe"), "action rose"),
    );
  } else {
    const rush = button('<i></i><span></span>', startRush, "rush");
    rush.id = "rush";
    rush.setAttribute("aria-label", "Coffee Rush");
    const money = button(icon("coin") + "<span><b>Collect</b><small></small></span>", () => collectAll(), "action");
    money.id = "collect";
    money.setAttribute("aria-label", "Collect all");
    const row = node("", "actions");
    row.append(money, pourControl());
    const nav = document.createElement("nav");
    for (const [name, title] of [["Upgrade", "Upgrade"], ["Guests", "Guests"], ["Goals", "Goals"], ["Home", ""], ["Travel", "Travel"]]) {
      const b = button(icon(name) + "<span>" + name + "</span><i hidden></i>", () => {
        if (!title) {
          home = true;
          page();
        } else if (panel === title) closePanel();
        else openPanel(title);
      });
      b.id = "nav-" + name.toLowerCase();
      b.dataset.panel = title;
      b.setAttribute("aria-label", name);
      nav.append(b);
    }
    f.append(rush, row, nav);
  }
  resize();
  hudNow();
}

// ---- HUD, refreshed ten times a second
function badge(id, n) {
  const el = $(id + " > i");
  if (!el) return;
  el.hidden = !n;
  setText(el, String(n));
}
function hudNow() {
  setText($("#dream span"), String(save.dp));
  $("#beans").hidden = !save.allBeans;
  setText($("#beans span"), String(save.beans));
  coach();
  if (menu || home) return;
  const now = Date.now(),
    lift = boostNow(now),
    idle = stat("taps") > 5 || stat("cups") > 5;
  setText($("#cash small"), cash(perSecond() * 60 * lift) + "/min");
  $("#cash").classList.toggle("hot", lift > 1);
  const collectButton = $("#collect");
  collectButton.disabled = !save.jar;
  setText(collectButton.querySelector("small"), cash(save.jar));
  collectButton.classList.toggle("full", save.jar > perSecond() * 20 && !save.collector);
  // Rush bar
  const rush = $("#rush"),
    hot = save.boosts.rush?.until > now,
    ready = save.meter >= 1 && !hot;
  rush.classList.toggle("ready", ready);
  rush.classList.toggle("hot", !!hot);
  rush.disabled = !ready;
  rush.firstChild.style.width = (hot ? (save.boosts.rush.until - now) / 1000 / save.boosts.rush.span : save.meter) * 100 + "%";
  setText(rush.lastChild, hot ? "RUSH! " + Math.ceil((save.boosts.rush.until - now) / 1000) + "s" : ready ? "Start Coffee Rush ×3" : "Coffee Rush " + Math.floor(save.meter * 100) + "%");
  const pourBoost = save.boosts.pour?.until > now ? save.boosts.pour : null;
  setText($("#pour small"), pourBoost ? "×" + pourBoost.mult + " for " + Math.ceil((pourBoost.until - now) / 1000) + "s" : "Up to ×" + pourMult(save.streak + 1) + " cash");
  $("#pour").classList.toggle("hot", !!pourBoost);
  // Boost chips
  const gold = save.boosts.gold?.until > now;
  $("#frenzy").hidden = !gold;
  if (gold) setText($("#frenzy span"), "×7 " + Math.ceil((save.boosts.gold.until - now) / 1000) + "s");
  $("#combo").hidden = combo < 5 || performance.now() - comboAt > 1100;
  setText($("#combo span"), combo + " combo");
  // Order ticket
  const order = $("#order"),
    { goal, got } = save.order,
    prize = orderReward(),
    done = got >= goal;
  order.hidden = !idle;
  order.classList.toggle("done", done);
  setText(order.querySelector("b"), done ? "Ready!" : prize.name);
  setText(order.querySelector("small"), "+" + cash(prize.cash) + (prize.dp ? " ★" : ""));
  order.querySelector(".bar i").style.width = Math.min(100, (got / goal) * 100) + "%";
  setText(order.querySelector(".bar span"), short(got) + "/" + short(goal));
  badge("#nav-goals", claimable() + (treatReady() ? 1 : 0));
  const upgrades = cartUpgrades().filter((u) => u.cost <= save.cash).length,
    fresh = stations.findIndex((_, i) => i && visibleStation(i) && !owned(i));
  badge("#nav-upgrade", upgrades + (fresh > 0 && owned(fresh - 1) && costOf(fresh) <= save.cash ? 1 : 0));
  badge("#nav-travel", pendingBeans() >= Math.max(4, save.allBeans * 0.25) || perks.some((p) => perk(p[0]) < p[3] && perkCost(p) <= save.beans) ? "!" : 0);
  badge("#nav-home", furniture.some(([, cost], i) => !has(i) && cost <= save.dp) ? "!" : 0);
}
function rollCash(dt) {
  const gap = save.cash - shownCash;
  shownCash = Math.abs(gap) < Math.max(0.01, save.cash * 0.0005) ? save.cash : shownCash + gap * Math.min(1, dt * 9);
  setText($("#cash b"), cash(shownCash));
}

// ---- Input
scene.onpointerdown = (e) => {
  if (menu || (panel && panel !== "Upgrade")) return;
  startAudio();
  const [x, y] = toScene(e.clientX, e.clientY);
  if (home) {
    if (has(2) && Math.hypot(x - 36, y - 258) < 18) {
      hearts(36, 250, 5);
      count("pets");
      sfx.purr();
      return buzz([8, 30, 8]);
    }
    targetX = Math.max(-W / 2 + 12, Math.min(W / 2 - 12, x));
    targetY = Math.max(215, Math.min(H - 70, y));
    return;
  }
  if (golden) {
    const [gx, gy] = goldenAt(performance.now());
    if (Math.hypot(x - gx, y - gy) < 24) return catchGolden();
  }
  const near = Math.abs(x - mochi.x) < 16;
  if (giftReady() && near && Math.abs(y - (mochi.y - 16)) < 24) return openGift();
  if (near && y > mochi.y - 16 && y < mochi.y + 8) return petCat();
  if (greet(x, y)) return;
  tapCart(x, y);
};
$("#close").onclick = closePanel;
$("#shade").onclick = (e) => {
  if (e.target === $("#shade")) closePanel();
};
$("#order").onclick = finishOrder;
$("#dream").onclick = () => !menu && openPanel(home ? "Furnish" : "Goals");
$("#beans").onclick = () => !menu && openPanel("Travel");
let grab;
$("#handle").onpointerdown = (e) => {
  grab = e.clientY;
  e.target.setPointerCapture(e.pointerId);
};
$("#handle").onpointerup = (e) => {
  if (e.clientY - grab > 40) closePanel();
};
document.addEventListener("click", (e) => {
  startAudio();
  if (e.target.closest("nav, #gear, article > button, .play, #close")) sfx.click();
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
  if (panel) closePanel();
  else if (home) {
    home = false;
    page();
  } else if (!menu) {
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
  const money = earn(true);
  if (seconds > 90 && money > 0) {
    away = { money: away.money + money, cups: away.cups + stat("cups") - cups, time: duration(seconds) };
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
  if (audio) startAudio();
  wake();
}
window.onpagehide = sleep;
window.onpageshow = wake;

let last = 0,
  lastHud = 0,
  lastTill = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (document.hidden || t - last < 14) return;
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  moveBits(dt);
  if (!menu) {
    updateGuests(t, dt);
    updateGolden(performance.now());
    rollCash(dt);
  }
  if (t - lastHud > 100) {
    lastHud = t;
    // A frozen app that skipped its sleep call still counts as time away.
    if (Date.now() - save.time > 90000) wake();
    else earn();
    if (save.collector && t - lastTill > 6000 && panel !== "Welcome back") {
      lastTill = t;
      collectAll(true);
    }
    hudNow();
    updatePanel();
    if (performance.now() - lastSave > 4000) persist();
  }
  draw(t, dt);
}
$("#cash").insertAdjacentHTML("afterbegin", icon("coin"));
$("#dream").insertAdjacentHTML("afterbegin", icon("star"));
$("#beans").insertAdjacentHTML("afterbegin", icon("bean"));
$("#frenzy").insertAdjacentHTML("afterbegin", icon("bean"));
$("#combo").insertAdjacentHTML("afterbegin", icon("bolt"));
wake();
page();
requestAnimationFrame(loop);
