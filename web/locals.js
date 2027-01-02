// What makes every town its own: how the machines look there, the moment that comes round
// every few minutes, and the medals to be won. The numbers are in data.js and economy.js.

// ---- Machines. Every town has its own enamel, metal and trim, and a machine that has
// come far stands on something better: cork, brass, marble, and gold with a star. At level
// 300 it turns to crystal, at 500 to starlight, and at 1,000 to every color there is.
const townFinish = [
  null,
  { paint: "#3f86a8", metal: "#dfe8ea", dark: "#24435c", rail: "#c99a4e" },
  { paint: "#ef8fa6", metal: "#efd2c8", dark: "#6e3f54", rail: "#c9788a" },
  { paint: "#b8323e", metal: "#d3e2e6", dark: "#30483c", rail: "#7d5a3c" },
  { paint: "#8a72e6", metal: "#eef1fb", dark: "#2d2b52", rail: "#5fd8e8" },
  { paint: "#6fa8ee", metal: "#fbf3e4", dark: "#54648f", rail: "#f0c65a" },
  { paint: "#f2a81e", metal: "#d4ecf8", dark: "#4b3f8c", rail: "#ff6f9c" },
  { paint: "#cf5230", metal: "#ecdccc", dark: "#4c2c30", rail: "#eda050" },
  { paint: "#ee5f9f", metal: "#f8dcec", dark: "#74386a", rail: "#e0b8f0" },
  { paint: "#38a494", metal: "#f4e6c8", dark: "#5c4434", rail: "#f2b53c" },
];
// Coffee, tea and glass look the same everywhere
const neverPainted = new Set(["#7a4531", "#4f2f2c", "#6f3f2e", "#85523a", "#a06c49", "#9a5a35", "#4d2a22", "#b0483f", "#c9584a", "#a8d86a", "#5f9a58", "#6b3d2c", "#7a4a3c", "#e2bf82"]);
const machineTops = { 0: [5, -29], 1: [0, -32], 2: [0, -25], 3: [1, -33], 4: [0, -45], 5: [6, -35], 6: [17, -35], 7: [8, -18], 8: [-1, -36], 9: [-4, -41] };
const lookLevels = [25, 50, 100, 200, 300, 500, 1000];
const machineTier = (i) => lookLevels.filter((n) => save.lv[i] >= n).length;
const finishKey = (i) => (typeof i === "number" ? save.place + "." + machineTier(i) : "");
const repaint = (color, to, from) => {
  const [h, sat, l] = toHsl(to),
    was = toHsl(color)[2];
  return css(fromHsl(h, sat, Math.max(0.08, Math.min(0.95, l + (was - from) * 0.8))));
};
function dressMachine(m, i, place = save.place, tier = machineTier(i)) {
  const f = townFinish[place] || farTown(place)?.finish;
  if (f && tier < 5) for (const p of m.parts) {
    if (p.kind === 3 || typeof p.color !== "string" || neverPainted.has(p.color)) continue;
    const [h, sat, l] = toHsl(p.color);
    // Cream cups and clear glass stay
    if (l > 0.89 || (h > 170 && h < 215 && l > 0.8 && sat > 0.3)) continue;
    if (p.color === "#d9a24e") p.color = repaint(p.color, f.rail, 0.58);
    else if (sat < 0.24) p.color = l < 0.42 ? repaint(p.color, f.dark, 0.24) : repaint(p.color, f.metal, 0.77);
    else if (h < 50 || h > 330) p.color = repaint(p.color, f.paint, l < 0.42 ? 0.36 : 0.56);
  }
  if (tier > 4) grandFinish(m, tier);
  const [x, y] = machineTops[i];
  m.next();
  if (place === 1) for (let k = 0; k < 5; k++) m.limb(x, y - 1, 1.3, x + Math.cos(k * 1.257 - 1.57) * 3.4, y - 1 + Math.sin(k * 1.257 - 1.57) * 3.2, 0.7, "#ff9a7a");
  else if (place === 2) for (let k = 0; k < 5; k++) m.ball(x + Math.cos(k * 1.257 - 1.57) * 2.3, y - 1 + Math.sin(k * 1.257 - 1.57) * 2.1, 1.7, 1.6, "#ffd3de");
  else if (place === 3) m.ball(x, y, 5, 1.9, "#f6fbff").ball(x - 3, y + 0.8, 2.4, 1.6, "#f6fbff").ball(x + 3.4, y + 1, 2, 1.5, "#f6fbff");
  else if (place === 4) m.limb(x, y + 1, 0.7, x + 2, y - 5, 0.6, f.metal).next().ball(x + 2, y - 6, 1.7, 1.7, "#7ff3ff", { gloss: 1 });
  else if (place === 5) m.ball(x, y, 4.4, 2.6, "#ffffff").ball(x - 3.4, y + 1, 2.8, 2, "#ffffff").ball(x + 3.4, y + 1, 3, 2.2, "#ffffff").ball(x + 0.6, y - 1.8, 2.8, 2.2, "#ffffff");
  else if (place > 5) farTops[place - 6](m, x, y);
  if (place === 2) m.dot(x - 0.5, y - 1.5, 1, 1, solid("#e9a52c"));
  if (!tier) return;
  const wide = footprint[i] / 2 + 1;
  m.next().slab(-wide, 0, wide * 2, 3, ["", "#b98a5a", "#d9a24e", "#f1ece2", "#f2bd3a", "#a8dcf0", "#40408c", "#ffb0c8"][tier], { corner: 1, gloss: tier > 1 ? 1 : 0, round: 0.3 });
  if (tier === 3) m.dot(-wide + 1, 2, wide * 2 - 2, 1, solid("#d9a24e"));
  if (tier > 3) for (const k of [-1, 1]) m.next().ball(k * (wide - 2), 0, 2, 2, ["#fff0a0", "#e8fbff", "#ffe9a0", "#9ae8c0"][tier - 4], { gloss: 1 });
  if (tier === 7) for (let k = 0; k < wide * 2 - 5; k++) m.dot(Math.round(-wide) + 3 + k, 1, 1, 1, solid(css(fromHsl((k * 360) / (wide * 2 - 5), 0.8, 0.66))));
}

