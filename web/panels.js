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
// Buy once on tap, or keep buying while held.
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
      action();
      wait = Math.max(55, wait * 0.72);
      timer = setTimeout(again, wait);
    };
    timer = setTimeout(again, wait);
  };
  el.onpointerup = el.onpointercancel = el.onpointerleave = stop;
  el.oncontextmenu = (e) => e.preventDefault();
  return el;
}
function closePanel() {
  const paying = panel === "Welcome back";
  panel = "";
  if (paying) {
    away = { money: 0, cups: 0, time: "" };
    collectAll();
  }
  checks = [];
  $("#shade").hidden = true;
  $("#shade").className = "";
  document.querySelectorAll("nav .on").forEach((el) => el.classList.remove("on"));
}
const sheets = {};
function openPanel(title) {
  cancelPour();
  const changed = panel !== title,
    list = $("article"),
    scroll = changed ? 0 : list.scrollTop;
  panel = title;
  checks = [];
  const shade = $("#shade");
  shade.hidden = false;
  shade.className = title === "Upgrade" ? "clear" : "";
  if (changed) {
    const sheet = $("section");
    sheet.style.animation = "none";
    void sheet.offsetWidth;
    sheet.style.animation = "";
  }
  $("h2").textContent = title;
  $("#tools").replaceChildren();
  list.replaceChildren();
  list.className = "";
  document.querySelectorAll("nav button").forEach((el) => el.classList.toggle("on", el.dataset.panel === title));
  (sheets[title] || sheets.Settings)(list);
  list.scrollTop = scroll;
  updatePanel();
}
const updatePanel = () => checks.forEach((fn) => fn());
const reopen = () => openPanel(panel);
function fill(el, have, cost) {
  el.style.setProperty("--fill", Math.min(100, Math.floor((have / cost) * 100)) + "%");
}

