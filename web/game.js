const $ = (q) => document.querySelector(q),
  key = "origin.v1";
const machines = [
  ["Drip Machine", "Black Coffee", 3, 1, 0],
  ["French Press", "Handmade Black Coffee", 10, 5, 25, 0],
  ["Pour-over Station", "Pour-over Coffee", 15, 8, 100],
  ["Moka Pot", "Basic Espresso", 3, 3, 50, 1],
  ["Cold Brew Station", "Cold Brew", 6, 3, 150],
  ["Half-sized Breville", "Espresso Shot", 3, 5, 250, 3],
  ["Full Breville", "Espresso Shot", 3, 7, 500, 5],
  ["Matcha Station", "Matcha", 10, 10, 750],
];
const furniture = [
  ["Plant", 1],
  ["Lamp", 1],
  ["Cat", 2],
  ["Star mobile", 1],
  ["Record player", 2],
];
function fresh() {
  return {
    cash: 0,
    dp: 0,
    main: 0,
    side: [],
    mods: [],
    items: [],
    timers: Array(8).fill(0),
    time: Date.now(),
    sound: true,
    count: 0,
    orders: 0,
    served: 0,
    rush: 0,
    staff: 0,
    shop: 0,
    tray: {},
    receipts: {},
    cafe: 0,
    night: false,
    rank: 0,
    nextGift: 10,
  };
}
const previous = JSON.parse(localStorage.getItem(key));
if (previous && previous.shop === undefined) previous.shop = 10;
let save = Object.assign(fresh(), previous),
  home = false,
  menu = true,
  panel = "",
  audio;
const active = () => [save.main, ...save.side];
const cash = (n) =>
  "$" +
  (n >= 100000
    ? Intl.NumberFormat("en", { notation: "compact" }).format(n)
    : n.toFixed(2));