// The whole machine in another material. Wood, coffee and cups stay what they are.
function grandFinish(m, tier) {
  const bodies = m.parts.filter((p) => p.kind !== 3 && typeof p.color === "string" && !neverPainted.has(p.color)),
    middle = (p) => [p.kind === 1 ? (p.x + p.X) / 2 : p.x + (p.w || 0) / 2, p.kind === 1 ? (p.y + p.Y) / 2 : p.y + (p.h || 0) / 2],
    done = [];
  for (const p of bodies) {
    const [h, sat, l] = toHsl(p.color), [px, py] = middle(p);
    // Cream cups and clear glass stay
    if (l > 0.89 || (h > 170 && h < 215 && l > 0.8 && sat > 0.3)) continue;
    if (tier === 5) p.color = p.color === "#d9a24e" ? "#f4fbff" : css(fromHsl(sat < 0.24 ? 196 : 268, 0.62, Math.max(0.6, Math.min(0.88, 0.7 + (l - 0.5) * 0.35))));
    else if (tier === 6) p.color = p.color === "#d9a24e" ? "#ffd76a" : css(fromHsl(sat < 0.24 ? 236 : 268, 0.5, Math.max(0.24, Math.min(0.56, 0.36 + (l - 0.5) * 0.3))));
    else p.color = p.color === "#d9a24e" ? "#fff2c0" : css(fromHsl((((py + 46) * 7.5 + px * 3) % 360 + 360) % 360, 0.72, Math.max(0.56, Math.min(0.76, 0.66 + (l - 0.5) * 0.25))));
    p.gloss = 1;
    done.push(p);
  }
  // Facets catch the light, or a few stars show
  m.next();
  done.filter((p) => (p.w > 5 && p.h > 5) || (p.rx > 4 && p.ry > 4)).slice(0, 5).forEach((p, k) => {
    const [px, py] = middle(p), wide = (p.w || p.rx * 2) / 2 - 2, tall = (p.h || p.ry * 2) / 2 - 2;
    if (tier === 5) for (let j = 0; j < Math.min(5, tall); j++) m.dot(px - wide * 0.3 + 2 - j, py - tall * 0.5 + j, 2, 1, solid("#ffffff"), p.color);
    else for (let j = 0; j < (tier === 6 ? 5 : 2); j++) m.dot(px + Math.sin(j * 2.4 + k) * wide * 0.8, py + Math.cos(j * 4.1 + k * 2) * tall * 0.8, 1, 1, solid(j % 2 ? "#ffffff" : "#ffe9a0"));
  });
}