function drinkIcon(i) {
  const { rows, color } = drinkArt(stations[i][1]);
  return icon("drink", rows, color);
}
function buyStation(i, el) {
  const n = batch(i),
    cost = costOf(i, n);
  if (cost > save.cash || !n) return sfx.no();
  const before = save.lv[i],
    marks = milestoneCount(before);
  save.cash -= cost;
  save.lv[i] += n;
  count("bought", n);
  save.stats.best = Math.max(stat("best"), save.lv[i]);
  save.stats.kinds = Math.max(stat("kinds"), save.lv.filter(Boolean).length);
  const [x, y] = spotOf(el);
  sfx.buy(save.lv[i]);
  buzz(8);
  bump(el);
  sparks(x, y, 6);
  lastPress = performance.now();
  if (!before) {
    pop(stations[i][0].toUpperCase() + "!", 0, 90, "#ffe45e");
    confetti(0, 150, 36);
    sfx.fanfare();
    jolt(3);
    save.dp++;
    coinStream([0, 150], "#dream", 1, "dream");
    openPanel("Upgrade");
  } else if (milestoneCount(save.lv[i]) > marks) {
    pop("LEVEL " + save.lv[i] + "!", x - 40, y - 14, "#ffe45e", 2);
    pop(stations[i][1].toUpperCase() + " ×" + (perk("mile") ? "2.2" : "2"), x - 40, y + 8, "#ffffff");
    confetti(x - 30, y, 34, 120);
    sfx.fanfare();
    buzz([15, 30, 30]);
    jolt(3);
  }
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
// The one-time upgrades, cheapest first.
function cartUpgrades() {
  const list = [],
    put = (id, name, desc, cost, buy, art = "star") => list.push({ id, name, desc, cost, buy, art });
  if (improvements[save.shop]) {
    const [name, cost] = improvements[save.shop];
    put("shop", name, "Renovation " + (save.shop + 1) + " of 12 · all sales ×1.15", shopPrice(cost), () => {
      save.shop++;
      save.stats.reno = Math.max(stat("reno"), save.shop);
    }, "Upgrade");
  }
  if (staffCosts[save.staff])
    put("staff", save.staff ? "Train barista" : "Hire a barista", "All sales " + (1 + save.staff) + "× → " + (2 + save.staff) + "×", shopPrice(staffCosts[save.staff]), () => save.staff++, "Guests");
  if (!save.collector) put("collector", "Mochi on the till", "Payments collect themselves", collectorCost, () => (save.collector = 1), "coin");
  if (owned(5) && save.rank < 5)
    put("rank", "Cart star " + (save.rank + 1), "New canopy trim · all sales " + (1 + save.rank * 0.5) + "× → " + (1.5 + save.rank * 0.5) + "×", shopPrice(rankCosts[save.rank]), () => save.rank++);
  recipes.forEach(([name, drink], i) => {
    if (save.lv[i] >= 10 && !save.recipes.includes(i)) put("recipe" + i, name, drink + " sells for 3×", recipeCost(i), () => save.recipes.push(i), i);
  });
  if (!save.open && save.shop >= 12)
    put("open", "Open Origin Coffee", "Move indoors! All sales ×3, two new machines and new towns", shopPrice(openCost), () => {
      save.open = 1;
      save.stats.opened = 1;
    }, "Home");
  if (save.open && fittings[save.cafe])
    put("cafe", fittings[save.cafe][0], "Shop fitting " + (save.cafe + 1) + " of 6 · all sales ×1.5", shopPrice(fittings[save.cafe][1]), () => save.cafe++, "Home");
  return list.sort((a, b) => a.cost - b.cost);
}
function buyUpgrade(item) {
  if (item.cost > save.cash) return sfx.no();
  save.cash -= item.cost;
  item.buy();
  const opening = item.id === "open";
  if (["shop", "rank", "cafe", "open", "staff"].includes(item.id)) paintLayers(!opening);
  celebrate(item.name.toUpperCase() + "!");
  if (opening) {
    closePanel();
    openShop();
    jolt(6);
    confetti(-40, 100, 40, 150);
    confetti(40, 100, 40, 150);
    notice("Welcome to Origin Coffee! New machines are in, and new towns are calling.");
  } else openPanel("Upgrade");
  persist();
  hudNow();
}
function celebrate(text) {
  pop(text, 0, 92, "#ffe45e");
  confetti(0, 140, 40);
  sfx.fanfare();
  buzz([15, 30, 15]);
  jolt(2);
}
sheets.Upgrade = (list) => {
  const tools = $("#tools"),
    tabs = node("", "tabs"),
    upgrades = cartUpgrades();
  for (const [id, label] of [["machines", "Machines"], ["cart", inside() ? "Shop" : "Cart"]]) {
    const b = button(label, () => {
      tab = id;
      sfx.click();
      $("article").scrollTop = 0;
      openPanel("Upgrade");
    }, tab === id ? "on" : "");
    if (id === "cart") {
      const dot = document.createElement("i");
      b.append(dot);
      checks.push(() => {
        const n = upgrades.filter((u) => u.cost <= save.cash).length;
        dot.hidden = !n;
        setText(dot, String(n));
      });
    }
    tabs.append(b);
  }
  tools.append(tabs);
  if (tab === "cart") {
    const listed = upgrades.map((u) => u.id).join();
    upgrades.forEach((u) => {
      const row = node((typeof u.art === "number" ? drinkIcon(u.art) : icon(u.art)) + "<div><b></b><small></small></div>", "row");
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
    if (!upgrades.length) list.append(node("Every upgrade is yours.", "empty"));
    const locked = recipes.findIndex((_, i) => owned(i) && save.lv[i] < 10);
    if (locked >= 0) list.append(node("Level 10 " + stations[locked][0] + " unlocks a recipe", "empty"));
    if (!save.open && save.shop < 12) list.append(node("Finish all 12 renovations to open a real shop", "empty"));
    checks.push(() => {
      if (cartUpgrades().map((u) => u.id).join() !== listed) reopen();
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
  tools.append(picks);
  let mystery = 0;
  stations.forEach(([name, drink, period], i) => {
    if (!visibleStation(i)) return;
    if (!owned(i) && i && !owned(i - 1)) {
      if (!mystery++) list.append(node(icon("lock") + "<div><b>???</b><small>Buy the " + stations[i - 1][0] + " first</small></div>", "row locked"));
      return;
    }
    const row = node('<div class="tile">' + drinkIcon(i) + "<i></i><em></em></div><div><b>" + name + '</b><small></small><div class="bar"><i></i><span></span></div></div>', "row"),
      [label, bar, note, brew, level] = ["small", ".bar i", ".bar span", ".tile i", ".tile em"].map((q) => row.querySelector(q));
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
      setText(note, next ? "×2 at " + next : "Maxed out");
      bar.style.width = next ? ((lv - from) / (next - from)) * 100 + "%" : "100%";
      brew.style.height = lv ? (save.timers[i] / period) * 100 + "%" : "0";
      setText(b.firstChild, lv ? "+" + n : "Buy");
      setText(b.lastChild, cash(cost));
      b.disabled = cost > save.cash;
      fill(b, save.cash, cost);
    });
  });
};

sheets.Guests = (list) => {
  list.append(node("<b>" + met() + "</b> of " + regulars.length + " regulars met · <b>" + allHearts() + "</b> hearts · all sales +" + allHearts() * 2 + "%", "empty"));
  const grid = node("", "grid");
  regulars.forEach((person, id) => {
    const known = !!save.visits[id],
      b = button(portrait(id, known) + "<b>" + (known ? person[0] : "???") + "</b><small>" + (known ? heartRow(id) : places[person[8]][0]) + "</small>", () => {
        sfx.click();
        if (known) showGuest(id);
      }, "card" + (known ? "" : " unknown"));
    grid.append(b);
  });
  list.append(grid);
};
const heartRow = (id) => '<span class="hearts">' + "♥".repeat(heartsOf(id)) + "<i>" + "♥".repeat(5 - heartsOf(id)) + "</i></span>";
let shownGuest = 0;
function showGuest(id) {
  shownGuest = id;
  openPanel("Regular");
}
sheets.Regular = (list) => {
  const [name, , , , , , , fav, , stories] = regulars[shownGuest],
    n = heartsOf(shownGuest),
    visits = save.visits[shownGuest] || 0,
    next = heartVisits[n];
  $("h2").textContent = name;
  list.append(node(portrait(shownGuest) + "<div>" + heartRow(shownGuest) + "<small>" + short(visits) + " visits · loves " + stations[fav][1] + "</small>" + (next ? '<div class="bar"><i style="width:' + (visits / next) * 100 + '%"></i><span>next heart at ' + next + "</span></div>" : "") + "</div>", "hero"));
  stories.forEach((text, i) => {
    const need = [1, 3, 5][i];
    list.append(node(n >= need ? text : "Unlocks at " + "♥".repeat(need), "story" + (n >= need ? "" : " shut")));
  });
  list.append(button("All regulars", () => openPanel("Guests")));
};

sheets.Goals = (list) => {
  const open = goals.map((g, i) => i).filter((i) => !save.claimed.includes(i));
  list.append(node("Each finished goal adds 2% to all sales · <b>" + save.claimed.length + "</b> of " + goals.length, "empty"));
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
  if (!open.length) list.append(node("Every goal complete. Mochi is speechless.", "empty"));
};
function claimGoal(i, el) {
  if (save.claimed.includes(i) || !goalDone(i)) return;
  save.claimed.push(i);
  save.dp += goals[i][4];
  const at = spotOf(el);
  coinStream(at, "#dream", goals[i][4], "dream");
  confetti(at[0], at[1], 26);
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
  list.append(node("Each piece adds 5% to all sales · you have <b>" + save.dp + "</b> Dream Points", "empty"));
  furniture.forEach(([name, cost, desc], i) => {
    const have = has(i);
    shopRow(list, icon("Home"), name, desc, have ? "Owned" : "", cost, "dp", () => {
      if (have || save.dp < cost) return sfx.no();
      save.dp -= cost;
      save.items.push(i);
      celebrate(name.toUpperCase() + "!");
      persist();
      reopen();
    });
  });
};
sheets.Wardrobe = (list) => {
  const swatch = (color, light) => '<span class="swatch" style="background:' + color + ";box-shadow:inset 0 9px " + light + '"></span>';
  const rack = (items, ownedKey, wornKey, what) => {
    list.append(node(what, "title"));
    items.forEach(([name, cost, a, b], i) => {
      const have = save[ownedKey].includes(i),
        on = save[wornKey] === i;
      shopRow(list, swatch(a, b), name, on ? "Looking good" : have ? "In the wardrobe" : "New look", on ? "Wearing" : have ? "Wear" : "", cost, "dp", () => {
        if (!have) {
          if (save.dp < cost) return sfx.no();
          save.dp -= cost;
          save[ownedKey].push(i);
          celebrate(name.toUpperCase() + "!");
        } else sfx.buy(3);
        save[wornKey] = i;
        persist();
        reopen();
      });
    });
  };
  rack(aprons, "wear", "apron", "Keke’s aprons");
  rack(cats, "coats", "coat", "Mochi’s coat");
};

const postcards = {};
sheets.Travel = (list) => {
  const won = pendingBeans(),
    next = save.open ? beanTarget(won + 1) : 0;
  const intro = node(icon("bean") + "<div><b></b><small></small></div>", "hero beans");
  checks.push(() => {
    const now = pendingBeans();
    setText(intro.querySelector("b"), save.open ? "Moving now earns " + now + " Golden Bean" + (now === 1 ? "" : "s") : "Open Origin Coffee to start travelling");
    setText(intro.querySelector("small"), save.open ? "Next bean at " + cash(next) + " earned here (" + cash(save.run) + " so far)" : "New towns have new scenery, new regulars and Golden Beans");
    if (now !== won) reopen();
  });
  list.append(intro);
  places.forEach(([name, desc, bonus], i) => {
    const here = save.place === i,
      open = townUnlocked(i);
    const card = node('<div class="view"></div><div class="info"><b>' + (open ? name : "???") + "</b><small>" + (open ? desc : "Move once more to discover it") + "</small><small>All sales ×" + bonus + "</small></div>", "town" + (open ? "" : " shut") + (here ? " here" : ""));
    if (here && !won) card.append(node("You are here", "tag"));
    else if (open) {
      const b = button(here ? "Start fresh here" : "Move here", () => askTravel(i));
      b.disabled = !won;
      card.append(b);
    }
    list.append(card);
    if (open) queuePostcard(i, card.firstChild);
  });
  list.append(node("Golden Bean perks", "title"));
  list.append(node("You have <b>" + save.beans + "</b> to spend. Every bean ever earned also adds 10% to all sales (+" + save.allBeans * 10 + "%).", "empty"));
  perks.forEach((p) => {
    const lv = perk(p[0]),
      cost = perkCost(p),
      max = lv >= p[3];
    shopRow(list, icon("bean"), p[1], p[2] + (p[3] > 1 ? " · " + lv + "/" + p[3] : ""), max ? "Max" : "", cost, "beans", () => {
      if (max || save.beans < cost) return sfx.no();
      save.beans -= cost;
      save.perks[p[0]] = lv + 1;
      if (p[0] === "tips") save.collector = 1;
      if (p[0] === "blue" && save.shop < Math.min(12, (lv + 1) * 3)) {
        save.shop = Math.min(12, (lv + 1) * 3);
        paintLayers(true);
      }
      celebrate(p[1].toUpperCase() + "!");
      persist();
      reopen();
    });
  });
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
      crop.getContext("2d").drawImage(view, 0, -[84, 66, 58, 74, 62][i]);
      postcards[i] = crop.toDataURL();
    }
    show();
  }, 60 + i * 70);
}
let destination = 0;
function askTravel(i) {
  destination = i;
  openPanel("Pack up?");
}
sheets["Pack up?"] = (list) => {
  const won = pendingBeans();
  list.append(node(icon("bean") + "<div><b>" + places[destination][0] + "</b><small>You’ll earn " + won + " Golden Bean" + (won === 1 ? "" : "s") + " and start a fresh cart. Machines, cash, recipes and renovations stay behind.</small></div>", "hero beans"));
  list.append(node("<b>You keep</b> Golden Beans, perks, Dream Points, your home, wardrobe, regulars and goals. It’s a busier town, so prices are higher too.", "story"));
  list.append(button("Move to " + places[destination][0], () => goTravel(destination), "action"));
  list.append(button("Not yet", () => openPanel("Travel")));
};
function goTravel(i) {
  const wipe = $("#wipe");
  if (!wipe.hidden) return;
  closePanel();
  wipe.innerHTML = '<div>' + wordmark(places[i][0].toUpperCase(), Math.max(2, Math.floor(innerWidth / 130))) + "<small>" + places[i][1] + "</small></div>";
  wipe.hidden = false;
  wipe.className = "in";
  sfx.travel();
  setTimeout(() => {
    const won = travel(i);
    bits = [];
    golden = null;
    openShop();
    paintLayers(false);
    persist();
    hudNow();
    wipe.className = "out";
    setTimeout(() => {
      wipe.hidden = true;
      if (won) {
        pop("+" + won + " GOLDEN BEANS", 0, 90, "#ffe45e");
        for (let k = 0; k < Math.min(16, won); k++) add("bean", spread(60), -10 - k * 9, { vy: 30, g: 120, life: 2.6, wait: k * 0.05 });
        confetti(0, 120, 50, 140);
        sfx.fanfare();
        notice("Spend Golden Beans on perks in Travel");
      }
    }, 650);
  }, 1900);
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

sheets.Settings = (list) => {
  const toggle = (label, k, after) =>
    list.append(button(label + " " + (save[k] ? "on" : "off"), () => {
      save[k] = !save[k];
      after?.();
      persist();
      reopen();
    }));
  const pair = node("", "pair");
  list.append(pair);
  toggle("Sound", "sound");
  toggle("Music", "music");
  toggle("Vibration", "buzz", () => buzz(20));
  const order = ["auto", "day", "dusk", "night"],
    names = { auto: "changes", day: "day", dusk: "sunset", night: "night" };
  list.append(button("Sky: " + names[save.sky], () => {
    save.sky = order[(order.indexOf(save.sky) + 1) % 4];
    paintLayers(true);
    persist();
    reopen();
  }));
  pair.append(...[...list.querySelectorAll(":scope > button")]);
  list.append(button("How to play", () => openPanel("How to play")));
  list.append(button("Back up save", () => openPanel("Back up save")));
  if (!menu) list.append(button("Title screen", () => {
    menu = true;
    home = false;
    page();
  }));
  if (window.KekeUpdates) list.append(button("Check for updates", () => {
    persist();
    window.KekeUpdates.check();
  }));
  list.append(button("Statistics", () => openPanel("Statistics")));
  list.append(button("Reset progress", () => openPanel("Reset progress?"), "quiet"));
  list.append(button("Secret Dev Settings", () => openPanel("Dev settings"), "secret"));
};
sheets["Dev settings"] = (list) => {
  list.append(node("Shortcuts for testing. They change your real save.", "empty"));
  const cheats = [
    ["+1 hour of sales", () => gainCash(Math.max(1000, perSecond() * 3600))],
    ["+10 Dream Points", () => (save.dp += 10)],
    ["+5 Golden Beans", () => ((save.beans += 5), (save.allBeans += 5))],
    ["Fill the rush bar", () => (save.meter = 1)],
    ["Send a golden bean", () => ((nextGolden = 0), closePanel())],
    ["Open the shop", () => ((save.shop = 12), (save.open = save.stats.opened = 1), paintLayers(false), openShop())],
    ["Reach the next town", () => (save.run = Math.max(save.run, beanUnit() * 1.01))],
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
  list.append(node(`<p><b>Tap your cart</b> to brew by hand. Keep tapping to build a combo.</p>
    <p><b>Customers pay on their own.</b> Tap Collect to bank it, or let Mochi run the till later.</p>
    <p><b>Hold to pour</b> and let go in the green. Perfect pours stack up to two minutes of extra cash, and streaks raise it to 4×.</p>
    <p><b>Fill the rush bar</b> by tapping, serving and pouring, then set it off for 3× everything.</p>
    <p><b>Watch the sky</b> for golden beans, and pet Mochi. Always pet Mochi.</p>
    <p><b>Level up machines.</b> Levels 10, 25, 50 and every 50 after that double their drink. Hold the button to buy fast.</p>
    <p><b>Finish 12 renovations</b> to open Origin Coffee, then move to new towns for Golden Beans and permanent perks.</p>
    <p>Origin keeps selling while the app is closed.</p>`, "guide"));
  list.append(button("Got it", closePanel, "action"));
};
sheets.Statistics = (list) => {
  const rows = [
    ["Cups sold", short(stat("cups"))], ["Earned in total", cash(save.life)], ["Taps", short(stat("taps"))],
    ["Perfect pours", short(stat("perfect"))], ["Best streak", short(stat("bestStreak"))], ["Rushes", short(stat("rushes"))],
    ["Golden beans caught", short(stat("goldens"))], ["Orders filled", short(stat("orders"))], ["Times Mochi was petted", short(stat("pets"))],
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
      notice("That code isn’t a Keke save");
    }
  }));
};
function restore(data) {
  save = data;
  persist();
  closePanel();
  openShop();
  shownCash = save.cash;
  home = false;
  page();
}
sheets["Reset progress?"] = (list) => {
  list.append(node("This erases your cart, towns, regulars and home for good.", "story"));
  list.append(button("Keep playing", closePanel, "action"));
  list.append(button("Erase all progress", () => {
    menu = true;
    restore(fresh());
  }, "quiet"));
};