function persist() {
  localStorage.setItem(key, JSON.stringify(save));
  $("#money").innerHTML = icon("coin") + cash(save.cash);
  $("#points").innerHTML =
    icon("star") + save.dp + " Dream Point" + (save.dp === 1 ? "" : "s");
  hud();
}
function ding() {
  tone(520, 0.12);
}
function toast(msg) {
  let el = $("aside");
  el.textContent = msg;
  el.className = "";
  void el.offsetWidth;
  el.className = "show";
}
function earn(offline = false) {
  let now = Date.now(),
    elapsed = Math.max(0, (now - save.time) / 1000),
    produced = 0;
  // Only drinks finished inside the bonus window earn double, even across a reload.
  const boostedSeconds = Math.min(
    elapsed,
    Math.max(0, (save.rush - save.time) / 1000),
  );
  save.time = now;
  for (let i of active()) {
    let [, drink, period, value] = machines[i];
    const boosted = Math.floor((save.timers[i] + boostedSeconds) / period);
    let time = save.timers[i] + elapsed,
      n = Math.floor(time / period);
    save.timers[i] = time % period;
    if (!n) continue;
    produced += n;
    let iced = false,
      milked = false;
    for (let m of save.mods) {
      if (i !== 6 && !(i === 7 && m === "Ice")) continue;
      let milk = m === "Milk",
        chance = milk ? 0.1 : 0.05;
      if (offline || n > 1) value += chance * (milk ? 1 : 0.5);
      else if (Math.random() < chance) {
        value += milk ? 1 : 0.5;
        if (milk) milked = true;
        else iced = true;
      }
    }
    if (milked) drink = "Latte";
    if (iced) drink = "Iced " + drink;
    const amount =
      (n + boosted) * value * rankBonus() * staffBonus() * shopBonus();
    if (offline) recordPayment(drink, n, Math.round(amount * 100), true);
    else stack(drink, n, amount);
  }
  if (produced && offline)
    toast("You sold " + produced + " coffees while you were away!");
  if (produced || offline) {
    persist();
    if (panel) updateButtons();
  }
}
const art = {
  coin: [
    "...oooo...",
    "..oyyyyo..",
    ".oywwyyyo.",
    "oywyaayyyo",
    "oywyayayoo",
    "oyyyayayoo",
    "oayyyaayao",
    ".oayyyyao.",
    "..oaaaao..",
    "...oooo...",
  ],
  star: [
    "....oo....",
    "...oppo...",
    "...oplo...",
    ".oopwploo.",
    "opwwpppllo",
    ".oppppllo.",
    "..oppllo..",
    "..opoolo..",
    ".ooo..ooo.",
  ],
  gear: [
    "....ooo....",
    ".oo.ogo.oo.",
    "oggoogooggo",
    "ogggggggggo",
    ".oggwwwggo.",
    "oogwooogwoo",
    "oggwooogwgo",
    "oogwgggwgoo",
    ".ogwwwwwgo.",
    "ogggggggggo",
    "ogooggggogo",
    ".o..ogo..o.",
    "....ooo....",
  ],
  play: [
    "oo.......",
    "owoo.....",
    "owwwoo...",
    "owwwwwo..",
    "owwwwwwoo",
    "owwwwwo..",
    "owwwoo...",
    "owoo.....",
    "oo.......",
  ],
  cup,
  Cart: [
    ".oooooooooo.",
    ".orwwrrwwro.",
    "owrwwrrwwrwo",
    "owrwwrrwwrwo",
    ".oooooooooo.",
    ".ob......bo.",
    ".ob...oo.bo.",
    "oooooooooooo",
    "oyyyyyyyyyyo",
    ".obbbbbbbbo.",
    ".oooooooooo.",
    "..oo....oo..",
  ],
  Upgrade: [
    ".....oo.....",
    "....ollo....",
    "...olwwlo...",
    "..olwggglo..",
    ".olwggggglo.",
    "olgggggggggo",
    "ooooggggoooo",
    "...olgggo...",
    "...olgggo...",
    "...oggggo...",
    "...oooooo...",
  ],
  Recipes: [
    "..oooooooo..",
    ".owwwwwwwbo.",
    ".obbbbbbbbo.",
    ".orrrrrrrbo.",
    ".orrwwwrrbo.",
    ".orwwwwwrbo.",
    ".orrwwwrrbo.",
    ".orrrrrrrbo.",
    ".oooooooooo.",
    ".owwwwwwwwo.",
    "..oooooooo..",
  ],
  Home: [
    ".....oo.....",
    "....orro.oo.",
    "...orrrrobo.",
    "..orwrrrroo.",
    ".orwrrrrrro.",
    "orrrrrrrrrro",
    "oowwwwwwwwoo",
    ".owwoooowwo.",
    ".owwobbowwo.",
    ".owwobyowwo.",
    ".owwobbowwo.",
    ".oooooooooo.",
  ],
};
function icon(k, custom, color) {
  let rows = custom || art[k],
    colors = {
      o: ink,
      w: cream,
      b: wood,
      r: "#e8724d",
      y: "#ffd649",
      a: "#dd8423",
      p: "#c799f3",
      l: k === "star" ? "#9060c7" : "#c6ea6d",
      g: color || (k === "gear" ? "#99abba" : "#73ae55"),
    };
  let paths = {};
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (colors[v])
        paths[v] = (paths[v] || "") + "M" + x + " " + y + "h1v1h-1Z";
    }),
  );
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    rows[0].length +
    " " +
    rows.length +
    '" shape-rendering="crispEdges">' +
    Object.entries(paths)
      .map(([v, d]) => '<path fill="' + colors[v] + '" d="' + d + '"/>')
      .join("") +
    "</svg>"
  );
}
function button(text, action, cls = "") {
  let el = document.createElement("button");
  el.innerHTML = text;
  el.className = cls;
  el.onclick = action;
  return el;
}
function offered(i) {
  const prev = machines[i][5];
  if (prev !== undefined) return save.main === prev;
  return (
    i !== 0 && !save.side.includes(i) && (i !== 7 || save.mods.includes("Milk"))
  );
}
function page() {
  targetX = kx = 0;
  targetY = ky = 235;
  closePanel();
  let f = $("footer");
  f.replaceChildren();
  $("#money").hidden = menu || home;
  $("#points").hidden = menu || !home;
  const gear = $("#gear");
  gear.innerHTML = menu
    ? icon("gear")
    : home
      ? inside()
        ? "Back to Origin"
        : "Back to cart"
      : "Menu";
  gear.setAttribute(
    "aria-label",
    menu
      ? "Settings"
      : home
        ? inside()
          ? "Back to Origin"
          : "Back to cart"
        : "Menu",
  );
  gear.onclick = () => {
    if (home) {
      home = false;
      page();
    } else openPanel(menu ? "Settings" : "Menu");
  };
  f.className = menu || home ? "" : "controls";
  if (menu)
    f.append(
      button(
        icon("play") + wordmark("Play", 3),
        () => {
          openShop();
          menu = false;
          page();
        },
        "action play",
      ),
    );
  else if (home)
    f.append(
      button(
        icon("star") + "Furnish",
        () => openPanel("Furnishings"),
        "action",
      ),
    );
  else {
    const info = document.createElement("div");
    info.className = "explanation";
    info.innerHTML =
      '<div></div><div aria-hidden="true" class="meter"><i></i></div>';
    const sell = pourControl();
    let upgrade = button("Upgrade", () => openPanel("Upgrade"), "upgrade");
    upgrade.setAttribute("aria-label", "Upgrade");
    const tray = document.createElement("div");
    tray.className = "tray";
    const collect = button("Collect all", collectAll, "action sell");
    collect.setAttribute("aria-label", "Collect all");
    f.append(info, tray, collect, sell, upgrade);
  }
  if (menu) f.firstChild.setAttribute("aria-label", "Play");
  resize();
  hud();
}
let checks = [];
function updateButtons() {
  checks.forEach((fn) => fn());
}
function closePanel() {
  panel = "";
  $("#shade").hidden = true;
  checks = [];
}
function openPanel(title) {
  cancelPour();
  const changed = panel !== title;
  panel = title;
  checks = [];
  $("#shade").hidden = false;
  $("h2").textContent = title === "Upgrade" ? "Upgrades" : title;
  let list = $("article");
  list.replaceChildren();
  if (changed) list.scrollTop = 0;
  function add(label, action) {
    list.append(button(label, action));
  }
  function row(kind, name, desc, text, condition, action) {
    let el = document.createElement("div");
    el.className = "row";
    el.innerHTML =
      icon(kind) + "<div>" + name + "<small>" + desc + "</small></div>";
    let b = button(text, () => {
      earn();
      if (condition()) {
        const opening = !inside();
        action();
        celebrate(innerWidth / 2, innerHeight * 0.58);
        resize();
        persist();
        if (opening && inside()) {
          closePanel();
          openShop();
          toast("Welcome to Origin! Order on the right, pick up on the left.");
          tone(880, 0.35, 0.35);
        } else openPanel(title);
      }
    });
    checks.push(() => (b.disabled = !condition()));
    el.append(b);
    list.append(el);
  }
  if (title === "Menu") {
    add("How to play", () => openPanel("How to play"));
    add(icon("Home") + "Home", () => {
      home = true;
      page();
    });

    add(icon("gear") + "Settings", () => openPanel("Settings"));
  } else if (title === "How to play") {
    list.innerHTML = `<div class="guide">
      <p><b>Customers pay automatically.</b> They take a drink and leave. Tap Collect all to move payments and tips into your cash balance, including sales made while away.</p>
      <p><b>Hold to pour.</b> Release in green for 25 seconds of double cash. A partial pour gives 8 seconds. Overflow earns no bonus.</p>
      <p><b>Hire a barista</b> for permanent double income, even offline. Training adds another multiplier level. Pouring by hand is always optional.</p>
      <p><b>Upgrade</b> buys better machines. Main upgrades earn Dream Points to spend at Home.</p>
      <p><b>Tips come automatically.</b> Every completed order earns a cash bonus. Tap the cat’s gift for a bonus.</p>
    </div>`;
    add(inside() ? "Back to Origin" : "Back to cart", closePanel);
  } else if (title === "Upgrade") {
    list.innerHTML =
      "<small>Base sales · " +
      cash(perMinute()) +
      "/min · " +
      active()
        .map((i) => machines[i][0])
        .join(" + ") +
      "</small>";
    if (inside()) {
      list.innerHTML =
        "<b>Origin Coffee</b><small>" +
        cash(perMinute()) +
        "/min · " +
        save.cafe +
        " of " +
        fittings.length +
        " upgrades</small>";
      fittings.forEach(([name, cost], index) => {
        const owned = index < save.cafe,
          next = index === save.cafe;
        row(
          "star",
          name,
          owned
            ? "Installed"
            : next
              ? "Permanent +25% of opening sales" +
                gain(perMinute() / (4 + save.cafe))
              : "Requires " + fittings[index - 1][0],
          owned ? "Done" : "$" + cost,
          () => next && save.cash >= cost,
          () => {
            save.cash -= cost;
            save.cafe++;
            save.dp++;
            toast(name + " · +1 Dream Point");
          },
        );
      });
      updateButtons();
      return;
    }
    list.insertAdjacentHTML(
      "beforeend",
      "<small>Open Origin · Finish " + unfinished().join(", ") + "</small>",
    );
    const next = improvements[save.shop];
    if (next) {
      const [name, cost] = next;
      row(
        "Cart",
        name,
        "Cart improvement " +
          (save.shop + 1) +
          " of " +
          improvements.length +
          gain((perMinute() * 0.15) / shopBonus()),
        "$" + cost,
        () => save.cash >= cost,
        () => {
          save.cash -= cost;
          save.shop++;
        },
      );
    }
    const price = staffCosts[save.staff];
    if (price)
      row(
        "star",
        save.staff ? "Train barista" : "Hire barista",
        "Permanent " +
          (staffBonus() + 1) +
          "× sales, even offline" +
          gain(perMinute() / staffBonus()),
        "$" + price,
        () => save.cash >= price,
        () => {
          save.cash -= price;
          save.staff++;
        },
      );
    else
      list.insertAdjacentHTML(
        "beforeend",
        "<small>Barista · 5× automatic sales</small>",
      );
    machines.forEach(([name, drink, period, value, cost, prev], i) => {
      if (!offered(i)) return;
      const main = prev !== undefined;
      let note = main
        ? "Replaces " + machines[prev][0] + " · +1 Dream Point"
        : "Adds another machine";
      row(
        "cup",
        name,
        drink +
          " · $" +
          value +
          " / " +
          period +
          "s<br>" +
          note +
          gain(perMinute([i]) - (main ? perMinute([prev]) : 0)),
        "$" + cost,
        () => offered(i) && save.cash >= cost,
        () => {
          save.cash -= cost;
          if (main) {
            save.main = i;
            save.dp++;
            toast("+1 Dream Point");
          } else save.side.push(i);
        },
      );
    });

    if (save.main === 6) {
      let maxed = save.rank === 5;
      row(
        "star",
        "Cart rank " + save.rank,
        maxed
          ? "All five stars · 3.5× sale prices"
          : "New canopy trim · " +
              (rankBonus() + 0.5) +
              "× sale prices · +1 DP" +
              gain((perMinute() * 0.5) / rankBonus()),
        maxed ? "Max" : "$" + rankCost(),
        () => !maxed && save.cash >= rankCost(),
        () => {
          save.cash -= rankCost();
          save.rank++;
          save.dp++;
          toast("New canopy! +1 Dream Point");
        },
      );
    }
    list.insertAdjacentHTML("beforeend", "<b>Recipes</b>");
    if (save.main !== 6)
      list.insertAdjacentHTML(
        "beforeend",
        "<small>Unlock Full Breville for Milk and Ice.</small>",
      );
    else
      for (let m of ["Milk", "Ice"]) {
        let on = save.mods.includes(m);
        row(
          "Recipes",
          m,
          (m === "Milk"
            ? "10% Latte · +$1 · Enables Matcha"
            : "5% Iced Espresso or Matcha · +$0.50") +
            (on
              ? ""
              : gain(perMinute(active(), [...save.mods, m]) - perMinute())),
          on ? "Active" : "Unlock",
          () => !on,
          () => {
            save.mods.push(m);
            save.mods.sort().reverse();
          },
        );
      }
  } else if (title === "Furnishings") {
    list.innerHTML =
      "<small>Earn Dream Points from main upgrades and your first 50 cups.</small>";
    furniture.forEach(([name, cost], i) => {
      let owned = save.items.includes(i);
      row(
        "Home",
        name,
        cost + " Dream Point" + (cost === 1 ? "" : "s"),
        owned ? "Owned" : "Buy",
        () => !owned && save.dp >= cost,
        () => {
          save.items.push(i);
          save.dp -= cost;
        },
      );
    });
  } else if (title === "Settings") {
    list.innerHTML =
      "<center>" +
      save.count +
      " cups sold · " +
      save.dp +
      " Dream Points</center>";
    add("Sound " + (save.sound ? "on" : "off"), () => {
      save.sound = !save.sound;
      persist();
      openPanel(title);
    });
    add(
      save.orders < 2
        ? "Moonlight · " + save.orders + "/2 orders"
        : save.night
          ? "Switch to sunset"
          : "Switch to moonlight",
      () => {
        if (save.orders < 2)
          return toast("Complete 2 orders to unlock moonlight");
        save.night = !save.night;
        persist();
        resize();
        openPanel(title);
      },
    );
    if (!menu)
      add("Title screen", () => {
        menu = true;
        home = false;
        page();
      });
    if (window.KekeUpdates) {
      add("Check for updates", () => {
        persist();
        window.KekeUpdates.check();
      });
    }
    add("Reset progress", () => openPanel("Reset progress?"));
    let dev = button("Secret Dev Settings", () => openPanel("Dev settings"));
    dev.style.cssText =
      "font:700 12px Round;opacity:.65;border:0;box-shadow:none";
    list.append(dev);
  } else if (title === "Dev settings") {
    for (let [k, n] of [
      ["cash", 100],
      ["dp", 5],
    ])
      add("+" + n + (k === "dp" ? " DP" : " Cash"), () => {
        save[k] += n;
        persist();
        toast(cash(save.cash) + " · " + save.dp + " DP");
      });
  } else {
    add("Cancel", closePanel);
    add("Erase all progress", () => {
      save = fresh();
      persist();
      menu = true;
      home = false;
      page();
      toast("Progress reset");
    });
  }
  updateButtons();
}
$("#close").onclick = closePanel;
$("#shade").onclick = (e) => {
  if (e.target === $("#shade")) closePanel();
};
let start;
$("#handle").onpointerdown = (e) => {
  start = e.clientY;
  e.target.setPointerCapture(e.pointerId);
};
$("#handle").onpointerup = (e) => {
  if (e.clientY - start > 40) closePanel();
};
document.addEventListener(
  "click",
  (e) => {
    if (window.AudioContext) {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume();
      if (!e.target.closest(".boost")) ding();
    }
  },
  true,
);
window.onresize = resize;
window.onkeydown = (e) => {
  if (e.key === "Escape") closePanel();
};
function sleep() {
  cancelPour();
  earn();
  persist();
}
document.onvisibilitychange = () => (document.hidden ? sleep() : earn(true));
window.onpagehide = sleep;
window.onpageshow = () => earn(true);
let last = 0;
function loop(t) {
  if (!document.hidden && t - last > 40) {
    earn();
    if (!menu) updateGuests(t);
    draw(t);
    if (pouring || save.rush > Date.now() - 200 || $(".hot")) pourDisplay();
    last = t;
  }
  requestAnimationFrame(loop);
}
document.fonts.load("bold 16px Round").then(() => {
  earn(true);
  page();
  requestAnimationFrame(loop);
});