// ---- The moment. Bells, the ferry, petals, lights in the sky or meteors: everybody is
// out and about for a while, and sales go up.
const townMoment = { next: performance.now() + 150e3, bit: 0 };
const momentLeft = () => (save.boosts.local?.until || 0) - Date.now();
const momentOn = () => momentLeft() > 0;
function startMoment() {
  const [name, shout] = townEvents[save.place];
  boost("local", eventMult(), 25);
  count("moments");
  pop(shout, 0, 96, "#ffe45e");
  if (stat("moments") < 3) notice(name + ": sales ×" + short(eventMult()) + " for a little while");
  save.place >= 3 ? sfx.shiny() : sfx.travel();
}
function runMoment(now, dt) {
  if (home || menu) return;
  if (momentOn()) {
    townMoment.next = now + (210 + Math.random() * 80) * 1000;
    townMoment.bit -= dt;
    if (townMoment.bit > 0 || panel || calm) return;
    townMoment.bit = save.place === 4 ? 0.55 : 0.2;
    const x = spread(W / 2);
    if (save.place === 0) Math.random() < 0.6 ? add("note", x, 90 + Math.random() * 60, { vy: -14, life: 1.6, color: "#ffe9a0" }) : add("bird", -W / 2, 60 + Math.random() * 50, { vx: 60 + Math.random() * 30, vy: -4, life: 3.2 });
    else if (save.place === 1) add("bird", W / 2, 60 + Math.random() * 50, { vx: -55 - Math.random() * 30, vy: spread(4), life: 3.4 });
    else if (save.place === 2) for (let k = 0; k < 3; k++) add("petal", spread(W / 2), 60 + Math.random() * 40, { vx: -14, vy: 22, life: 4, turn: Math.floor(Math.random() * 4), shape: "petal", color: petalMix[Math.floor(Math.random() * petalMix.length)] });
    else if (save.place === 3) add("fleck", x, 70 + Math.random() * 60, { vy: 6, life: 2.2, size: 1 + Math.floor(Math.random() * 2), color: ["#6effc0", "#5fd8ff", "#c98aff"][Math.floor(Math.random() * 3)] });
    else if (save.place === 5) add("spark", x, 70 + Math.random() * 70, { vy: 8, life: 1.8, color: ["#ffffff", "#bfe4ff", "#ffe9a0"][Math.floor(Math.random() * 3)] });
    else if (save.place > 5) farMoment(x);
    else if (!underRoof()) add("shoot", x + 40, 14 + Math.random() * 60, { vx: 150, vy: 110, life: 0.8 });
    else add("fleck", x, 60 + Math.random() * 60, { vy: 10, life: 1.6, size: 2, color: "#fff6c8" });
    return;
  }
  if (panel || pouring || latte || inRush() || !unlocked("local") || localLevels() < localTiers[1] || now < townMoment.next) return;
  startMoment();
}
// The ferry itself, behind the pier
function paintFerry(s) {
  if (!momentOn()) return;
  const k = 1 - momentLeft() / 25000,
    x = Math.round(W / 2 + 40 - k * (W + 80)),
    y = 138 + Math.round(Math.sin(s * 1.4));
  stamp("ferry", x, y, [-36, -34, 73, 40], (m) => {
    m.slab(-30, -9, 60, 10, "#f4f0e6", { corner: 3 }).next().slab(-29, -3, 58, 5, "#c8473f", { corner: 2 }).next().slab(-20, -19, 38, 11, "#fffaf0", { corner: 2, gloss: 1 }).next().slab(-9, -26, 16, 8, "#fffaf0", { corner: 2 }).next().slab(9, -31, 7, 12, "#3f86a8", { corner: 1, gloss: 1 }).slab(9, -29, 7, 3, "#ffd257", { corner: 0 });
    for (let i = 0; i < 6; i++) m.dot(-17 + i * 6, -15, 4, 4, solid("#7fb8d4"));
    m.dot(-6, -24, 10, 3, solid("#7fb8d4"));
  });
  for (let i = 0; i < 4; i++) oval(x + 13 + i * 5, y - 34 - i * 4 + Math.sin(s * 2 + i), 3 + i, 2 + i * 0.6, "#ffffff60");
  r(x - 34, y + 1, 68, 1, "#ffffffb0");
}

