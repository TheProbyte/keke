// Every sheet that slides up from the bottom, and the shopping inside them.
let panel = "",
  tab = "machines",
  amount = "1",
  checks = [];
function button(text, action, cls = "") {
  const el = document.createElement("button");
  el.innerHTML = text;
  el.className = cls;
  el.onclick = action;
  return el;
}
function node(html, cls = "") {
  const el = document.createElement("div");
  el.className = cls;
  el.innerHTML = html;
  return el;
}
function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}
// Buy once on tap, or keep buying while held, until the action says stop.
function repeatable(el, action) {
  let timer = 0,
    repeated = false;
  const stop = () => clearTimeout(timer);
  el.onclick = () => {
    if (!repeated) action();
    repeated = false;
  };
  el.onpointerdown = () => {
    repeated = false;
    let wait = 340;
    const again = () => {
      if (!el.isConnected || el.disabled) return;
      repeated = true;
      if (action(true) === false) return;
      wait = Math.max(55, wait * 0.72);
      timer = setTimeout(again, wait);
    };
    timer = setTimeout(again, wait);
  };
  el.onpointerup = el.onpointercancel = el.onpointerleave = stop;
  el.oncontextmenu = (e) => e.preventDefault();
  return el;
}
function closePanel(from = 0, speed = 0) {
  if (newsHeld()) return;
  // However it's closed, they've seen it.
  if (panel === "Version 2 is out!") save.news = newsNow;
  const open = !!panel,
    paying = panel === "Welcome back";
  if (panel) sfx.close();
  panel = "";
  if (paying) {
    away = { money: 0, cups: 0, time: "" };
    if (collect()) {
      coinStream([0, 200], "#cash", 12);
      sfx.register();
    }
    persist();
  }
  checks = [];
  if (typeof from !== "number") from = speed = 0;
  if (open && !calm) sheetAway(from, speed);
  else if (!leaving2) sheetGone();
  document.querySelectorAll("nav .on").forEach((el) => el.classList.remove("on"));
}
const sheets = {};
function openPanel(title) {
  cancelPour();
  if (newsHeld() && title !== panel) return;
  $("#close").hidden = false;
  const changed = panel !== title,
    list = $("article"),
    scroll = changed ? 0 : list.scrollTop;
  panel = title;
  checks = [];
  if (changed) sfx.open();
  const shade = $("#shade");
  if (leaving2) sheetGone();
  shade.hidden = false;
  shade.className = title === "Upgrade" ? "clear" : "";
  if (changed) {
    const sheet = $("section");
    sheet.style.transform = sheet.style.transition = "";
    sheet.style.animation = "none";
    void sheet.offsetWidth;
    sheet.style.animation = "";
  }
  $("h2").textContent = title;
  $("#tools").replaceChildren();
  list.replaceChildren();
  list.className = "";
  document.querySelectorAll("nav button").forEach((el) => el.classList.toggle("on", el.dataset.panel === title));
  (sheets[title] || sheets.Settings)(list, changed);
  list.scrollTop = scroll;
  updatePanel();
}
// A little tooth to the paper every menu is printed on.
(() => {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 96;
  const g = sheet.getContext("2d");
  for (let i = 0; i < 1500; i++) {
    const n = (k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
    g.fillStyle = n(1) < 0.55 ? "#a8683f0e" : "#ffffff38";
    g.fillRect(Math.floor(n(2) * 96), Math.floor(n(3) * 96), n(4) < 0.14 ? 3 : 1, 1);
  }
  document.documentElement.style.setProperty("--grain", "url(" + sheet.toDataURL() + ")");
})();
const updatePanel = () => checks.forEach((fn) => fn());
const reopen = () => openPanel(panel);
function fill(el, have, cost) {
  el.style.setProperty("--fill", Math.min(100, Math.floor((have / cost) * 100)) + "%");
}

function buyStation(i, el, n = batch(i)) {
  const cost = costOf(i, n);
  if (cost > save.cash || !n) return sfx.no();
  const before = save.lv[i],
    marks = milestoneCount(before);
  save.cash -= cost;
  save.lv[i] += n;
  count("bought", n);
  save.stats.best = Math.max(stat("best"), save.lv[i]);
  save.stats.kinds = Math.max(stat("kinds"), save.lv.filter(Boolean).length);
  // While the green button is held, it takes care of the show itself.
  const held = isBuying();
  if (!held) {
    const [x, y] = spotOf(el);
    sfx.buy(save.lv[i]);
    buzz(8);
    bump(el);
    sparks(x, y, 5);
    upgraded(i);
  }
  if (!before) {
    save.dp++;
    celebrate("New: " + stations[i][0]);
    if (panel === "Upgrade") openPanel("Upgrade");
  } else if (milestoneCount(save.lv[i]) > marks && (!held || performance.now() - lastCheer > 1300)) {
    if (held) clearCheers();
    pop("Level " + save.lv[i] + "!", 0, 92, "#ffe45e", 2);
    pop(stations[i][1] + " pays ×" + (perk("mile") ? "2.2" : "2"), 0, 112, "#ffffff");
    confetti(0, 120, 12);
    lastCheer = performance.now();
    sfx.fanfare();
    buzz([15, 30, 30]);
  }
  if (held) return;
  nextUp = null;
  hudNow();
  updatePanel();
}
function batch(i) {
  if (amount === "Max") return Math.max(1, affordable(i));
  if (amount === "Next") {
    const lv = save.lv[i];
    return lv ? (nextMilestone(lv) || lv + 10) - lv : 1;
  }
  return +amount;
}
function buyUpgrade(item) {
  if (item.cost > save.cash) return sfx.no();
  if (item.id.startsWith("local")) return buyLocal(item);
  save.cash -= item.cost;
  item.buy();
  nextUp = null;
  const opening = item.id === "open";
  if (["shop", "rank", "cafe", "decor", "open"].includes(item.id)) paintLayers(!opening);
  celebrate(item.name + "!");
  upgraded(item.id);
  if (opening) {
    closePanel();
    openShop();
    confetti(0, 120, 50, 150);
    notice("Welcome to Origin Coffee!");
  } else if (panel === "Upgrade") openPanel("Upgrade");
  persist();
  hudNow();
}
// One cheer at a time: the last one makes room.
const clearCheers = () => (bits = bits.filter((b) => b.kind !== "text" || b.y > 125));
function celebrate(text) {
  const often = isBuying() && performance.now() - lastCheer < 1300;
  if (isBuying()) clearCheers();
  pop(text, 0, 92, "#ffe45e", text.length < 17 ? 2 : 1);
  confetti(0, 130, often ? 6 : 18);
  if (often) return;
  lastCheer = performance.now();
  sfx.fanfare();
  buzz([15, 30, 15]);
}
sheets.Upgrade = (list) => {
  const tools = $("#tools"),
    tabs = node("", "tabs"),
    everything = cartUpgrades(),
    known = everything.filter((u) => u.id.startsWith("local")),
    upgrades = everything.filter((u) => !known.includes(u));
  if ((tab === "local" || tab === "drinks") && !unlocked(tab)) tab = "machines";
  for (const [id, label] of [["machines", "Machines"], ["cart", inside() ? "Shop" : "Cart"], ...(unlocked("local") ? [["local", townShort[save.place]]] : []), ...(unlocked("drinks") ? [["drinks", icon("medal")]] : [])]) {
    const b = button(label, () => {
      tab = id;
      sfx.click();
      $("article").scrollTop = 0;
      openPanel("Upgrade");
    }, tab === id ? "on" : "");
    if (id === "drinks") b.setAttribute("aria-label", "Drinks");
    else if (id !== "machines") {
      const dot = document.createElement("i");
      b.append(dot);
      checks.push(() => {
        const n = (id === "cart" ? upgrades : known).filter((u) => u.cost <= save.cash).length;
        dot.hidden = !n;
        setText(dot, String(n));
      });
    }
    tabs.append(b);
  }
  tools.append(tabs);
  if (tab === "local") return localPage(list);
  if (tab === "drinks") return drinksPage(list);
  if (tab === "cart") {
    const listed = upgrades.map((u) => u.id).join();
    upgrades.forEach((u) => {
      const row = node('<div class="tile">' + upgradePicture(u.id) + "</div><div><b></b><small></small></div>", "row");
      row.querySelector("b").textContent = u.name;
      row.querySelector("small").textContent = u.desc;
      const b = button(cash(u.cost), () => buyUpgrade(u), "buy");
      b.setAttribute("aria-label", "Buy " + u.name);
      row.append(b);
      list.append(row);
      checks.push(() => {
        b.disabled = u.cost > save.cash;
        fill(b, save.cash, u.cost);
      });
    });
    if (!upgrades.length) list.append(node(owned(0) ? "Every upgrade is yours for now." : "Buy your first machine to see cart upgrades.", "empty"));
    const locked = recipes.findIndex((_, i) => owned(i) && save.lv[i] < 10);
    if (locked >= 0) list.append(node("Level 10 " + stations[locked][0] + " unlocks a recipe", "empty"));
    if (!save.open && save.shop < 12) list.append(node("Finish all 12 renovations to open a real shop", "empty"));
    checks.push(() => {
      if (cartUpgrades().filter((u) => !u.id.startsWith("local")).map((u) => u.id).join() !== listed) reopen();
    });
    return;
  }
  const picks = node("", "picks");
  for (const n of ["1", "10", "Next", "Max"]) {
    const b = button(n === "1" || n === "10" ? "×" + n : n, () => {
      amount = n;
      sfx.click();
      reopen();
    }, amount === n ? "on" : "");
    b.setAttribute("aria-label", "Buy amount " + n);
    picks.append(b);
  }
  // Buying in bulk only matters once there is something to level.
  if (stat("best") >= 10) tools.append(picks);
  else amount = "1";
  let mystery = 0;
  stations.forEach(([name, drink, period], i) => {
    if (!visibleStation(i)) return;
    if (!owned(i) && i && !owned(i - 1)) {
      if (!mystery++) list.append(node(icon("lock") + "<div><b>???</b><small>Buy the " + stations[i - 1][0] + " first</small></div>", "row locked"));
      return;
    }
    const row = node('<div class="tile">' + machinePicture(i) + "<i></i><em></em></div><div><b>" + name + '</b><small></small><div class="bar"><i></i><span></span></div></div>', "row"),
      [label, bar, note, brew, level, art] = ["small", ".bar i", ".bar span", ".tile i", ".tile em", ".tile img"].map((q) => row.querySelector(q));
    const b = repeatable(button("<span></span><b></b>", () => {}, "buy"), () => buyStation(i, b));
    b.setAttribute("aria-label", "Buy " + name);
    row.append(b);
    list.append(row);
    checks.push(() => {
      const lv = save.lv[i],
        n = batch(i),
        cost = costOf(i, n),
        next = nextMilestone(lv),
        from = milestones.filter((m) => m <= lv).pop() || 0;
      setText(label, lv ? cash(stationRate(i) * 60) + "/min" : "Brews " + drink);
      setText(level, lv ? String(lv) : "new");
      setText(note, next ? "Pays ×2 at level " + next : "Every bonus earned");
      bar.style.width = next ? ((lv - from) / (next - from)) * 100 + "%" : "100%";
      brew.style.height = lv ? (save.timers[i] / period) * 100 + "%" : "0";
      // It works away in the list too.
      const now = lv ? machineFrame(i) : "";
      if (now && art.src !== now) art.src = now;
      setText(b.firstChild, lv ? "+" + n : "Buy");
      setText(b.lastChild, cash(cost));
      b.disabled = cost > save.cash;
      fill(b, save.cash, cost);
    });
  });
};

sheets.Guests = (list) => {
  guestTabs();
  if (guestTab === "parties") return partyPage(list);
  list.append(node("<b>" + met() + "</b> of " + regulars.filter((_, id) => !retired(id)).length + " regulars met · <b>" + allHearts() + "</b> hearts · all sales +" + allHearts() * 2 + "%", "empty"));
  list.append(node("Hearts come from visits. Tap a guest in line to say hello: it counts as an extra visit.", "empty"));
  if (save.photos.length) list.append(button("Photos by Eric (" + save.photos.length + ")", () => openPanel("Photos")));
  const grid = node("", "grid");
  // Town by town, in the order you'll meet them
  const byTown = [...regulars.keys()].filter((id) => !retired(id)).sort((a, b) => regulars[a][8] - regulars[b][8]);
  byTown.forEach((id) => {
    const person = regulars[id],
      known = !!save.visits[id],
      b = button(portrait(id, known) + "<b>" + (known ? nameOf(id) : "???") + "</b><small>" + (known ? heartRow(id) : places[person[8]][0]) + "</small>", () => {
        sfx.click();
        if (known) showGuest(id);
      }, "card" + (known ? "" : " unknown"));
    grid.append(b);
  });
  list.append(grid);
  const small = kids.map((kid, i) => [kid, i]).filter(([kid]) => save.visits[kid.of]);
  if (!small.length) return;
  const crib = node("", "grid");
  for (const [kid, i] of small) crib.append(node(kidPicture(i) + "<b>" + kid.name + "</b><small>" + kid.about + "</small>", "card little"));
  list.append(node("The little ones", "empty"), crib);
};
sheets.Photos = (list) => {
  const grid = node("", "album");
  for (const photo of [...save.photos].reverse()) {
    const day = new Date(photo.at).toLocaleDateString("en", { month: "short", day: "numeric" });
    const up = save.frame === photo.at,
      card = node('<img alt="" src="' + photoPicture(photo) + '"><b>' + captions[photo.text] + "</b><small>" + day + " · " + places[photo.place][0] + "</small>" + (up && has(17) ? "<i>On the wall</i>" : ""), "polaroid" + (up && has(17) ? " up" : ""));
    if (has(17)) card.onclick = () => {
      pickPhoto(photo);
      sfx.click();
      sheets.Photos(list, list.replaceChildren());
    };
    grid.append(card);
  }
  if (save.photos.length && has(17)) list.append(node("Tap one to hang it at home.", "empty"));
  list.append(save.photos.length ? grid : node("Eric takes a photo now and then when he visits.", "empty"));
  list.append(button("All regulars", () => openPanel("Guests")));
};
const heartRow = (id) => '<span class="hearts">' + "♥".repeat(heartsOf(id)) + "<i>" + "♥".repeat(5 - heartsOf(id)) + "</i></span>";
let shownGuest = 0;
function showGuest(id) {
  shownGuest = id;
  openPanel("Regular");
}
sheets.Regular = (list) => {
  const [, , , , , , , fav, , stories] = regulars[shownGuest],
    n = heartsOf(shownGuest),
    visits = save.visits[shownGuest] || 0,
    next = heartVisits[n];
  $("h2").textContent = nameOf(shownGuest);
  list.append(node(portrait(shownGuest) + "<div>" + heartRow(shownGuest) + "<small>" + short(visits) + " visits · " + "loves " + stations[fav][1] + "</small>" + (next ? '<div class="bar"><i style="width:' + (visits / next) * 100 + '%"></i><span>next heart at ' + next + "</span></div>" : "") + "</div>", "hero"));
  stories.forEach((text, i) => {
    const need = [1, 3, 5][i];
    list.append(node(n >= need ? text : "Unlocks at " + "♥".repeat(need), "story" + (n >= need ? "" : " shut")));
  });
  if (powers[shownGuest]) {
    const [kind, text] = powers[shownGuest], on = n >= powerHearts;
    list.append(node(icon("bolt") + "<div><b>" + (on ? text : "Helps out at " + "♥".repeat(powerHearts)) + "</b><small>" + (on ? powerKinds[kind][1] : "Good friends do something kind now and then") + "</small></div>", "row" + (on ? "" : " locked")));
  }
  list.append(button("All regulars", () => openPanel("Guests")));
};

sheets.Goals = (list) => {
  goalTabs();
  if (goalsTab === "secrets") return secretPage(list);
  const open = goals.map((g, i) => i).filter((i) => !save.claimed.includes(i));
  list.append(node("Each finished goal adds " + short(goalShare() * 100) + "% to all sales · <b>" + save.claimed.length + "</b> of " + goals.length, "empty"));
  if (treatReady()) {
    const row = node(icon("heart") + "<div><b>Daily treat</b><small>Come back tomorrow for a better one</small></div>", "row ready");
    row.append(button("Open", () => openPanel("Daily treat"), "buy"));
    list.append(row);
  }
  open.sort((a, b) => goalDone(b) - goalDone(a) || a - b);
  open.slice(0, 14).forEach((i) => {
    const [name, desc, what, target, dp] = goals[i],
      done = goalDone(i);
    const row = node(icon("Goals") + "<div><b>" + name + "</b><small>" + desc + '</small><div class="bar"><i></i><span></span></div></div>', "row" + (done ? " ready" : ""));
    const b = button(icon("star") + "+" + dp, () => claimGoal(i, b), "buy");
    b.setAttribute("aria-label", "Claim " + name);
    row.append(b);
    list.append(row);
    checks.push(() => {
      const now = Math.min(target, measure(what));
      row.querySelector(".bar i").style.width = (now / target) * 100 + "%";
      setText(row.querySelector(".bar span"), short(now) + " / " + short(target));
      b.disabled = !goalDone(i);
      if (!done && goalDone(i)) reopen();
    });
  });
  if (!open.length) list.append(node("Every goal complete. Lulu is speechless.", "empty"));
};
function claimGoal(i, el) {
  if (save.claimed.includes(i) || !goalDone(i)) return;
  save.claimed.push(i);
  save.dp += goals[i][4];
  const at = spotOf(el);
  coinStream(at, "#dream", goals[i][4], "dream");
  sparks(at[0], at[1], 8);
  sfx.fanfare();
  buzz([12, 24, 12]);
  persist();
  hudNow();
  reopen();
}

function shopRow(list, art, name, desc, state, cost, currency, action) {
  const row = node(art + "<div><b>" + name + "</b><small>" + desc + "</small></div>", "row" + (state ? " have" : ""));
  const b = button(state || icon(currency === "beans" ? "bean" : "star") + cost, action, "buy");
  b.setAttribute("aria-label", (state || "Buy") + " " + name);
  row.append(b);
  list.append(row);
  checks.push(() => (b.disabled = state ? state === "Owned" || state === "Wearing" || state === "Max" : save[currency] < cost));
  return b;
}
sheets.Furnish = (list) => {
  const shop = (pieces, owned, art) => pieces.forEach(([name, cost, desc], i) => {
    const have = owned.includes(i);
    shopRow(list, '<div class="tile big">' + art(i) + "</div>", name, desc, have ? "Owned" : "", cost, "dp", () => {
      if (have || save.dp < cost) return sfx.no();
      save.dp -= cost;
      owned.push(i);
      celebrate(name + "!");
      persist();
      reopen();
    });
  });
  if (oldRoomDone() && !save.moved) {
    // Nothing left to buy here, so there's somewhere new to go.
    list.append(node(icon("Home") + "<div><b>Every last thing is in its place</b><small>Time for a place of their own: Keke, Kade and Lulu, a white wall and a bare floor. This room stays just as it is, and you can always visit.</small></div>", "hero"));
    list.append(button("Move into the apartment", moveIn, "action"));
  }
  list.append(node("Each piece adds " + short(homeShare() * 100) + "% to all sales · you have <b>" + save.dp + "</b> Dream Points", "empty"));
  if (save.moved) shop(flatPieces, save.flat, flatPicture);
  // Once everything has its place there is still always something to fuss over.
  if (save.moved && save.flat.length >= flatPieces.length)
    shopRow(list, icon("heart"), "A little homier", "All sales +5%" + (save.homey ? " · " + save.homey + " times so far" : ""), "", homeyCost(), "dp", () => {
      if (save.dp < homeyCost()) return sfx.no();
      save.dp -= homeyCost();
      save.homey++;
      celebrate(homeyThings[(save.homey - 1) % homeyThings.length] + "!");
      persist();
      reopen();
    });
  else shop(furniture, save.items, piecePicture);
};
sheets.Wardrobe = (list) => {
  const rack = (items, ownedKey, wornKey, what, art) => {
    list.append(node(what, "title"));
    items.forEach(([name, cost], i) => {
      const have = save[ownedKey].includes(i),
        on = save[wornKey] === i;
      shopRow(list, '<div class="tile ' + ownedKey + '">' + art(i) + "</div>", name, on ? "Looking good" : have ? "In the wardrobe" : "New look", on ? "Wearing" : have ? "Wear" : "", cost, "dp", () => {
        if (!have) {
          if (save.dp < cost) return sfx.no();
          save.dp -= cost;
          save[ownedKey].push(i);
          celebrate(name + "!");
        } else sfx.buy(3);
        save[wornKey] = i;
        persist();
        reopen();
      });
    });
  };
  rack(aprons, "wear", "apron", "Keke’s aprons", apronPicture);
  rack(sweaters, "coats", "coat", "Lulu’s sweaters", sweaterPicture);
};

const postcards = {};
sheets.Travel = (list) => {
  travelTabs();
  if (travelTab === "van") return vanPage(list);
  if (travelTab === "finds") return findsPage(list);
  const won = shopReady() ? pendingBeans() : 0;
  const intro = node(icon("bean") + "<div><b></b><small></small></div>", "hero beans");
  // The first town is only left behind once the shop is finished: what's to go.
  if (!shopReady()) {
    const todo = homework(),
      left = node("", "todo"),
      seen = JSON.stringify(todo);
    intro.querySelector("b").textContent = "Finish this shop first";
    intro.querySelector("small").textContent = save.trips ? "Then you can move on, with Golden Beans in your pocket" : "Then the boat to Harbor Pier is yours, with Golden Beans in your pocket";
    for (const [name, got, all] of todo) left.append(node("<b>" + name + '</b><div class="bar"><i style="width:' + (got / all) * 100 + '%"></i></div><span>' + (got >= all ? "✓" : got + " / " + all) + "</span>", got >= all ? "done" : ""));
    list.append(intro, left);
    checks.push(() => JSON.stringify(homework()) !== seen && reopen());
  } else checks.push(() => {
    const now = pendingBeans();
    setText(intro.querySelector("b"), save.open ? "Moving now earns " + short(now) + " Golden Bean" + (now === 1 ? "" : "s") : "Open Origin Coffee to start travelling");
    setText(intro.querySelector("small"), save.open ? "Next bean at " + cash(beanTarget(now + 1)) + " earned here (" + cash(save.run) + " so far)" : "New towns have new scenery, new regulars and Golden Beans");
    if (!now !== !won) reopen();
  });
  if (shopReady()) list.append(intro);
  places.forEach(([name, desc, bonus], i) => {
    const here = save.place === i,
      open = townUnlocked(i);
    const card = node('<div class="view"></div><div class="info"><b>' + (open ? name : "???") + "</b><small>" + (open ? desc : "Move once more to discover it") + "</small><small>All sales ×" + (here ? townBonus(i) : bonus)  + "</small>" + (open ? (townDrink[i] < 0 ? "" : "<small>Loves " + stations[townDrink[i]][1] + ": ×3</small>") + medalRow(i) : "") + "</div>", "town" + (open ? "" : " shut") + (here ? " here" : ""));
    if (here && !won) card.append(node("You are here", "tag"));
    else if (open) {
      const b = button(here ? "Start fresh here" : shopReady() ? "Move here" : "Finish this shop first", () => askTravel(i));
      b.disabled = !won;
      card.append(b);
    }
    list.append(card);
    if (open) queuePostcard(i, card.firstChild);
  });
  const shop = button(icon("bean") + "Bean upgrades", () => openPanel("Golden Beans"), "action");
  intro.after(shop);
};
function queuePostcard(i, el) {
  const show = () => (el.style.backgroundImage = "url(" + postcards[i] + ")");
  if (postcards[i]) return show();
  setTimeout(() => {
    if (!el.isConnected) return;
    if (!postcards[i]) {
      const now = save.place,
        before = c,
        crop = document.createElement("canvas");
      view.width = W;
      view.height = H;
      c = view.getContext("2d");
      c.translate(Math.floor(W / 2), 0);
      save.place = i;
      paintTown();
      save.place = now;
      c = before;
      crop.width = W;
      crop.height = 100;
      crop.getContext("2d").drawImage(view, 0, -[34, 66, 58, 74, 62, 84][i]);
      postcards[i] = crop.toDataURL();
    }
    show();
  }, 60 + i * 70);
}
// Everything Golden Beans buy, a shelf at a time.
let shelf = 0;
const perkReady = (p) => shelfOpen(p[6]) && perk(p[0]) < p[3] && perkCost(p) <= save.beans;
const perkArt = { blend: "cup", tips: "coin", fingers: "check", seed: "Upgrade", blue: "order", rush: "bolt", night: "day", word: "order", mile: "Goals", friends: "heart", cozy: "Home", proud: "Goals", shine: "bean", pages: "order", crew: "Guests", wind: "bolt", fame: "Travel", touch: "coin", harvest: "bean", hand: "cup", luck: "bean", barter: "Upgrade" };
function perkPicture(id) {
  const who = crew.findIndex((w) => w.id === id);
  if (id.startsWith("drink")) return '<div class="tile">' + machinePicture(+id.slice(5)) + "</div>";
  if (who >= 0) return '<div class="tile">' + crewPicture(who) + "</div>";
  if (id === "kade") return '<div class="tile">' + picture("kadetile", [-15, -56, 31, 40], (m) => figure(m, lookOf(3), { ...rest, turn: 0.2 })) + "</div>";
  if (id === "lulu") return '<div class="tile">' + sweaterPicture(0) + "</div>";
  if (id === "spout") return '<div class="tile">' + machinePicture("kettle") + "</div>";
  return icon(perkArt[id]);
}
const perkNow = {
  blend: (n) => "×" + short(1.5 ** n), fame: (n) => "×" + short(1.25 ** n), touch: (n) => "+" + n * 10 + "%", harvest: (n) => "+" + n * 5 + "%",
};
function buyPerk(p) {
  if (!perkReady(p)) return sfx.no(), false;
  const id = p[0],
    shut = shelves.findIndex((_, i) => !shelfOpen(i));
  save.beans -= perkCost(p);
  save.perks[id] = perk(id) + 1;
  if (id === "blue" && save.shop < Math.min(12, perk(id) * 3)) {
    save.shop = Math.min(12, perk(id) * 3);
    paintLayers(true);
  }
  sfx.buy();
  buzz(8);
  persist();
  if (shut > 0 && shelfOpen(shut)) {
    celebrate("New shelf: " + shelves[shut][0] + "!");
    reopen();
    return false;
  }
  if (perk(id) >= p[3]) {
    celebrate(p[1] + "!");
    reopen();
    return false;
  }
}
sheets["Golden Beans"] = (list, opened) => {
  const tabs = node("", "tabs shelves");
  // It opens where there is something left to buy.
  const finished = (i) => perks.every((p) => p[6] !== i || perk(p[0]) >= p[3]);
  if (opened || !shelfOpen(shelf)) {
    const at = shelves.findIndex((_, i) => shelfOpen(i) && perks.some((p) => p[6] === i && perkReady(p)));
    shelf = at >= 0 ? at : Math.max(0, shelves.findIndex((_, i) => shelfOpen(i) && !finished(i)));
  }
  shelves.forEach(([name], i) => {
    const b = button(shelfOpen(i) ? name : icon("lock"), () => {
      if (!shelfOpen(i)) return sfx.no(), notice(name + ": opens after " + shelves[i][1] + " bean upgrades");
      shelf = i;
      sfx.click();
      $("article").scrollTop = 0;
      reopen();
    }, shelf === i ? "on" : "");
    b.setAttribute("aria-label", name);
    tabs.append(b);
  });
  $("#tools").append(tabs);
  const top = node("", "empty");
  list.append(top);
  checks.push(() => {
    const text = "You have " + short(save.beans) + " to spend. Every bean ever earned also adds 10% to all sales: +" + short(save.allBeans * 10) + "%.";
    setText(top, text);
  });
  const here = perks.filter((p) => p[6] === shelf),
    done = here.filter((p) => perk(p[0]) >= p[3]);
  here.filter((p) => !done.includes(p)).forEach((p) => {
    const row = node(perkPicture(p[0]) + "<div><b>" + p[1] + "</b><small></small></div>", "row"),
      b = repeatable(button(icon("bean") + "<span></span>", () => {}, "buy"), () => buyPerk(p));
    b.setAttribute("aria-label", "Buy " + p[1]);
    row.append(b);
    list.append(row);
    checks.push(() => {
      const n = perk(p[0]);
      const so = perkNow[p[0]] || (p[6] === 1 && ((n) => "×" + short(1 + n * 0.5)));
      setText(row.querySelector("small"), p[2] + (p[3] > 1 ? " · " + (p[3] > 99 ? "level " + n : n + "/" + p[3]) : "") + (n && so ? " · now " + so(n) : ""));
      setText(b.querySelector("span"), short(perkCost(p)));
      b.disabled = !perkReady(p);
    });
  });
  if (done.length) list.append(node("<b>All yours:</b> " + done.map((p) => p[1]).join(", "), "story"));
  const next = shelves.findIndex((_, i) => !shelfOpen(i));
  if (next > 0) {
    const left = node("", "empty");
    list.append(left);
    checks.push(() => setText(left, shelves[next][0] + " opens after " + (shelves[next][1] - perkLevels()) + " more bean upgrades"));
  }
};
let destination = 0;
function askTravel(i) {
  destination = i;
  openPanel("Pack up?");
}
sheets["Pack up?"] = (list) => {
  const won = pendingBeans();
  list.append(node(icon("bean") + "<div><b>" + places[destination][0] + "</b><small>You’ll earn " + short(won) + " Golden Bean" + (won === 1 ? "" : "s") + " and start a fresh cart. Machines, cash, recipes and renovations stay behind.</small></div>", "hero beans"));
  list.append(node("<b>You keep</b> Golden Beans, perks, Dream Points, your home, wardrobe, regulars and goals. The new town is priced for how good you’ve become: everything costs more, and pays more.", "story"));
  list.append(button("Move to " + places[destination][0], () => goTravel(destination), "action"));
  list.append(button("Not yet", () => openPanel("Travel")));
};
// A curtain with a name on it, while everything behind it changes.
function veil(title, text, change, after) {
  const wipe = $("#wipe");
  if (!wipe.hidden) return;
  closePanel();
  wipe.innerHTML = "<div>" + wordmark(title, Math.max(2, Math.floor(innerWidth / 130))) + "<small>" + text + "</small></div>";
  wipe.hidden = false;
  wipe.className = "in";
  setTimeout(() => {
    change();
    wipe.className = "out";
    setTimeout(() => {
      wipe.hidden = true;
      after?.();
    }, 650);
  }, 1900);
}
function goTravel(i) {
  if (!$("#wipe").hidden || !shopReady()) return;
  let won = 0;
  sfx.travel();
  veil(places[i][0].toUpperCase(), places[i][1], () => {
    won = travel(i);
    bits = [];
    golden = null;
    openShop();
    paintLayers(false);
    persist();
    hudNow();
  }, () => {
    if (!won) return;
    pop("+" + short(won) + " Golden Beans", 0, 90, "#ffe45e");
    for (let k = 0; k < Math.min(8, won); k++) add("bean", spread(60), -10 - k * 9, { vy: 30, g: 120, life: 2.6, wait: k * 0.05 });
    confetti(0, 120, 30, 140);
    sfx.fanfare();
    notice("Tap your Golden Beans to spend them");
  });
}

sheets["Welcome back"] = (list) => {
  list.append(node("<small>While you were away, Origin sold</small>" + '<div class="big">' + icon("coin") + "<span></span></div><small>" + short(away.cups) + " cups in " + away.time + "</small>", "away"));
  const el = list.querySelector(".big span"),
    began = performance.now();
  const roll = () => {
    if (!el.isConnected) return;
    const k = Math.min(1, (performance.now() - began) / 1100);
    el.textContent = cash(away.money * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(roll);
  };
  roll();
  list.append(button("Collect", () => closePanel(), "action"));
};
sheets["Daily treat"] = (list) => {
  const n = save.daily.day === dayKey(-1) ? save.daily.n + 1 : 1,
    grid = node("", "week");
  treats.forEach(([name], i) => {
    const today = (n - 1) % 7;
    grid.append(node("<b>Day " + (i + 1) + "</b>" + icon(i < today ? "check" : name.includes("Dream") ? "star" : "coin") + "<small>" + name + "</small>", i === today ? "today" : i < today ? "past" : ""));
  });
  list.append(grid);
  list.append(button("Take today’s treat", takeTreat, "action"));
};

// Settings come in small groups. Each line says what it is on the left and what
// it's set to on the right.
sheets.Settings = (list) => {
  let group;
  const section = (title) => {
      list.append(node(title, "label"));
      list.append((group = node("", "group")));
    },
    line = (label, side, act, note) => {
      const el = button("<span>" + label + (note ? "<small>" + note + "</small>" : "") + "</span>" + side, act, "line");
      el.setAttribute("aria-label", label);
      group.append(el);
      return el;
    },
    saved = (after) => (after?.(), persist(), reopen()),
    toggle = (label, k, after) => {
      const el = line(label, "<i></i>", () => ((save[k] = !save[k]), saved(after)));
      el.classList.add("switch");
      el.setAttribute("role", "switch");
      el.setAttribute("aria-checked", !!save[k]);
    },
    // A few choices side by side
    choice = (label, options, now, pick) => {
      const el = node("<span>" + label + "</span>", "line choice"),
        set = node("", "choices");
      for (const [value, text] of options) {
        const b = button(text, () => saved(() => pick(value)), value === now ? "on" : "");
        b.setAttribute("aria-label", label + ": " + text);
        b.setAttribute("aria-pressed", value === now);
        set.append(b);
      }
      el.append(set);
      group.append(el);
    },
    go = (label, act, value = "") => line(label, "<em>" + value + " ›</em>", act),
    visit = (label) => go(label, () => openPanel(label));
  if (newVersion) list.append(button("Update to " + newVersion, getUpdate, "action"));
  section("Tapping");
  choice("Tap sound", tapSounds.map(([, name], i) => [i, name]), save.tapSound, (i) => {
    save.tapSound = i;
    delete lastPlayed.tap;
    sfx.tap(1);
  });
  choice("Vibration", ["Off", "Light", "Medium", "Strong"].map((name, i) => [i, name]), save.buzz, (i) => {
    save.buzz = i;
    buzz([tapBuzz]);
  });
  if (!save.tapSound) group.append(node("With the tap sound off, plain taps don’t vibrate either: you can hear the motor.", "hint"));
  section("Sound");
  toggle("Sound effects", "sound");
  toggle("Music", "music", () => (yielded = false));
  if (!noSongs) line("Song", "<em>" + track()[1] + " ›</em>", () => saved(nextSong));
  toggle("Birds and waves", "outdoors");
  section("Sky");
  choice("Time of day", [["auto", "Changes"], ["day", "Day"], ["dusk", "Sunset"], ["night", "Night"]], save.sky, (sky) => {
    save.sky = sky;
    paintLayers(true);
  });
  section("Screen");
  choice("Motion", [[false, "Saves battery"], [true, "Extra smooth"]], save.smooth, (on) => {
    save.smooth = on;
    window.KekeScreen?.fast(on);
  });
  section("Your game");
  visit("How to play");
  visit("Statistics");
  visit("Back up save");
  if (window.KekeUpdates && !newVersion) go("Check for updates", getUpdate);
  if (!menu) go("Title screen", () => {
    menu = true;
    home = false;
    page();
  });
  const wipe = go("Reset progress", () => openPanel("Reset progress?"));
  wipe.classList.add("danger");
  list.append(button("Secret Dev Settings", () => openPanel("Dev settings"), "secret"));
};
sheets["Dev settings"] = (list) => {
  list.append(node("Shortcuts for testing. They change your real save.", "empty"));
  const cheats = [
    ["+1 hour of sales", () => gainCash(Math.max(1000, perSecond() * 3600))],
    ["+10 Dream Points", () => (save.dp += 10)],
    ["+5 Golden Beans", () => ((save.beans += 5), (save.allBeans += 5))],
    ["+500 Golden Beans", () => ((save.beans += 500), (save.allBeans += 500))],
    ["Fill the rush bar", () => (save.meter = 1)],
    ["Unlock every feature", () => features.forEach(([id]) => unlocked(id) || unlockFeature(id))],
    ["Send a golden bean", () => (unlocked("golden") || unlockFeature("golden"), (nextGolden = 0), closePanel())],
    ["Send a special bean", () => (unlocked("golden") || unlockFeature("golden"), sendBean(performance.now(), ["rainbow", "shower", "shy"][stat("cheat") % 3]), count("cheat"), closePanel())],
    ["The van is back", () => ((save.trip.until = 1), (vanSeen = false), closePanel())],
    ["Town moment", () => (closePanel(), startMoment())],
    ["Lulu digs", () => (unlocked("golden") || unlockFeature("golden"), (nextDig = 0), closePanel())],
    ["Open the shop", () => ((save.shop = 12), (save.open = save.stats.opened = 1), paintLayers(false), openShop())],
    ["Reach the next town", () => (save.run = Math.max(save.run, beanUnit() * 1.01, beanTarget(2)))],
  ];
  for (const [label, act] of cheats)
    list.append(button(label, () => {
      act();
      persist();
      hudNow();
      if (panel) notice(label);
    }));
};
sheets["How to play"] = (list) => {
  const steps = [
    ["cup", "Tap to brew", "Every tap earns a little. Five taps fill a cup, and a guest pays extra for it. A better kettle doubles your taps. Or keep a finger down: it brews by itself, slowly at first, and faster with every hold upgrade."],
    ["coin", "Next up", "The big button always shows the smartest thing to buy. It fills as you save. Hold it to buy several in a row."],
    ["Upgrade", "Machines", "They brew on their own, at half speed while the app is closed. Levels 10, 25, 50, 100 and every 50 after double what they earn."],
    ...features.slice(1).map(([id, , art, title, text]) => (unlocked(id) ? [art, title, text] : null)).filter(Boolean),
  ];
  for (const [art, title, text] of steps) list.append(node(icon(art) + "<div><b>" + title + "</b><small>" + text + "</small></div>", "row"));
  if (unlocked("upgrade")) list.append(node("Finish all 12 renovations to open a real shop.", "empty"));
  list.append(button("Got it", closePanel, "action"));
};
// A new part of the game, explained once.
sheets["New!"] = (list) => {
  const [, , art, title, text] = shownFeature;
  $("h2").textContent = title;
  list.append(node('<div class="badge">' + icon(art) + "</div><p>" + text + "</p>", "intro"));
  list.append(button("Got it", closePanel, "action"));
};
sheets.Statistics = (list) => {
  const rows = [
    ["Cups sold", short(stat("cups"))], ["Earned in total", cash(save.life)], ["Taps", short(stat("taps"))],
    ["Good pours", short(stat("perfect"))], ["Best streak", short(stat("bestStreak"))], ["Rushes", short(stat("rushes"))],
    ["Golden beans caught", short(stat("goldens"))], ["Big orders filled", short(stat("orders"))], ["Times Lulu was petted", short(stat("pets"))],
    ["Towns moved", save.trips], ["Sales multiplier", "×" + short(mult())],
  ];
  list.append(node(rows.map(([a, b]) => "<span>" + a + "</span><b>" + b + "</b>").join(""), "stats"));
};
// A save code can be pasted into any copy of the game.
const packSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(save))));
sheets["Back up save"] = (list) => {
  persist();
  list.append(node("Copy this code somewhere safe. Paste one here to restore it.", "empty"));
  const area = document.createElement("textarea");
  area.setAttribute("aria-label", "Save code");
  area.value = packSave();
  list.append(area);
  list.append(button("Copy code", () => {
    area.value = packSave();
    area.select();
    document.execCommand("copy");
    sfx.buy(3);
    notice("Save code copied");
  }));
  list.append(button("Restore from code", () => {
    try {
      const data = revive(decodeURIComponent(escape(atob(area.value.trim()))));
      restore(data);
      notice("Save restored");
    } catch (e) {
      sfx.no();
      notice("That code isn’t an Origin save");
    }
  }));
};
function restore(data) {
  save = data;
  keepPromise();
  persist();
  closePanel();
  openShop();
  shownCash = save.cash;
  home = false;
  page();
}
// ---- What today is, and what's coming
sheets.Today = (list) => {
  const plan = todayPlan();
  if (!plan) return;
  $("h2").textContent = plan.title;
  if (noteToday()) list.append(node(portrait(3) + "<div><b>" + nameOf(3) + "</b><small>" + noteToday() + "</small></div>", "hero"));
  list.append(node(plan.text, "story"));
  if (specialOut()) list.append(node(picture("month" + special()[0], [-14, -28, 29, 32], (m) => drinkModel(m, special()[0])) + "<div><small>Drink of the month</small><b>" + special()[0] + "</b></div>", "row"));
  if (["cats", "critic", "date"].includes(plan.id)) list.append(node(save.today.done ? "Gift collected. Come back tomorrow." : "Not collected yet.", "empty"));
  const name = (n) => (n === 1 ? "Tomorrow" : new Date(new Date().setDate(new Date().getDate() + n)).toLocaleDateString("en", { weekday: "long" }));
  for (const n of [1, 2, 3]) list.append(node(icon("Goals") + "<div><b>" + name(n) + "</b><small>" + dayPlan(n).title + "</small></div>", "row"));
  list.append(button("Got it", closePanel, "action"));
};
sheets["Reset progress?"] = (list) => {
  list.append(node("This erases your cart, towns, regulars and home for good.", "story"));
  list.append(button("Keep playing", closePanel, "action"));
  list.append(button("Erase all progress", () => {
    menu = true;
    restore(fresh());
  }, "quiet"));
};