// The whale: as big as the stand, in no hurry at all. It swims over the roof, nearer than
// everything; from inside, it passes the window.
function paintWhale(s, high = 78) {
  if (save.place !== 5 || !momentOn()) return;
  const k = 1 - momentLeft() / 25000,
    x = snap(-W / 2 - 60 + k * (W + 130)),
    y = snap(high + Math.sin(s * 0.9) * 5),
    f = Math.round(Math.sin(s * 1.5) * 3);
  stamp(["skywhale", f].join(), x, y, [-58, -26, 112, 52], (m) => {
    m.limb(-34, 0, 8, -48, -3 - f, 3, "#6f8fd0").next().limb(-47, -3 - f, 3, -55, -10 - f * 1.6, 1.6, "#6f8fd0").limb(-47, -3 - f, 3, -56, 4 - f * 1.2, 1.6, "#6f8fd0");
    m.next().ball(0, 0, 40, 17, "#7f9fe0", { gloss: 1 }).ball(18, -1, 25, 16, "#7f9fe0");
    m.next().ball(10, 9, 30, 8, "#eef4ff", { floor: 16 });
    for (let i = 0; i < 7; i++) m.dot(-6 + i * 6, 7 + (i % 2), 1, 7 - Math.abs(i - 3), solid("#c4d4f0"));
    m.next().limb(6, 9, 5, -6 - f, 20 + f, 2, "#6f8fd0");
    m.dot(31, -1, 3, 4, dark).dot(31, -1, 1, 2, glint).dot(28, 5, 4, 2, solid("#ffb3c6")).dot(33, 6, 7, 1, solid("#4f6cae"));
    for (const [a, b] of [[-12, -9], [-4, -12], [6, -11], [-20, -5]]) m.dot(a, b, 2, 1, solid("#b9ccf4"));
  });
  // A little fountain of stars
  for (let i = 0; i < 7; i++) {
    const a = (s * 0.8 + i / 7) % 1;
    c.globalAlpha = 1 - a;
    r(x + 14 + Math.sin(i * 2.4) * a * 13, y - 18 - Math.sin(a * Math.PI) * 13, 2, 2, i % 2 ? "#ffffff" : "#ffe9a0");
  }
  c.globalAlpha = 1;
}

// ---- On the peak of the canopy, once the town has taught you something
function townTopper(s) {
  const n = localLevels();
  if (n < localTiers[1]) return;
  const grand = n >= 70,
    swing = momentOn() ? Math.round(Math.sin(s * 9)) : 0;
  stamp(["topper", save.place, grand, save.place ? 0 : swing].join(), 0, 63, [-14, -26, 29, 30], (m) => {
    const metal = grand ? "#f2bd3a" : "#b9c4cc";
    if (save.place === 0) m.limb(-7, 0, 1.2, -7, -15, 1.2, "#a8683f").limb(7, 0, 1.2, 7, -15, 1.2, "#a8683f").next().slab(-9, -18, 18, 4, "#a8683f", { corner: 1 }).next().limb(0, -13, 1.4, swing, -7, 3.2, grand ? "#f2bd3a" : "#d9a24e", { gloss: 1 }).slab(-4 + swing, -7, 9, 3, grand ? "#f2bd3a" : "#d9a24e", { corner: 1 }).next().ball(swing * 2, -3, 1.3, 1.3, "#7a4531");
    else if (save.place === 1) {
      for (let k = 0; k < 8; k++) m.limb(0, -10, 0.9, Math.cos(k * 0.785) * 10, -10 + Math.sin(k * 0.785) * 10, 1, "#a8683f");
      m.next();
      for (let k = 0; k < 16; k++) m.ball(Math.cos(k * 0.393) * 7, -10 + Math.sin(k * 0.393) * 7, 1.5, 1.5, grand ? "#f2bd3a" : "#c98350");
      m.next().ball(0, -10, 2, 2, metal, { gloss: 1 });
    } else if (save.place === 2) {
      m.limb(0, 1, 1.6, -2, -8, 1.4, "#7d4f37").limb(-2, -8, 1.2, 6, -14, 0.8, "#7d4f37").limb(-2, -8, 1.2, -8, -13, 0.8, "#7d4f37").next();
      for (const [x, y, k] of [[-8, -14, 4], [6, -15, 4.6], [-1, -17, 5], [2, -11, 3.4], [-5, -10, 3]]) m.ball(x, y, k, k * 0.8, grand ? "#ffb3c6" : "#ffc7d4");
      for (let k = 0; k < 7; k++) m.dot(-9 + k * 3, -17 + ((k * 5) % 9), 1, 1, solid("#ffffff"));
    } else if (save.place === 3) {
      for (const [y, k] of [[-2, 9], [-8, 7], [-14, 5]]) m.next().ball(0, y, k, 4, "#3f7a56").dot(-k + 2, y - 3, k, 1, solid("#f6fbff"));
      m.next().ball(0, -20, 2.4, 2.4, "#ffe45e", { gloss: 1 });
      for (let k = 0; k < 6; k++) m.dot(-5 + ((k * 7) % 11), -3 - k * 2.4, 2, 2, solid(["#ff7f6f", "#ffe45e", "#7fd8ff"][k % 3]));
    } else if (save.place === 5) {
      // A weather vane with a paper crane for a rooster
      m.limb(0, 1, 1, 0, -20, 0.9, metal).next().limb(-9, -9, 0.7, 9, -9, 0.7, metal).dot(-11, -11, 1, 4, solid(metal)).dot(10, -11, 1, 4, solid(metal));
      m.next().ball(0, -17, 5, 3.4, grand ? "#ffd86a" : "#ffffff").limb(3, -18, 2, 9, -22, 1, grand ? "#ffd86a" : "#ffffff").limb(-3, -17, 2.4, -10, -22, 0.8, grand ? "#f2bd3a" : "#dfe9f8").dot(9, -23, 2, 1, solid("#ff9a5a"));
    } else if (save.place > 5) farToppers[save.place - 6](m, grand, metal);
    else m.limb(0, 1, 1.2, 0, -8, 1.2, metal).next().ball(0, -13, 9, 7, "#e6eaf6", { tilt: -0.5, gloss: 1 }).next().ball(1, -14, 6.4, 4.6, grand ? "#ffd86a" : "#b9b4e0", { tilt: -0.5 }).next().limb(1, -14, 0.7, 7, -20, 0.6, metal).ball(7, -21, 1.7, 1.7, "#7ff3ff", { gloss: 1 });
  });
}

// ---- Medals
let medalAt = 0;
function lookForMedals(now) {
  if (now < medalAt || menu || panel) return;
  medalAt = now + 2000;
  const won = earnMedals();
  if (!won) return;
  const names = medalNames.filter((_, k) => won & (1 << k));
  celebrate("Medal: " + names.at(-1) + "!");
  notice(townShort[save.place] + " medal" + (names.length > 1 ? "s" : "") + ": " + names.join(", ") + " · all sales +" + names.length * 3 + "% for good");
  persist();
}
const medalRow = (i) => '<span class="medals">' + medalNames.map((name, k) => '<i class="' + (save.medals[i] & (1 << k) ? "won" : "") + '" title="' + name + '"></i>').join("") + "</span>";

// ---- The page in Upgrade
const kindIcon = { all: "coin", taps: "cup", orders: "order", event: "note", cheap: "Upgrade", away: "day", golden: "bean", beans: "bean" };
const localPicture = (i) => {
  const kind = locals[save.place][i][1];
  return kind[0] === "d" ? machinePicture(+kind.slice(1)) : icon(kindIcon[kind]);
};
function localPage(list) {
  const star = townDrink[save.place],
    shown = locals[save.place].map((u, i) => i).filter((i) => localLevels() >= localTiers[locals[save.place][i][3]]);
  list.append(node((star >= 0 && !oldTown() ? places[save.place][0] + " loves <b>" + stations[star][1] + "</b>: it pays ×3 here. " : "") + "Know-how stays in this town. The next has its own.", "empty"));
  shown.sort((a, b) => ((save.local[a] || 0) >= 10) - ((save.local[b] || 0) >= 10) || a - b).forEach((i) => {
    const [name, kind, by] = locals[save.place][i],
      row = node('<div class="tile">' + localPicture(i) + "<em></em></div><div><b>" + name + "</b><small>" + kindText(kind, by) + '</small><div class="bar"><i></i><span></span></div></div>', "row");
    const b = repeatable(button("", () => {}, "buy"), () => {
      const item = cartUpgrades().find((u) => u.id === "local" + i);
      if (!item || item.cost > save.cash) return sfx.no(), false;
      return buyLocal(item);
    });
    b.setAttribute("aria-label", "Buy " + name);
    row.append(b);
    list.append(row);
    checks.push(() => {
      const lv = save.local[i] || 0,
        cost = localCost(i);
      row.querySelector(".bar i").style.width = lv * 10 + "%";
      setText(row.querySelector(".bar span"), lv + " / 10");
      row.classList.toggle("have", lv >= 10);
      setText(b, lv >= 10 ? "Max" : cash(cost));
      b.disabled = lv >= 10 || cost > save.cash;
      if (lv < 10) fill(b, save.cash, cost);
    });
  });
  const next = localTiers.findIndex((n) => localLevels() < n);
  if (next > 0) {
    list.append(node(icon("lock") + "<div><b>???</b><small></small></div>", "row locked"));
    const small = list.lastChild.querySelector("small");
    checks.push(() => setText(small, localTiers[next] - localLevels() + " more levels and you’ll find out"));
  }
}
function buyLocal(item) {
  const tier = localTiers.filter((n) => localLevels() >= n).length;
  save.cash -= item.cost;
  item.buy();
  count("knowhow");
  nextUp = null;
  sfx.buy(5);
  buzz(8);
  const more = localTiers.filter((n) => localLevels() >= n).length > tier,
    full = localLevels() === 100;
  if (more || full) celebrate(full ? "You know it all here!" : "New know-how!");
  hudNow();
  updatePanel();
  if (more && panel) reopen();
  return more ? false : undefined;
}
